//go:build integration

package api_test

import (
	"encoding/json"
	"errors"
	"log/slog"
	"maps"
	"net/http/httptest"
	"os"
	"reflect"
	"regexp"
	"slices"
	"testing"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/dlgrv/tech-stack/backend/internal/catalog"
	"github.com/dlgrv/tech-stack/backend/internal/importer"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api/gen"
)

// Run only through make test-db, on the temporary fixture and with reader credentials.
func readerPool(t *testing.T) *pgxpool.Pool {
	t.Helper()
	dsn := os.Getenv("TEST_READER_DSN")
	if !regexp.MustCompile(`^postgres://techstack_reader@127\.0\.0\.1:[0-9]+/techstack\?sslmode=disable$`).MatchString(dsn) {
		t.Fatal("use make test-db")
	}
	pool, err := pgxpool.New(t.Context(), dsn)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	return pool
}

func TestRejectExcessGrants(t *testing.T) {
	store := catalog.New(readerPool(t))
	if err := store.Ready(t.Context()); !errors.Is(err, catalog.ErrUnsafeRole) {
		t.Fatalf("expected unsafe reader role, got %v", err)
	}
}

func TestApplicationsPostgres(t *testing.T) {
	r := api.New(catalog.New(readerPool(t)), slog.New(slog.DiscardHandler), nil)
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest("GET", companies+"/reader-test", nil))
	var profile gen.Company
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &profile) != nil || profile.Applications == nil {
		t.Fatalf("missing applications: %d %s", w.Code, w.Body)
	}
	product, component, platform := "Editor", "Client", "Test A, Test Z"
	day, year := "2024-02-29", "2023"
	want := []gen.Application{
		{Product: &product, Component: &component, Platform: &platform, Purpose: "Render previews", Tech: []string{"Rust", "Go"},
			Url: "https://reader.test/doc", Date: &day, Evidence: "Code"},
		{Purpose: "Sync edits", Tech: []string{"Rust"}, Url: "https://reader.test/doc", Date: &day, Evidence: "Code"},
		{Purpose: "Sync edits", Tech: []string{"Rust"}, Url: "https://reader.test/report", Date: &year, Evidence: "Report excerpt"},
	}
	if !reflect.DeepEqual(*profile.Applications, want) {
		t.Fatalf("incorrect public applications: %s", w.Body)
	}
}

func TestCatalogPostgres(t *testing.T) {
	pool := readerPool(t)
	for _, query := range []string{
		"SELECT * FROM catalog.companies", "SELECT * FROM catalog.published_usages", "SELECT * FROM catalog.technology_usages",
		"SELECT * FROM catalog.usage_sources", "SELECT * FROM catalog.sources", "SELECT * FROM catalog.products",
		"SELECT * FROM catalog.components", "SELECT * FROM catalog.usage_platforms", "SELECT * FROM catalog.platforms",
	} {
		_, err := pool.Exec(t.Context(), query)
		var pg *pgconn.PgError
		if !errors.As(err, &pg) || pg.Code != "42501" {
			t.Fatalf("expected permission denied for %s, got %v", query, err)
		}
	}
	var safe bool
	err := pool.QueryRow(t.Context(), `SELECT current_user='techstack_reader' AND current_setting('transaction_read_only')='on'
		AND NOT has_table_privilege(current_user,'catalog.companies','INSERT,UPDATE,DELETE')`).Scan(&safe)
	if err != nil || !safe {
		t.Fatalf("unexpected reader permissions: %v", err)
	}
	r := api.New(catalog.New(pool), slog.New(slog.DiscardHandler), nil)
	get := func(path string, status int) []byte {
		t.Helper()
		w := httptest.NewRecorder()
		r.ServeHTTP(w, httptest.NewRequest("GET", path, nil))
		if w.Code != status {
			t.Fatalf("%s: got %d, want %d: %s", path, w.Code, status, w.Body)
		}
		if status >= 400 {
			checkError(t, w)
		}
		return w.Body.Bytes()
	}
	get("/readyz", 200)
	get(companies+"/draft-only", 404)
	get(companies+"/does-not-exist", 404)
	var summaries []gen.CompanySummary
	if err := json.Unmarshal(get(companies, 200), &summaries); err != nil {
		t.Fatal(err)
	}
	data, err := os.ReadFile("../../../../research/current.json")
	if err != nil {
		t.Fatal(err)
	}
	var reviewed map[string]map[string]map[string][]string // company → URL → context → technologies
	if err := json.Unmarshal(data, &reviewed); err != nil {
		t.Fatal(err)
	}
	if len(summaries) != 25 || len(summaries) != len(reviewed) || summaries[0].Slug != "openai" {
		t.Fatalf("incorrect catalog order or size: %v", summaries)
	}
	base, err := importer.Load("../../../../frontend/src/app")
	if err != nil {
		t.Fatal(err)
	}
	rows, err := importer.LoadResearch(base, "../../../../research")
	if err != nil {
		t.Fatal(err)
	}
	for _, s := range summaries {
		docs, ok := reviewed[s.Slug]
		if !ok || s.SourceCount != len(docs) {
			t.Fatalf("unexpected company or source count: %s (%d)", s.Slug, s.SourceCount)
		}
		delete(reviewed, s.Slug) // reject repeated summaries
		var p gen.Company
		if err := json.Unmarshal(get(companies+"/"+s.Slug, 200), &p); err != nil {
			t.Fatal(err)
		}
		if p.Slug != s.Slug || p.Name != s.Name || p.Domain != s.Domain || p.Industry != s.Industry || !slices.Equal(p.Tech, s.Tech) || len(p.Groups) == 0 || len(p.Sources) == 0 {
			t.Fatalf("inconsistent profile for %s", s.Slug)
		}
		if !reflect.DeepEqual(s.Groups, p.Groups) || s.SourceCount != len(p.Sources) || p.SourceCount != len(p.Sources) {
			t.Fatalf("summary and profile disagree on groups or source count for %s: %+v, %+v", s.Slug, s, p)
		}
		if s.Slug == "openai" {
			if len(p.Sources) < 2 || p.Sources[1].Url != "https://openai.com/index/scaling-postgresql/" ||
				!slices.Equal(p.Sources[1].Tech, []string{"PostgreSQL", "Kubernetes", "PgBouncer", "Azure Cosmos DB"}) {
				t.Fatalf("incorrect source or technology order: %+v", p.Sources)
			}
		}
		if s.Slug == "microsoft" && (!slices.Contains(p.Groups["Native apps & OS"], ".NET") || slices.Contains(p.Groups["Backend"], ".NET")) {
			t.Fatal("expected .NET for PowerToys, not the old Teams backend")
		}
		checkReviewedProfile(t, p, docs)
		checkProfileTranslations(t, p, rows)
	}
}

