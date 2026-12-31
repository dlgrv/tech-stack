package api_test

import (
	"bytes"
	"context"
	"errors"
	"log/slog"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"

	"github.com/dlgrv/tech-stack/backend/internal/authn"
	"github.com/dlgrv/tech-stack/backend/internal/bookmarks"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api"
)

const (
	me    = "/api/v1/me"
	saved = me + "/bookmarks"
	merge = saved + "/merge"
)

type testAccount struct {
	id     uuid.UUID
	err    error
	writes int
}

func (a *testAccount) Verify(_ context.Context, raw string) (authn.User, error) {
	switch raw {
	case "sensitive":
		return authn.User{ID: a.id}, nil
	case "offline":
		return authn.User{}, authn.ErrUnavailable
	default:
		return authn.User{}, errors.New("sensitive")
	}
}
func (a *testAccount) Ready(context.Context) error                       { return a.err }
func (a *testAccount) List(context.Context, uuid.UUID) ([]string, error) { return []string{}, a.err }
func (a *testAccount) Put(context.Context, uuid.UUID, string) error      { a.writes++; return a.err }
func (a *testAccount) Delete(context.Context, uuid.UUID, string) error   { a.writes++; return a.err }
func (a *testAccount) Merge(_ context.Context, id uuid.UUID, slugs []string) ([]string, error) {
	if id != a.id {
		panic("unverified ID")
	}
	a.writes++
	return slugs, a.err
}

func TestAccountAuthorization(t *testing.T) {
	var logs bytes.Buffer
	log := slog.New(slog.NewJSONHandler(&logs, nil))
	a := &testAccount{id: uuid.New()}
	r := api.New(stub{}, log, &api.Accounts{Verifier: a, Bookmarks: a})
	for _, route := range []struct{ method, path string }{
		{"GET", me}, {"GET", saved}, {"PUT", saved + "/stripe"}, {"DELETE", saved + "/stripe"}, {"POST", merge},
	} {
		for _, auth := range []string{"", "Basic sensitive", "Bearer ", "Bearer invalid", "Bearer sensitive extra", "Bearer sensitive,second", "Bearer sensitive", "Bearer offline"} {
			req := httptest.NewRequest(route.method, route.path+"?access_token=sensitive", strings.NewReader("not JSON"))
			req.Header.Set("X-User-ID", a.id.String())
			if auth != "" {
				req.Header.Add("Authorization", auth)
			}
			if auth == "Bearer sensitive" {
				req.Header.Add("Authorization", auth)
			}
			w := httptest.NewRecorder()
			r.ServeHTTP(w, req)
			want := 401
			if auth == "Bearer offline" {
				want = 503
			}
			if w.Code != want || (want == 401 && w.Header().Get("WWW-Authenticate") != "Bearer") {
				t.Errorf("%s %s: got %d, want %d", route.method, route.path, w.Code, want)
			}
			checkError(t, w)
		}
	}
	if a.writes != 0 {
		t.Fatal("unauthenticated write")
	}
	for _, tc := range []struct {
		method, path string
		fail         error
		status       int
	}{
		{"GET", companies, nil, 200}, {"GET", companies + "/stripe", nil, 200},
		{"PUT", saved + "/bad--slug", nil, 400}, {"DELETE", saved + "/Bad", nil, 400},
		{"GET", saved + "/stripe", nil, 405},
		{"PUT", saved + "/stripe", bookmarks.ErrNoUser, 401},
		{"GET", saved, errors.New("sensitive"), 500}, {"GET", saved, context.DeadlineExceeded, 503},
		{"GET", "/readyz", bookmarks.ErrUnsafeRole, 503},
	} {
		a.err = tc.fail
		w := httptest.NewRecorder()
		req := httptest.NewRequest(tc.method, tc.path, nil)
		req.Header.Set("Authorization", "bearer sensitive")
		r.ServeHTTP(w, req)
		if w.Code != tc.status {
			t.Errorf("%s: got %d, want %d", tc.path, w.Code, tc.status)
		}
		if tc.status >= 400 {
			checkError(t, w)
		}
		if tc.status == 405 && w.Header().Get("Allow") != "PUT, DELETE" {
			t.Error("incorrect Allow")
		}
	}
	if strings.Contains(logs.String(), "sensitive") {
		t.Error("logged sensitive data")
	}
}

func TestMergeValidation(t *testing.T) {
	a := &testAccount{id: uuid.New()}
	r := api.New(stub{}, slog.New(slog.DiscardHandler), &api.Accounts{Verifier: a, Bookmarks: a})
	const valid = `{"slugs":[]}`
	const media = "application/json"
	check := func(content, body string, status int) {
		t.Helper()
		req := httptest.NewRequest("POST", merge, strings.NewReader(body))
		req.ContentLength = -1
		req.Header.Set("Content-Type", content)
		req.Header.Set("Authorization", "Bearer sensitive")
		req.Header.Set("X-User-ID", uuid.NewString())
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != status {
			t.Errorf("merge (%d bytes): got %d, want %d", len(body), w.Code, status)
		}
		if status != 200 {
			checkError(t, w)
		}
	}
	check("", valid, 415)
	check("text/plain", valid, 415)
	check(media, valid+strings.Repeat(" ", 64<<10), 413)
	for _, body := range []string{"", "null", "{}", "[]", valid + valid, `{"slugs":null}`, `{"Slugs":[]}`, `{"slugs":[],"slugs":[]}`, `{"slugs":[],"userId":"x"}`, `{"slugs":[null]}`, `{"slugs":["stripe","Bad"]}`, `{"slugs":[` + strings.Repeat(`"a",`, 500) + `"b"]}`} {
		check(media, body, 400)
	}
	if a.writes != 0 {
		t.Fatal("invalid request changed bookmarks")
	}
	check(media+"; charset=utf-8", valid, 200)
	check(media, `{"slugs":[`+strings.Repeat(`"a",`, 499)+`"b"]}`, 200)
	if a.writes != 2 {
		t.Fatal("valid requests not dispatched")
	}
}
