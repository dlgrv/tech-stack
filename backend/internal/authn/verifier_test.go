package authn

import (
	"crypto/ecdsa"
	"crypto/elliptic"
	"crypto/rand"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"
	"github.com/google/uuid"
)

const (
	issuer  = "http://127.0.0.1:9999"
	subject = "16b24cbc-a552-489d-9d10-eddf15332b34"
)

func signingKey(t *testing.T, kid string) jose.JSONWebKey {
	t.Helper()
	key, err := ecdsa.GenerateKey(elliptic.P256(), rand.Reader)
	if err != nil {
		t.Fatal(err)
	}
	return jose.JSONWebKey{Key: key, KeyID: kid, Algorithm: "ES256", Use: "sig"}
}

func sign(t *testing.T, key jose.JSONWebKey, overrides map[string]any) string {
	t.Helper()
	return signWithType(t, key, overrides, "JWT")
}

func signWithType(t *testing.T, key jose.JSONWebKey, overrides map[string]any, typ jose.ContentType) string {
	t.Helper()
	claims := map[string]any{
		"iss": issuer, "sub": subject, "aud": "authenticated", "role": "authenticated",
		"exp": time.Now().Add(time.Minute).Unix(), "email": "alice@example.org", "is_anonymous": false,
		"iat": time.Now().Unix(), "session_id": uuid.NewString(), "aal": "aal1",
		"amr": []map[string]any{{"method": "password", "timestamp": time.Now().Unix()}},
	}
	for k, v := range overrides {
		if v == nil {
			delete(claims, k)
		} else {
			claims[k] = v
		}
	}
	opts := new(jose.SignerOptions)
	if typ != "" {
		opts.WithType(typ)
	}
	signer, err := jose.NewSigner(jose.SigningKey{Algorithm: jose.SignatureAlgorithm(key.Algorithm), Key: key}, opts)
	if err != nil {
		t.Fatal(err)
	}
	raw, err := jwt.Signed(signer).Claims(claims).Serialize()
	if err != nil {
		t.Fatal(err)
	}
	return raw
}

func testVerifier(t *testing.T, handler http.HandlerFunc) *Verifier {
	t.Helper()
	server := httptest.NewServer(handler)
	t.Cleanup(server.Close)
	v, err := NewWithJWKS(issuer, server.URL+"/keys")
	if err != nil {
		t.Fatal(err)
	}
	return v
}

func sendKey(w http.ResponseWriter, key jose.JSONWebKey) {
	_ = json.NewEncoder(w).Encode(jose.JSONWebKeySet{Keys: []jose.JSONWebKey{key.Public()}})
}

func TestTrustedURLs(t *testing.T) {
	for _, raw := range []string{issuer, "http://localhost:9999", "http://[::1]:9999", "https://auth.example.org/auth/v1/"} {
		v, err := New(raw)
		if err != nil {
			t.Error(err)
		} else if raw == issuer && v.keys.url != issuer+"/.well-known/jwks.json" {
			t.Error("unexpected default JWKS URL")
		}
	}
	for _, raw := range []string{"", "not-a-url", "https://", "http://auth.example.org", "http://localhost.example.org", "http://10.0.0.1", "ftp://127.0.0.1", "https://user@host", issuer + "?query", issuer + "#fragment"} {
		if _, err := New(raw); err == nil {
			t.Errorf("accepted issuer %q", raw)
		}
		if _, err := NewWithJWKS(issuer, raw); err == nil {
			t.Errorf("accepted JWKS URL %q", raw)
		}
	}
}

func TestVerify(t *testing.T) {
	key := signingKey(t, "first")
	var requests atomic.Int32
	v := testVerifier(t, func(w http.ResponseWriter, r *http.Request) {
		requests.Add(1)
		if r.URL.Path != "/keys" || r.Header.Get("Authorization") != "" {
			t.Error("unexpected JWKS request")
		}
		sendKey(w, key)
	})
	if requests.Load() != 0 {
		t.Fatal("constructor fetched keys")
	}
	for _, meta := range []map[string]any{
		{"full_name": "Alice", "name": "other", "avatar_url": "https://example.org/a", "picture": "other"},
		{"full_name": "  ", "name": "Alice", "avatar_url": false, "picture": "https://example.org/a"},
	} {
		raw := sign(t, key, map[string]any{"user_metadata": meta})
		got, err := v.Verify(t.Context(), raw)
		want := User{ID: uuid.MustParse(subject), Email: "alice@example.org", Name: "Alice", AvatarURL: "https://example.org/a"}
		if err != nil || got != want {
			t.Fatalf("got %+v, %v; want %+v", got, err, want)
		}
	}
	for name, overrides := range map[string]map[string]any{
		"issuer": {"iss": "https://example.org"}, "missing issuer": {"iss": nil},
		"audience": {"aud": "other"}, "missing audience": {"aud": nil},
		"subject": {"sub": "bad"}, "zero subject": {"sub": uuid.Nil.String()}, "missing subject": {"sub": nil},
		"expired": {"exp": time.Now().Add(-time.Second).Unix()}, "missing expiry": {"exp": nil},
		"future": {"nbf": time.Now().Add(time.Minute).Unix()},
		"role":   {"role": "service_role"}, "missing role": {"role": nil}, "anonymous": {"is_anonymous": true},
		"recovery":   {"amr": []map[string]any{{"method": "password"}, {"method": "recovery", "timestamp": time.Now().Unix()}}},
		"token_type": {"token_type": "refresh"}, "token_use": {"token_use": "id"},
		"type": {"type": "recovery"}, "typ": {"typ": "invite"},
	} {
		t.Run(name, func(t *testing.T) { invalid(t, v, sign(t, key, overrides)) })
	}
	for _, typ := range []jose.ContentType{"", "at+jwt"} {
		raw := signWithType(t, key, map[string]any{"aud": []string{"authenticated"}, "token_type": "access_token"}, typ)
		if _, err := v.Verify(t.Context(), raw); err != nil {
			t.Fatal(err)
		}
	}
	invalid(t, v, signWithType(t, key, nil, "refresh+jwt"))
	invalid(t, v, "not-a-token")
	invalid(t, v, sign(t, signingKey(t, ""), nil))
	invalid(t, v, sign(t, signingKey(t, key.KeyID), nil))
	invalid(t, v, sign(t, jose.JSONWebKey{Key: make([]byte, 32), KeyID: key.KeyID, Algorithm: "HS256"}, nil))
	if got := requests.Load(); got != 1 {
		t.Fatalf("made %d JWKS calls, want 1", got)
	}
}

