package authn

import (
	"context"
	"crypto/ecdsa"
	"crypto/elliptic"
	"encoding/json"
	"io"
	"net/http"
	"sync"
	"time"

	"github.com/go-jose/go-jose/v4"
)

const (
	keyLifetime     = 5 * time.Minute
	refreshInterval = 30 * time.Second
	maxJWKSSize     = 256 << 10
)

var jwksClient = http.Client{
	Timeout:       3 * time.Second,
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

type keyCache struct {
	url        string
	mu         sync.Mutex
	keys       map[string]*ecdsa.PublicKey
	expires    time.Time
	retryAfter time.Time
	lastErr    error
	refreshing chan struct{}
}

// A new kid can trigger an early refresh for rotation. Share the backoff across
// all kids, including after a failed fetch, and never cache attacker-supplied IDs.
func (c *keyCache) lookup(ctx context.Context, kid string) (*ecdsa.PublicKey, error) {
	for {
		c.mu.Lock()
		now := time.Now()
		fresh := now.Before(c.expires)
		if key := c.keys[kid]; fresh && key != nil {
			c.mu.Unlock()
			return key, nil
		}
		if now.Before(c.retryAfter) {
			err := c.lastErr
			c.mu.Unlock()
			if err != nil {
				return nil, err
			}
			return nil, errInvalid
		}
		if c.refreshing == nil {
			c.refreshing = make(chan struct{})
			go c.refresh(fresh, kid)
		}
		done := c.refreshing
		c.mu.Unlock()
		select {
		case <-ctx.Done():
			return nil, ErrUnavailable
		case <-done:
		}
	}
}

// The shared fetch is bounded by the HTTP client timeout, not the lifetime of
// the request that happened to initiate it. Unexpired keys remain usable.
func (c *keyCache) refresh(early bool, kid string) {
	keys, err := fetchKeys(c.url)
	c.mu.Lock()
	defer c.mu.Unlock()
	defer close(c.refreshing)
	c.refreshing = nil
	c.lastErr = err
	now := time.Now()
	if err == nil {
		c.keys = keys
		c.expires = now.Add(keyLifetime)
	}
	if early || err != nil || keys[kid] == nil {
		c.retryAfter = now.Add(refreshInterval)
	}
}

func fetchKeys(endpoint string) (map[string]*ecdsa.PublicKey, error) {
	resp, err := jwksClient.Get(endpoint)
	if err != nil {
		return nil, ErrUnavailable
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, ErrUnavailable
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxJWKSSize+1))
	var set jose.JSONWebKeySet
	if err != nil || len(body) > maxJWKSSize || json.Unmarshal(body, &set) != nil || set.Keys == nil {
		return nil, ErrUnavailable
	}
	keys := make(map[string]*ecdsa.PublicKey)
	for _, jwk := range set.Keys {
		key, ok := jwk.Key.(*ecdsa.PublicKey)
		if !ok || key.Curve != elliptic.P256() || jwk.KeyID == "" ||
			(jwk.Algorithm != "" && jwk.Algorithm != string(jose.ES256)) ||
			(jwk.Use != "" && jwk.Use != "sig") {
			continue
		}
		if keys[jwk.KeyID] != nil {
			return nil, ErrUnavailable
		}
		keys[jwk.KeyID] = key
	}
	return keys, nil
}
