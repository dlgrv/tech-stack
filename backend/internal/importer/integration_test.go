//go:build integration

package importer

import (
	"context"
	"errors"
	"maps"
	"os"
	"regexp"
	"slices"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// Only check.sh creates this disposable cluster. The owner simulates prior
// editorial changes; the command itself always connects as the importer.
func TestImportPostgres(t *testing.T) {
	ctx := t.Context()
	dsn := os.Getenv("TEST_DSN")
	if !regexp.MustCompile(`^postgres://postgres@127\.0\.0\.1:[0-9]+/techstack\?sslmode=disable$`).MatchString(dsn) ||
		os.Getenv("IMPORT_DATABASE_URL") != strings.Replace(dsn, "postgres@", "techstack_importer@", 1) || os.Getenv("TEST_WRITER_PASSWORD") == "" {
		t.Fatal("use make test-db")
	}
	connect := func(url string) *pgx.Conn {
		c, err := pgx.Connect(ctx, url)
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { _ = c.Close(context.Background()) })
		return c
	}
	admin := connect(dsn)
	exec := func(query string) {
		t.Helper()
		if _, err := admin.Exec(ctx, query); err != nil {
			t.Fatal(err)
		}
	}
	exec(`SELECT 1 FROM public.disposable_import_test; SET search_path = catalog, pg_catalog`)
	t.Setenv("PGPASSWORD", os.Getenv("TEST_WRITER_PASSWORD"))
	writer := connect(os.Getenv("IMPORT_DATABASE_URL"))
	for _, query := range []string{
		`DELETE FROM catalog.usage_sources WHERE false`, `TRUNCATE catalog.company_highlights`,
		`UPDATE catalog.technology_usages SET publication_status='published' WHERE false`,
		`UPDATE catalog.usage_sources SET evidence='changed' WHERE false`,
		`UPDATE catalog.usage_sources SET source_id=source_id WHERE false`,
		`UPDATE catalog.usage_categories SET category_id=category_id WHERE false`,
		`UPDATE catalog.companies SET slug='changed' WHERE false`,
		`UPDATE catalog.sources SET canonical_url='https://a.test/' WHERE false`,
	} {
		_, err := writer.Exec(ctx, query)
		var pg *pgconn.PgError
		if !errors.As(err, &pg) || pg.Code != "42501" {
			t.Fatalf("expected permission denied: %s: %v", query, err)
		}
	}
	legacy, err := Load("../../../frontend/src/app")
	if err != nil {
		t.Fatal(err)
	}
	input, err := LoadResearch(legacy, "../../../research")
	if err != nil {
		t.Fatal(err)
	}
	baseRow := func(purpose, tech string) int {
		t.Helper()
		i := slices.IndexFunc(input, func(r Row) bool {
			return r.Company == "openai" && r.ComponentKey == "" && r.Purpose == purpose && r.Technology == tech
		})
		if i < 0 {
			t.Fatalf("missing OpenAI base row: %s / %s", purpose, tech)
		}
		return i
	}
	rust := baseRow("habitat-storage", "Rust")
	valkey := baseRow("habitat-storage", "Valkey")
	voice := baseRow("voice", "Go")
	evidence := slices.IndexFunc(input, func(r Row) bool { return r.ComponentKey != "" && r.Evidence != "" })
	if evidence < 0 {
		t.Fatal("missing research applications")
	}
	mentions := int64(len(input))
	apply := func(rows []Row, preview bool) Report {
		t.Helper()
		r, err := Import(ctx, writer, rows, preview)
		if err != nil || r.DryRun != preview || r.Mentions != len(rows) {
			t.Fatalf("report=%+v err=%v", r, err)
		}
		return r
	}
	// Compare all values, including generated UUIDs and primary links, not only counts.
	state := func() string {
		var b strings.Builder
		for _, table := range strings.Fields("industries categories companies products components product_components platforms sources technologies technology_names technology_usages usage_sources usage_categories usage_platforms company_highlights") {
			var value string
			if err := admin.QueryRow(ctx, `SELECT jsonb_agg(to_jsonb(x) ORDER BY to_jsonb(x))::text FROM `+table+` x`).Scan(&value); err != nil {
				t.Fatal(err)
			}
			b.WriteString(value)
		}
		return b.String()
	}
	reject := func(rows []Row, preview bool, reason string) {
		t.Helper()
		before := state()
		_, err := Import(ctx, writer, rows, preview)
		if err == nil || !strings.Contains(Diagnostic(err), reason) {
			t.Fatalf("expected %s, got %v", reason, err)
		}
		if state() != before {
			t.Fatalf("partial changes after %s", reason)
		}
	}
	reject(legacy, false, "unreviewed or historical")
	initial := state()
	for _, preview := range []bool{true, false} {
		incomplete := slices.Clone(input)
		incomplete[evidence].PurposeTranslations = maps.Clone(input[evidence].PurposeTranslations)
		delete(incomplete[evidence].PurposeTranslations, "ru")
		reject(incomplete, preview, "missing or invalid ru translation")
	}
	// A migrated catalog starts with unranked links. Only the new columns
	// should be backfilled, preserving every existing ID and primary link.
	exec(`UPDATE usage_sources SET display_order=NULL; UPDATE usage_categories SET display_order=NULL;
		UPDATE technology_usages SET purpose_translations='{}'; UPDATE components SET component_translations='{}';
		UPDATE sources SET note_translations='{}'`)
	unranked := state()
	for _, preview := range []bool{true, false} {
		r := apply(input, preview)
		for _, entity := range []string{"usage_sources", "usage_categories"} {
			if r.Changes[entity] != (Counts{Updated: mentions}) {
				t.Fatalf("backfill: %+v", r)
			}
		}
		if preview && state() != unranked || !preview && state() != initial {
			t.Fatal("wrong state after backfill")
		}
	}
	replay := apply(input, false)
	for entity, counts := range replay.Changes {
		if counts.Created != 0 || counts.Updated != 0 || counts.Unchanged == 0 {
			t.Fatalf("replay changed %s: %+v", entity, counts)
		}
	}
	if replay.Changes["companies"].Unchanged != 34 || replay.Changes["usages"].Unchanged != mentions || state() != initial {
		t.Fatalf("incomplete replay or changed data: %+v", replay)
	}
	// Ranks can have gaps after review. Swap the two Habitat mentions and
	// the Rust/Go Backend ranks, including every use of the same technology.
	reordered := slices.Clone(input)
	reordered[rust].MentionOrder, reordered[valkey].MentionOrder = input[valkey].MentionOrder, input[rust].MentionOrder
	var moved int64
	firstByURL := map[string]int{}
	for i := range reordered {
		r := &reordered[i]
		if r.Company != "openai" {
			continue
		}
		if r.Technology == "Rust" {
			if n, ok := firstByURL[r.URL]; !ok || r.MentionOrder < n {
				firstByURL[r.URL] = r.MentionOrder
			}
		}
		if r.Category == "Backend" {
			switch r.Technology {
			case "Rust":
				r.CategoryOrder = input[voice].CategoryOrder
				moved++
			case "Go":
				r.CategoryOrder = input[rust].CategoryOrder
				moved++
			}
		}
	}
	ranks := apply(reordered, false)
	if ranks.Changes["usage_sources"] != (Counts{Updated: 2, Unchanged: mentions - 2}) || ranks.Changes["usage_categories"] != (Counts{Updated: moved, Unchanged: mentions - moved}) {
		t.Fatalf("reorder: %+v", ranks)
	}
	var stack, group int
	var orders, want []int32
	for _, n := range firstByURL {
		want = append(want, int32(n))
	}
	slices.Sort(want)
	err = admin.QueryRow(ctx, `SELECT s.display_order, g.display_order, array_agg(d.display_order ORDER BY d.display_order)
		FROM company_stack s JOIN company_groups g USING (company_id, technology)
		JOIN company_sources d USING (company_id, technology) JOIN companies c ON c.id=s.company_id
		WHERE c.slug='openai' AND s.technology='Rust' AND g.category='Backend'
		GROUP BY s.display_order, g.display_order`).Scan(&stack, &group, &orders)
	if err != nil || stack != int(want[0]) || group != input[voice].CategoryOrder || !slices.Equal(orders, want) {
		t.Fatalf("Rust order: stack=%d group=%d mentions=%v err=%v", stack, group, orders, err)
	}
	apply(input, false)
	if state() != initial {
		t.Fatal("restoring link order did not restore original records")
	}
	exec(`SELECT pg_advisory_lock(hashtextextended('techstack:catalog-import',0))`)
	reject(input, false, "another catalog import")
	exec(`SELECT pg_advisory_unlock_all()`)

	changed := slices.Clone(input)
	for i := range changed {
		r := &changed[i]
		if r.Company == "openai" {
			r.Name, r.Domain = "Renamed", "renamed.test"
			if r.Highlight == 1 || r.Highlight == 2 {
				r.Highlight = 3 - r.Highlight
			}
		}
		if r.URL == input[rust].URL {
			r.Title, r.Note = "Edited title", "Edited note"
			r.NoteTranslations = maps.Clone(r.NoteTranslations)
			r.NoteTranslations["en"] = r.Note
		}
	}
	for _, preview := range []bool{true, false} {
		r := apply(changed, preview)
		if r.Changes["companies"].Updated != 1 || r.Changes["sources"].Updated != 1 || r.Changes["highlights"].Updated != 2 || r.Changes["usages"].Unchanged != mentions {
			t.Fatalf("edit: %+v", r)
		}
		if (state() == initial) != preview {
			t.Fatal("wrong preview/commit outcome")
		}
	}
	apply(input, false)
	if state() != initial {
		t.Fatal("restoring metadata and swapping ranks back did not restore original records")
	}

	// A missing rank is not a deletion. Its occupied position must still cause
	// the deferred UNIQUE check to fail after the metadata writes, even in preview.
	bad := slices.Clone(changed)
	for i := range bad {
		if bad[i].Company == "openai" && bad[i].Highlight == 1 {
			bad[i].Highlight = 0
		}
	}
	reject(bad, true, "23505")
	reject(bad, false, "23505")
	bad = slices.Clone(changed)
	bad[rust].Category = "Unreviewed"
	reject(bad, false, "changed category")
	bad = slices.Clone(changed)
	bad[rust].ProductKey, bad[rust].Product = "different", "Different"
	reject(bad, false, "another scope")
	bad = slices.Clone(changed)
	bad[rust].Purpose = "different"
	reject(bad, false, "another scope or purpose")

	// An additional URL is new evidence, not another usage or a new primary.
	extra := input[rust]
	extra.URL = "https://example.test/another-source"
	r := apply(append(slices.Clone(input), extra), false)
	if r.Changes["sources"].Created != 1 || r.Changes["usage_sources"].Created != 1 || r.Changes["usages"].Created != 0 {
		t.Fatalf("extra evidence: %+v", r)
	}
	more := state()
	apply(input, false)
	if state() != more {
		t.Fatal("omitting evidence must not delete it")
	}
	var primary string
	if err := admin.QueryRow(ctx, `SELECT s.canonical_url FROM technology_usages u JOIN sources s ON s.id=u.primary_source_id
		JOIN usage_sources l ON l.usage_id=u.id JOIN sources other ON other.id=l.source_id WHERE other.canonical_url=$1`, extra.URL).Scan(&primary); err != nil || primary != input[rust].URL {
		t.Fatalf("primary source changed: %s %v", primary, err)
	}

	// Simulate a partial load missing the PowerToys .NET usage.
	exec(`DELETE FROM technology_usages WHERE product_key='powertoys' AND technology_id=(SELECT id FROM technologies WHERE slug='dotnet')`)
	if r := apply(input, false); r.Changes["usages"].Created != 1 {
		t.Fatalf("partial import: %+v", r)
	}
	for _, status := range []string{"draft", "in_review", "archived"} {
		exec(`UPDATE technology_usages SET publication_status='` + status + `' WHERE product_key='powertoys'`)
		reject(changed, false, "unpublished usage")
	}
	exec(`UPDATE technology_usages SET publication_status='published' WHERE product_key='powertoys'`)
	_, err = admin.Exec(ctx, `UPDATE technology_usages SET usage_status='historical' WHERE product_key='powertoys'`)
	var pg *pgconn.PgError
	if !errors.As(err, &pg) || pg.Code != "23514" {
		t.Fatalf("expected historical usage constraint violation, got %v", err)
	}
	conflict := slices.Clone(input)
	conflict[evidence].Evidence = "different"
	reject(conflict, true, "changed evidence")
	conflict = slices.Clone(input)
	conflict[evidence].Historical = true
	reject(conflict, false, "unreviewed or historical")

	var published, history, applications, leaks int64
	err = admin.QueryRow(ctx, `SELECT (SELECT count(*) FROM published_usages),
		(SELECT count(*) FROM technology_usages WHERE usage_status='historical'),
		(SELECT count(*) FROM company_applications),
		(SELECT count(*) FROM technology_names WHERE name IN
		 ('HTTP','Server-Sent Events','JSON-RPC','JSONL','WebSockets','Rockset','codex-app-server-client','Unified Data Store'))`).Scan(&published, &history, &applications, &leaks)
	var detailed int64
	var names, expected []string
	for _, r := range input {
		expected = append(expected, r.Technology)
		if r.ComponentKey != "" {
			detailed++
		}
	}
	if err != nil || published != mentions || history != 0 || applications != detailed || leaks != 0 {
		t.Fatalf("published=%d history=%d applications=%d leaks=%d err=%v", published, history, applications, leaks, err)
	}
	slices.Sort(expected)
	expected = slices.Compact(expected)
	if err := admin.QueryRow(ctx, `SELECT array_agg(name ORDER BY name COLLATE "C") FROM technology_names`).Scan(&names); err != nil || !slices.Equal(names, expected) {
		t.Fatalf("stored technology names do not match reviewed snapshot: got %v, want %v, err=%v", names, expected, err)
	}
	exec(`UPDATE technology_names SET name='Other Python' WHERE name='Python';
		INSERT INTO technology_names(technology_id,name) SELECT id,'Python' FROM technologies WHERE slug='rust'`)
	reject(changed, false, "alias conflict")
	exec(`GRANT UPDATE (publication_status) ON technology_usages TO techstack_importer`)
	reject(input, false, "restricted techstack_importer")
	exec(`REVOKE UPDATE (publication_status) ON technology_usages FROM techstack_importer;
		GRANT DELETE ON technology_usages TO techstack_importer`)
	reject(input, false, "restricted techstack_importer")
}