func invalid(t *testing.T, v *Verifier, raw string) {
	t.Helper()
	if got, err := v.Verify(t.Context(), raw); got != (User{}) || !errors.Is(err, errInvalid) {
		t.Fatalf("expected invalid token, got %+v, %v", got, err)
	}
}

func TestKeyRotationAndUnknownKids(t *testing.T) {
	old, next := signingKey(t, "old"), signingKey(t, "next")
	var requests atomic.Int32
	v := testVerifier(t, func(w http.ResponseWriter, _ *http.Request) {
		if requests.Add(1) == 1 {
			sendKey(w, old)
		} else {
			sendKey(w, next)
		}
	})
	for _, key := range []jose.JSONWebKey{old, next} {
		if _, err := v.Verify(t.Context(), sign(t, key, nil)); err != nil {
			t.Fatal(err)
		}
	}
	invalid(t, v, sign(t, old, nil))
	for i := range 20 {
		old.KeyID = fmt.Sprint(i)
		invalid(t, v, sign(t, old, nil))
	}
	if requests.Load() != 2 {
		t.Fatalf("expected only initial load and rotation, got %d requests", requests.Load())
	}
}

func TestKeyExpiryDuringOutage(t *testing.T) {
	key := signingKey(t, "original")
	raw := sign(t, key, nil)
	var requests atomic.Int32
	v := testVerifier(t, func(w http.ResponseWriter, _ *http.Request) {
		if requests.Add(1) == 1 {
			sendKey(w, key)
		} else {
			w.WriteHeader(http.StatusServiceUnavailable)
		}
	})
	if _, err := v.Verify(t.Context(), raw); err != nil {
		t.Fatal(err)
	}
	if _, err := v.Verify(t.Context(), sign(t, signingKey(t, "new"), nil)); !errors.Is(err, ErrUnavailable) {
		t.Fatalf("expected failed refresh, got %v", err)
	}
	if _, err := v.Verify(t.Context(), raw); err != nil {
		t.Fatalf("unexpired key was discarded: %v", err)
	}
	v.keys.mu.Lock()
	v.keys.expires = time.Time{}
	v.keys.mu.Unlock()
	if _, err := v.Verify(t.Context(), raw); !errors.Is(err, ErrUnavailable) {
		t.Fatalf("expected expired keys to fail closed, got %v", err)
	}
}

func TestRejectWrongKeyUsage(t *testing.T) {
	key := signingKey(t, "wrong-use")
	raw := sign(t, key, nil)
	key.Use = "enc"
	v := testVerifier(t, func(w http.ResponseWriter, _ *http.Request) { sendKey(w, key) })
	invalid(t, v, raw)
}

func TestUnavailable(t *testing.T) {
	key := signingKey(t, "first")
	raw := sign(t, key, nil)
	for _, status := range []int{http.StatusServiceUnavailable, http.StatusFound, http.StatusOK} {
		t.Run(http.StatusText(status), func(t *testing.T) {
			var requests atomic.Int32
			v := testVerifier(t, func(w http.ResponseWriter, r *http.Request) {
				requests.Add(1)
				w.Header().Set("Location", "/redirect")
				w.WriteHeader(status)
				_, _ = w.Write([]byte("invalid JWKS"))
			})
			var group sync.WaitGroup
			for range 16 {
				group.Go(func() {
					if _, err := v.Verify(t.Context(), raw); !errors.Is(err, ErrUnavailable) {
						t.Errorf("expected ErrUnavailable, got %v", err)
					}
				})
			}
			group.Wait()
			if requests.Load() != 1 {
				t.Fatalf("got %d requests, want 1", requests.Load())
			}
		})
	}
}
