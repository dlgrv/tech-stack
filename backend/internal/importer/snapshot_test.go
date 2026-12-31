package importer

import (
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

func TestFrontendSnapshot(t *testing.T) {
	dir := filepath.Join("..", "..", "..", "frontend", "src", "app")
	rows, err := Load(dir)
	if err != nil {
		t.Fatal(err)
	}
	again, err := Load(dir)
	if err != nil || !reflect.DeepEqual(rows, again) {
		t.Fatalf("snapshot changed on replay: %v", err)
	}
	companies := strings.Fields("openai google microsoft stripe netflix meta figma spotify github vercel discord airbnb shopify")
	techs, sources, highlights := map[string]bool{}, map[string]bool{}, map[[2]string]bool{}
	usages := map[[4]string]bool{}
	products := map[string]int{}
	mentions := map[string]int{}
	for _, r := range rows {
		if r.MentionOrder != mentions[r.Company] {
			t.Fatalf("wrong mention order: %+v", r)
		}
		mentions[r.Company]++
		if companies[r.Position] != r.Company {
			t.Fatalf("wrong company order: %+v", r)
		}
		techs[r.TechKey], sources[r.URL] = true, true
		usages[[4]string{r.Company, r.ProductKey, r.TechKey, r.Purpose}] = true
		if r.Highlight > 0 {
			highlights[[2]string{r.Company, r.TechKey}] = true
		}
		products[r.ProductKey]++
		if r.TechKey == "dotnet" && (r.Highlight != 2 || r.Category != map[string]string{"teams": "Backend", "powertoys": "Native apps & OS"}[r.ProductKey]) {
			t.Fatalf("wrong .NET context: %+v", r)
		}
	}
	if len(rows) != 113 || len(usages) != 113 || len(techs) != 58 || len(sources) != 55 || len(highlights) != 55 {
		t.Fatalf("rows=%d usages=%d technologies=%d sources=%d highlights=%d", len(rows), len(usages), len(techs), len(sources), len(highlights))
	}
	if products[""] != 105 || products["visual-studio-code"] != 3 || products["teams"] != 2 || products["powertoys"] != 3 {
		t.Fatalf("products: %v", products)
	}
}

const (
	article = `{"title":"Changed","url":"https://github.com/microsoft/vscode/blob/main/package.json","note":"Teams uses Rust","tech":["C++"]}`
	legacy  = `{"name":"Renamed","domain":"microsoft.com","industry":"Tools","sources":[` + article + `]}`
	other   = `{"name":"New","domain":"other.test","industry":"Tools","slug":"stable","sources":[` + article + `]}`
	groups  = `{"Renamed":{"Backend":["C++"]},"New":{"Backend":["C++"]}}`
	order   = `{"New":[],"Renamed":["C++"]}`
)

func loadExample(t *testing.T, data, roles, featured string) ([]Row, error) {
	t.Helper()
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "data"), 0755); err != nil {
		t.Fatal(err)
	}
	for file, text := range map[string]string{"data/sample.json": data, "featured.json": featured, "roles.json": roles} {
		if err := os.WriteFile(filepath.Join(dir, file), []byte(text), 0600); err != nil {
			t.Fatal(err)
		}
	}
	return Load(dir)
}

func TestSnapshotIdentity(t *testing.T) {
	second := strings.Replace(article, "https://github.com/microsoft/vscode/blob/main/package.json", "https://other.test/article", 1)
	data := `[` + legacy + `,` + strings.Replace(other, article, article+`,`+second, 1) + `]`
	rows, err := loadExample(t, data, groups, order)
	if err != nil {
		t.Fatal(err)
	}
	if len(rows) != 3 || rows[0].Company != "stable" || rows[0].Position != 0 || rows[0].Highlight != 0 || rows[0].Product != "" || rows[0].TechKey != "cpp" || rows[1].Company != "stable" || rows[2].Company != "microsoft" || rows[2].Product != "Visual Studio Code" || rows[2].Highlight != 1 {
		t.Fatalf("unexpected scope, rank or inferred technologies: %+v", rows)
	}
}

