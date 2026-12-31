// Package authn verifies GoTrue access tokens against a configured issuer.
package authn

import (
	"context"
	"errors"
	"net/netip"
	"net/url"
	"strings"

	"github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"
	"github.com/google/uuid"
)

// ErrUnavailable indicates a failure to obtain signing keys, not a bad token.
var ErrUnavailable = errors.New("authn: signing keys unavailable")

var errInvalid = errors.New("authn: invalid access token")

type User struct {
	ID                     uuid.UUID
	Email, Name, AvatarURL string
}

type Verifier struct {
	issuer string
	keys   keyCache
}

// New defers fetching public keys until the first token is verified.
func New(issuer string) (*Verifier, error) {
	return NewWithJWKS(issuer, strings.TrimRight(issuer, "/")+"/.well-known/jwks.json")
}

// NewWithJWKS allows a separate trusted keys endpoint, independent of token headers.
func NewWithJWKS(issuer, jwksURL string) (*Verifier, error) {
	if !trustedURL(issuer) || !trustedURL(jwksURL) {
		return nil, errors.New("authn: issuer and JWKS URL must use HTTPS or loopback HTTP")
	}
	return &Verifier{issuer: issuer, keys: keyCache{url: jwksURL}}, nil
}

func trustedURL(raw string) bool {
	u, err := url.Parse(raw)
	if err != nil || u.Hostname() == "" || u.User != nil || strings.ContainsAny(raw, "?#") {
		return false
	}
	if u.Scheme == "https" {
		return true
	}
	ip, _ := netip.ParseAddr(u.Hostname())
	return u.Scheme == "http" && (ip.IsLoopback() || strings.EqualFold(u.Hostname(), "localhost"))
}

type accessClaims struct {
	jwt.Claims
	Role      string         `json:"role"`
	Anonymous bool           `json:"is_anonymous"`
	Email     string         `json:"email"`
	Metadata  map[string]any `json:"user_metadata"`
	AMR       []struct {
		Method string `json:"method"`
	} `json:"amr"`
	TokenType string `json:"token_type"`
	Type      string `json:"type"`
	Typ       string `json:"typ"`
	TokenUse  string `json:"token_use"`
}

func (c *accessClaims) isAccess() bool {
	if c.Role != "authenticated" || c.Anonymous {
		return false
	}
	for _, amr := range c.AMR {
		if strings.EqualFold(amr.Method, "recovery") {
			return false
		}
	}
	// GoTrue normally omits type claims. Reject explicit non-access purposes.
	for _, kind := range []string{c.TokenType, c.Type, c.Typ, c.TokenUse} {
		switch strings.ToLower(kind) {
		case "", "access", "access_token", "bearer", "jwt", "at+jwt":
		default:
			return false
		}
	}
	return true
}

// Verify returns only verified identity fields. Metadata is user-editable and
// must never determine authorization.
func (v *Verifier) Verify(ctx context.Context, raw string) (User, error) {
	if len(raw) > 32<<10 {
		return User{}, errInvalid
	}
	token, err := jwt.ParseSigned(raw, []jose.SignatureAlgorithm{jose.ES256})
	if err != nil || len(token.Headers) != 1 || strings.TrimSpace(token.Headers[0].KeyID) == "" {
		return User{}, errInvalid
	}
	if typ, present := token.Headers[0].ExtraHeaders[jose.HeaderType]; present {
		name, _ := typ.(string)
		if !strings.EqualFold(name, "JWT") && !strings.EqualFold(name, "at+jwt") {
			return User{}, errInvalid
		}
	}
	key, err := v.keys.lookup(ctx, token.Headers[0].KeyID)
	if err != nil {
		return User{}, err
	}
	var claims accessClaims
	if err := token.Claims(key, &claims); err != nil {
		return User{}, errInvalid
	}
	expected := jwt.Expected{Issuer: v.issuer, AnyAudience: jwt.Audience{"authenticated"}}
	if claims.Expiry == nil || claims.ValidateWithLeeway(expected, 0) != nil || !claims.isAccess() {
		return User{}, errInvalid
	}
	id, err := uuid.Parse(claims.Subject)
	if len(claims.Subject) != 36 || err != nil || id == uuid.Nil {
		return User{}, errInvalid
	}
	return User{
		ID:        id,
		Email:     claims.Email,
		Name:      claims.profileField("full_name", "name"),
		AvatarURL: claims.profileField("avatar_url", "picture"),
	}, nil
}

func (c *accessClaims) profileField(primary, fallback string) string {
	value, _ := c.Metadata[primary].(string)
	if strings.TrimSpace(value) == "" {
		value, _ = c.Metadata[fallback].(string)
	}
	return strings.TrimSpace(value)
}