func checkReviewedProfile(t *testing.T, p gen.Company, docs map[string]map[string][]string) {
	t.Helper()
	stack := map[string]bool{}
	grouped := map[string]bool{}
	type mention struct{ url, tech string }
	want := map[mention]int{}
	for _, src := range p.Sources {
		contexts, ok := docs[src.Url]
		if !ok || src.Title == "" || src.Note == "" || len(src.Tech) == 0 {
			t.Fatalf("unreviewed or incomplete source for %s: %s", p.Slug, src.Url)
		}
		delete(docs, src.Url)
		names := map[string]bool{}
		for scope, tech := range contexts {
			for _, name := range tech {
				names[name], stack[name] = true, true
				if scope != "" { // base summaries do not provide application details
					want[mention{src.Url, name}]++
				}
			}
		}
		if !slices.Equal(slices.Sorted(maps.Keys(names)), slices.Sorted(slices.Values(src.Tech))) {
			t.Fatalf("incorrect technologies for %s: %v", src.Url, src.Tech)
		}
	}
	for _, tech := range p.Groups {
		for _, name := range tech {
			grouped[name] = true
		}
	}
	if !maps.Equal(stack, grouped) || !slices.Equal(slices.Sorted(maps.Keys(stack)), slices.Sorted(slices.Values(p.Tech))) {
		t.Fatalf("stack or groups disagree with reviewed sources for %s", p.Slug)
	}
	got := map[mention]int{}
	if p.Applications != nil {
		for _, a := range *p.Applications {
			if a.Historical || a.Evidence == "" || a.Purpose == "" || len(a.Tech) == 0 {
				t.Fatalf("historical or incomplete application for %s: %+v", p.Slug, a)
			}
			for _, name := range a.Tech {
				got[mention{a.Url, name}]++
			}
		}
	}
	if !maps.Equal(want, got) {
		t.Fatalf("application mentions disagree with reviewed sources for %s: want %v, got %v", p.Slug, want, got)
	}
}

// Check every reviewed field, including components in multi-technology groups
// and shared names (which must not require duplicate text in the response).
func checkProfileTranslations(t *testing.T, p gen.Company, rows []importer.Row) {
	t.Helper()
	cyrillic := regexp.MustCompile(`\p{Cyrillic}`)
	check := func(base string, expected map[string]string, translated func(string) *string) {
		t.Helper()
		if base != expected["en"] || cyrillic.MatchString(base) || translated("en") != nil {
			t.Fatalf("bad English base %s: %s", p.Slug, base)
		}
		for locale, want := range expected {
			got := translated(locale)
			if want == base && got == nil {
				continue
			}
			if got == nil || *got != want || (locale == "ru" && !cyrillic.MatchString(want)) {
				t.Fatalf("%s: wrong %s translation for %q, expected %q", p.Slug, locale, base, want)
			}
		}
	}
	for _, row := range rows {
		if row.Company != p.Slug {
			continue
		}
		i := slices.IndexFunc(p.Sources, func(s gen.Source) bool { return s.Url == row.URL })
		if i < 0 {
			t.Fatalf("missing source %s", row.URL)
		}
		s := p.Sources[i]
		check(s.Note, row.NoteTranslations, func(lang string) *string {
			if s.Translations == nil {
				return nil
			}
			return (*s.Translations)[lang].Note
		})
		if row.ComponentKey == "" {
			continue
		}
		if p.Applications == nil {
			t.Fatalf("missing applications %s", p.Slug)
		}
		i = slices.IndexFunc(*p.Applications, func(a gen.Application) bool {
			return a.Url == row.URL && a.Evidence == row.Evidence && a.Purpose == row.PurposeTranslations["en"] && slices.Contains(a.Tech, row.Technology)
		})
		if i < 0 {
			t.Fatalf("missing application %s: %s", row.URL, row.Purpose)
		}
		a := (*p.Applications)[i]
		if a.Component == nil || a.Translations == nil {
			t.Fatalf("missing localized fields: %s", a.Purpose)
		}
		check(a.Purpose, row.PurposeTranslations, func(lang string) *string { return (*a.Translations)[lang].Purpose })
		check(*a.Component, row.ComponentTranslations, func(lang string) *string { return (*a.Translations)[lang].Component })
	}
}
