package api_test

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgconn"

	"github.com/dlgrv/tech-stack/backend/internal/catalog"
	"github.com/dlgrv/tech-stack/backend/internal/database/db"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api/gen"
)

type stub struct {
	rows        []db.ListCompaniesRow
	profile     catalog.Profile
	err         error
	panicOnCall bool
}

func (s stub) Ready(context.Context) error { return s.err }
func (s stub) List(context.Context) ([]db.ListCompaniesRow, error) {
	if s.panicOnCall {
		panic("sensitive")
	}
	return s.rows, s.err
}
func (s stub) Get(_ context.Context, slug string) (catalog.Profile, error) {
	if s.panicOnCall {
		panic("invalid slug reached storage")
	}
	s.profile.Company.Slug = slug
	return s.profile, s.err
}

const companies = "/api/v1/companies"

func TestHTTP(t *testing.T) {
	failure := stub{err: errors.New("sensitive")}
	for _, tc := range []struct {
		path   string
		store  stub
		status int
	}{
		{"/healthz", failure, 200}, {"/readyz", stub{}, 200}, {"/readyz", failure, 503},
		{"/unknown", stub{}, 404}, {companies + "/missing", stub{err: catalog.ErrNotFound}, 404},
		{companies, failure, 500}, {companies + "/a", failure, 500}, {companies, stub{panicOnCall: true}, 500},
		{companies, stub{rows: []db.ListCompaniesRow{{Groups: []byte(`{"Backend":"sensitive"}`)}}}, 500},
		{companies, stub{err: context.DeadlineExceeded}, 503},
		{companies + "/a", stub{err: &pgconn.PgError{Code: "57P01", Message: "sensitive"}}, 503},
		{companies, stub{err: &pgconn.PgError{Code: "42703", Message: "sensitive"}}, 500},
	} {
		var logs bytes.Buffer
		r := api.New(tc.store, slog.New(slog.NewJSONHandler(&logs, nil)), nil)
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest("GET", tc.path, nil))
		if w.Code != tc.status {
			t.Errorf("%s: got %d, want %d", tc.path, w.Code, tc.status)
		}
		if tc.status >= 400 {
			checkError(t, w)
		}
		if strings.Contains(logs.String(), "sensitive") {
			t.Error("sensitive log entry")
		}
	}
}

func checkError(t *testing.T, w *httptest.ResponseRecorder) {
	t.Helper()
	var body map[string]string
	if w.Header().Get("Content-Type") != "application/json" || json.Unmarshal(w.Body.Bytes(), &body) != nil || len(body) != 1 || body["message"] == "" || strings.Contains(w.Body.String(), "sensitive") {
		t.Errorf("unexpected error response: %s", w.Body)
	}
}

func TestSlugAndMethod(t *testing.T) {
	r := api.New(stub{panicOnCall: true}, slog.New(slog.DiscardHandler), nil)
	for _, slug := range []string{"UPPER", "a--b", "-slug", "a%00", "a%2Fb", strings.Repeat("a", 97)} {
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest("GET", companies+"/"+slug, nil))
		if w.Code != 400 {
			t.Errorf("%q: got %d", slug, w.Code)
		}
		checkError(t, w)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest("POST", companies, nil))
	if w.Code != 405 || w.Header().Get("Allow") != "GET" {
		t.Errorf("unexpected method response: %v", w)
	}
	checkError(t, w)
}

func TestCollections(t *testing.T) {
	r := api.New(stub{}, slog.New(slog.DiscardHandler), nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest("GET", companies, nil))
	if w.Code != 200 || strings.TrimSpace(w.Body.String()) != "[]" {
		t.Errorf("empty list: %v", w)
	}
	w = httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest("GET", companies+"/a-1", nil))
	var result map[string]json.RawMessage
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &result) != nil || string(result["slug"]) != `"a-1"` ||
		string(result["groups"]) != "{}" || string(result["sources"]) != "[]" || string(result["sourceCount"]) != "0" {
		t.Errorf("unexpected profile: %v", w)
	}
	if _, ok := result["applications"]; ok {
		t.Error("profile without documented uses must omit applications")
	}
}

func TestCompanyApplications(t *testing.T) {
	store := stub{profile: catalog.Profile{Applications: []db.ListCompanyApplicationsRow{
		{
			Product: "Editor", Component: "Client", Platform: "Android, iOS", Purpose: "Render previews",
			Historical: true, Url: "https://example.org/guide", Tech: []string{"Rust", "Go"}, Evidence: "Client code",
			PublicationDate: "2024-02-29",
		},
		{Purpose: "Sync edits", Url: "https://example.org/sync", Tech: []string{"Rust"}, Evidence: "Sync code", PublicationDate: "2023"},
		{Purpose: "Serve pages", Url: "https://example.org/web", Tech: []string{"Go"}, Evidence: "Server code"},
	}}}
	r := api.New(store, slog.New(slog.DiscardHandler), nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest("GET", companies+"/example", nil))
	var result struct {
		Applications []map[string]any `json:"applications"`
	}
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &result) != nil {
		t.Fatalf("unexpected profile: %v", w)
	}
	want := []map[string]any{
		{"product": "Editor", "component": "Client", "platform": "Android, iOS", "purpose": "Render previews",
			"historical": true, "url": "https://example.org/guide", "tech": []any{"Rust", "Go"}, "evidence": "Client code", "date": "2024-02-29"},
		{"purpose": "Sync edits", "historical": false, "url": "https://example.org/sync", "tech": []any{"Rust"}, "evidence": "Sync code", "date": "2023"},
		{"purpose": "Serve pages", "historical": false, "url": "https://example.org/web", "tech": []any{"Go"}, "evidence": "Server code"},
	}
	if !reflect.DeepEqual(result.Applications, want) {
		t.Fatalf("unexpected applications: %s", w.Body)
	}
}

func TestCompanySummary(t *testing.T) {
	tech := []string{"Rust", "Go"}
	store := stub{
		rows: []db.ListCompaniesRow{{Slug: "example", Tech: tech, Groups: []byte(`{"Backend":["Rust","Go"]}`), SourceCount: 1}},
		profile: catalog.Profile{
			Company: db.GetCompanyRow{Tech: tech},
			Groups:  []db.ListCompanyGroupsRow{{Category: "Backend", Tech: tech}},
			Sources: []db.ListCompanySourcesRow{{Title: "Guide", Url: "https://example.org/", Note: "Overview", Tech: tech}},
		},
	}
	r := api.New(store, slog.New(slog.DiscardHandler), nil)
	get := func(path string, result any) {
		t.Helper()
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		decoder := json.NewDecoder(w.Body)
		decoder.DisallowUnknownFields() // The list must not contain full source records.
		if err := decoder.Decode(result); err != nil || w.Code != 200 {
			t.Fatalf("%s: status %d, decode: %v", path, w.Code, err)
		}
	}
	var list []gen.CompanySummary
	var profile gen.Company
	get(companies, &list)
	get(companies+"/example", &profile)
	if len(list) != 1 || !reflect.DeepEqual(list[0].Groups, map[string][]string{"Backend": tech}) || !reflect.DeepEqual(list[0].Groups, profile.Groups) {
		t.Fatalf("incorrect groups: %+v, %+v", list, profile)
	}
	if list[0].SourceCount != 1 || profile.SourceCount != list[0].SourceCount || len(profile.Sources) != profile.SourceCount {
		t.Fatalf("incorrect source count: %+v, %+v", list, profile)
	}
}