func TestSnapshotOrder(t *testing.T) {
	data := `[{"name":"New","domain":"other.test","industry":"Tools","slug":"stable","sources":[
		{"title":"First","url":"https://other.test/z","note":"A","tech":["Rust","C++"]},
		{"title":"Second","url":"https://other.test/a","note":"B","tech":["Go","Rust"]}
	]}]`
	rows, err := loadExample(t, data, `{"New":{"Backend":["Go","C++","Rust"]}}`, `{"New":["C++"]}`)
	if err != nil {
		t.Fatal(err)
	}
	want := []struct {
		tech                     string
		categoryOrder, highlight int
	}{{"Rust", 2, 0}, {"C++", 1, 1}, {"Go", 0, 0}, {"Rust", 2, 0}}
	if len(rows) != len(want) {
		t.Fatalf("unexpected mentions: %+v", rows)
	}
	for i, w := range want {
		r := rows[i]
		if r.Technology != w.tech || r.MentionOrder != i || r.CategoryOrder != w.categoryOrder || r.Highlight != w.highlight {
			t.Errorf("mention %d: got %+v, want %+v", i, r, w)
		}
	}
}

func TestRejectInvalidSnapshot(t *testing.T) {
	data := `[` + legacy + `,` + other + `]`
	for _, tc := range []struct{ name, from, to string }{
		{"wrong slug", `"domain":"microsoft.com"`, `"domain":"microsoft.com","slug":"renamed"`},
		{"duplicate slug", `"stable"`, `"microsoft"`},
		{"missing slug", `"slug":"stable",`, ``},
		{"conflicting source", `"Changed"`, `"Other"`},
		{"duplicate source", article, article + `,` + article},
		{"duplicate mention", `"tech":["C++"]`, `"tech":["C++","C++"]`},
		{"missing source", `"Backend":["C++"]`, `"Backend":["C++","Go"]`},
		{"ambiguous role", `"Backend":["C++"]`, `"Backend":["C++"],"Other":["C++"]`},
		{"duplicate category", `"Backend":["C++"]`, `"Backend":["C++"],"Backend":["C++"]`},
		{"missing highlight source", `"New":[]`, `"New":["Go"]`},
		{"duplicate ranking", `"New":[]`, `"New":[],"New":[]`},
	} {
		t.Run(tc.name, func(t *testing.T) {
			change := func(s string) string { return strings.Replace(s, tc.from, tc.to, 1) }
			if rows, err := loadExample(t, change(data), change(groups), change(order)); err == nil || rows != nil {
				t.Fatalf("expected atomic rejection, got %+v, %v", rows, err)
			}
		})
	}
}

func TestKnownDotnetRoleRequired(t *testing.T) {
	teams := `{"title":"Changed","url":"https://devblogs.microsoft.com/dotnet/modernizing-push-notification-api-for-teams/","note":"Test","tech":[".NET"]}`
	data := `[` + strings.Replace(legacy, article, teams, 1) + `]`
	_, err := loadExample(t, data, `{"Renamed":{"Native apps & OS":[".NET"]}}`, `{"Renamed":[]}`)
	if err == nil || !strings.Contains(err.Error(), "Backend") {
		t.Fatalf("expected missing Teams Backend role, got %v", err)
	}
}

func TestSnapshotURL(t *testing.T) {
	for _, raw := range []string{"http://site.test/a", "https://site.test", "https://site.test/a#", "https://user@site.test/a", "https://site.test:443/a", "https://SITE.test/a", "https://bad..test/a", "https://site.test/a/../c", "https://site.test/a?x=%qq", "https://site.test/a b", "https://site.test/%70ackage.json", "https://site.test/a?"} {
		if validURL(raw) {
			t.Errorf("accepted %q", raw)
		}
	}
	if !validURL("https://site.test/Case%20Sensitive/?q=Test") {
		t.Fatal("rejected canonical URL")
	}
}
