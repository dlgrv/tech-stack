//go:build integration

package api_test

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"regexp"
	"strings"
	"testing"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/dlgrv/tech-stack/backend/internal/authn"
	"github.com/dlgrv/tech-stack/backend/internal/bookmarks"
	"github.com/dlgrv/tech-stack/backend/internal/catalog"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api/gen"
)

func accountsAPI(t *testing.T, log *slog.Logger) (http.Handler, *pgxpool.Pool, string) {
	t.Helper()
	reader := readerPool(t)
	addr := os.Getenv("AUTH_ADDRESS")
	if !regexp.MustCompile(`^127\.0\.0\.1:[0-9]+$`).MatchString(addr) || addr == "127.0.0.1:9999" {
		t.Fatal("use make test-auth or make test-auth-ui")
	}
	base := "http://" + addr
	verifier, err := authn.NewWithJWKS("http://127.0.0.1:9999", base+"/.well-known/jwks.json")
	if err != nil {
		t.Fatal(err)
	}
	cfg := reader.Config()
	cfg.ConnConfig.User = "techstack_app"
	cfg.ConnConfig.Password = os.Getenv("TEST_APP_PASSWORD")
	cfg.MaxConns = 1 // Force both identities to reuse the same backend connection.
	ctx := t.Context()
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	accounts := &api.Accounts{Verifier: verifier, Bookmarks: bookmarks.New(pool)}
	return api.New(catalog.New(reader), log, accounts), pool, addr
}

func TestAuthUI(t *testing.T) {
	handler, _, addr := accountsAPI(t, slog.New(slog.DiscardHandler))
	server := httptest.NewServer(handler)
	defer server.Close()

	ctx, cancel := context.WithTimeout(t.Context(), 3*time.Minute)
	defer cancel()
	cmd := exec.CommandContext(ctx, "node", "tests/auth-server.mjs", server.URL, addr, t.TempDir())
	cmd.Dir = "../../../../frontend"
	cmd.Env = []string{"PATH=" + os.Getenv("PATH"), "HOME=" + os.Getenv("HOME"), "TMPDIR=" + os.TempDir()}
	cmd.Stdout, cmd.Stderr = os.Stdout, os.Stderr
	if err := cmd.Run(); err != nil {
		t.Fatalf("auth UI: %v", err)
	}
}

func TestAccountsGoTrue(t *testing.T) {
	var logs bytes.Buffer
	r, pool, addr := accountsAPI(t, slog.New(slog.NewJSONHandler(&logs, nil)))
	ctx := t.Context()
	base := "http://" + addr
	call := func(method, path, token, body string, status int) string {
		t.Helper()
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		if token != "" {
			req.Header.Set("Authorization", "Bearer "+token)
		}
		if body != "" {
			req.Header.Set("Content-Type", "application/json; charset=utf-8")
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != status || w.Header().Get("Cache-Control") != "no-store" {
			t.Fatalf("%s %s: status %d, want %d", method, path, w.Code, status)
		}
		if status >= 400 {
			checkError(t, w)
		}
		if status == 204 && w.Body.Len() != 0 {
			t.Fatal("unexpected response body")
		}
		return strings.TrimSpace(w.Body.String())
	}
	call("GET", "/readyz", "", "", 200)
	call("GET", companies, "invalid", "", 200)
	call("GET", companies+"/draft-only", "", "", 404)
	register := func(name string) (string, uuid.UUID) {
		t.Helper()
		email := name + "@example.test"
		body, _ := json.Marshal(map[string]any{"email": email, "password": uuid.NewString(), "data": map[string]string{
			"full_name": name, "avatar_url": "https://example.test/avatar", "user_id": uuid.NewString(),
		}})
		client := http.Client{Timeout: 5 * time.Second, CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
		res, err := client.Post(base+"/signup", "application/json", bytes.NewReader(body))
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		var login struct {
			Access string                 `json:"access_token"`
			User   struct{ ID uuid.UUID } `json:"user"`
		}
		if res.StatusCode != 200 || json.NewDecoder(res.Body).Decode(&login) != nil || login.Access == "" || login.User.ID == uuid.Nil {
			t.Fatalf("signup failed (HTTP %d)", res.StatusCode)
		}
		var me gen.Me
		profile := call("GET", "/api/v1/me", login.Access, "", 200)
		if json.Unmarshal([]byte(profile), &me) != nil || me.Id != login.User.ID || me.Email != email || me.Name != name || me.AvatarUrl != "https://example.test/avatar" {
			t.Fatal("profile does not match GoTrue identity")
		}
		return login.Access, me.Id
	}
	a, alice := register("alice")
	b, bob := register("bob")
	if alice == bob {
		t.Fatal("expected distinct users")
	}
	const path = "/api/v1/me/bookmarks"
	check := func(token, want string) {
		t.Helper()
		if got := call("GET", path, token, "", 200); got != want {
			t.Fatalf("list: %s, want %s", got, want)
		}
	}
	// Invalidate one signature byte without changing the key ID or claims.
	pos := strings.LastIndexByte(a, '.') + 1
	bad := a[:pos] + "A" + a[pos+1:]
	if bad == a {
		bad = a[:pos] + "B" + a[pos+1:]
	}
	call("PUT", path+"/openai", bad, "", 401)
	check(a, `{"slugs":[]}`)
	for _, slug := range []string{"draft-only", "unknown"} {
		call("PUT", path+"/"+slug, a, "", 404)
		call("DELETE", path+"/"+slug, a, "", 204)
	}
	for range 2 {
		call("PUT", path+"/stripe", a, "", 204)
	}
	check(b, `{"slugs":[]}`)
	call("DELETE", path+"/stripe", b, "", 204)
	call("PUT", path+"/github", b, "", 204)
	for range 2 {
		got := call("POST", path+"/merge", a, `{"slugs":["openai","openai","unknown","draft-only"]}`, 200)
		if got != `{"slugs":["openai","stripe"]}` {
			t.Fatalf("merge: %s", got)
		}
	}
	for range 2 {
		call("DELETE", path+"/openai", a, "", 204)
	}
	check(a, `{"slugs":["stripe"]}`)
	check(b, `{"slugs":["github"]}`)
	if strings.Contains(logs.String(), a) || strings.Contains(logs.String(), b) {
		t.Fatal("token logged")
	}

	// Bypass sqlc filtering deliberately: RLS itself must prevent each action.
	var count int
	if err := pool.QueryRow(ctx, "SELECT count(*) FROM app.bookmarks").Scan(&count); err != nil || count != 0 {
		t.Fatalf("identity leaked outside transaction: %v", err)
	}
	tx, err := pool.Begin(ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(ctx)
	if _, err = tx.Exec(ctx, `SELECT set_config('app.user_id',$1,true)`, alice.String()); err != nil {
		t.Fatal(err)
	}
	var id string
	if err := tx.QueryRow(ctx, "SELECT user_id::text FROM app.bookmarks WHERE user_id <> $1", alice).Scan(&id); !errors.Is(err, pgx.ErrNoRows) {
		t.Fatal("RLS read failed")
	}
	if err := tx.QueryRow(ctx, "SELECT user_id::text FROM app.bookmarks").Scan(&id); err != nil || id != alice.String() {
		t.Fatal("own row missing")
	}
	tag, err := tx.Exec(ctx, "DELETE FROM app.bookmarks WHERE user_id = $1", bob)
	if err != nil || tag.RowsAffected() != 0 {
		t.Fatal("RLS delete failed")
	}
	_, err = tx.Exec(ctx, `INSERT INTO app.bookmarks SELECT $1, id FROM catalog.published_companies WHERE slug='stripe'`, bob)
	var pg *pgconn.PgError
	if !errors.As(err, &pg) || pg.Code != "42501" {
		t.Fatalf("expected RLS insert denial, got %v", err)
	}
}
