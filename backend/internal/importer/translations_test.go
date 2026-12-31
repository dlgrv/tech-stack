package importer

import (
	"maps"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

func translationFixture(t *testing.T, file, replacement string) ([]Row, string) {
	t.Helper()
	dir := t.TempDir()
	if err := os.Mkdir(filepath.Join(dir, "translations"), 0755); err != nil {
		t.Fatal(err)
	}
	files := map[string]string{
		"locales": `["en", "ru", "pt-BR"]`,
		"components": `{
			"a/client": {"source":"en", "en":"Client; UI", "ru":"Интерфейс", "pt-BR":"Interface"},
			"a/api": {"shared":"API"}
		}`,
		"purposes": `{
			"a/use/x": {"ru":"Вывод", "en":"Display", "pt-BR":"Exibição"},
			"a/use/y": {"ru":"Вывод", "en":"Output", "pt-BR":"Saída"}
		}`,
		"notes": `{"https://a.test/post": {"en":"One; two", "ru":"Один и два", "pt-BR":"Um e dois"}}`,
	}
	if file != "" {
		files[file] = replacement
	}
	for name, data := range files {
		if err := os.WriteFile(filepath.Join(dir, "translations", name+".json"), []byte(data), 0600); err != nil {
			t.Fatal(err)
		}
	}
	row := Row{Company: "a", URL: "https://a.test/source", Component: "Client; UI", ComponentKey: "client", Purpose: "use", TechKey: "x", Description: "Вывод"}
	rows := []Row{
		row,
		{Company: "a", URL: row.URL, Component: "API", ComponentKey: "api"},
		row,
		{Company: "a", URL: "https://a.test/post", Note: "One; two", EditorialNote: true},
	}
	rows[2].TechKey = "y"
	return rows, dir
}

func TestLocalizeByIdentity(t *testing.T) {
	rows, dir := translationFixture(t, "", "")
	if err := Localize(rows, dir); err != nil {
		t.Fatal(err)
	}
	if rows[0].PurposeTranslations["en"] != "Display" || rows[2].PurposeTranslations["en"] != "Output" {
		t.Fatal("identical source text must not collapse distinct usages")
	}
	if !slices.Equal(rows[0].locales, []string{"en", "ru", "pt-BR"}) || rows[1].ComponentTranslations["pt-BR"] != "API" {
		t.Fatal("shared names must cover every registered locale")
	}
	for _, r := range rows[:3] {
		want := map[string]string{"en": "Client; UI; API", "ru": "Интерфейс; API", "pt-BR": "Interface; API"}
		if r.Note != "Client; UI; API" || !maps.Equal(r.NoteTranslations, want) {
			t.Fatalf("derived note %q: got %v, want %v", r.Note, r.NoteTranslations, want)
		}
	}
	if r := rows[3]; r.NoteTranslations["ru"] != "Один и два" || len(r.PurposeTranslations)+len(r.ComponentTranslations) != 0 {
		t.Fatalf("unexpected editorial summary: %+v", r)
	}
}

func TestLocalizeRejectsInvalidCatalog(t *testing.T) {
	for _, tc := range []struct{ name, file, data, want string }{
		{"missing", "purposes", `{}`, "missing translation"},
		{"missing component", "components", `{}`, "missing translation"},
		{"missing editorial note", "notes", `{}`, "missing translation"},
		{"orphan", "notes", `{"https://a.test/post":{"en":"One; two","ru":"Один и два","pt-BR":"Um e dois"},"unused":{}}`, "orphan"},
		{"stale", "notes", `{"https://a.test/post":{"en":"Old","ru":"Старый","pt-BR":"Antigo"}}`, "stale"},
		{"ambiguous", "components", `{"a/client":{"shared":"Client; UI","en":"Client; UI"}}`, "mixed shared"},
		{"no source", "components", `{"a/client":{"en":"Client; UI","ru":"Интерфейс","pt-BR":"Interface"}}`, "missing source"},
		{"unregistered", "notes", `{"https://a.test/post":{"en":"One; two","ru":"Один и два","pt-BR":"Um e dois","fr":"Un et deux"}}`, "registered locales"},
		{"empty", "notes", `{"https://a.test/post":{"en":"One; two","ru":" ","pt-BR":"Um e dois"}}`, "invalid ru"},
		{"extra locale", "locales", `["en","ru","pt-BR","zh-Hant"]`, "missing or invalid zh-Hant"},
		{"duplicate locale", "locales", `["en","en","ru"]`, "duplicate locale"},
		{"bad locale", "locales", `["en","pt_BR","ru"]`, "invalid or duplicate locale"},
		{"missing source locale", "locales", `["en"]`, "source locale"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			rows, dir := translationFixture(t, tc.file, tc.data)
			if err := Localize(rows, dir); err == nil || !strings.Contains(err.Error(), tc.want) {
				t.Fatalf("got %v, want error containing %q", err, tc.want)
			}
		})
	}
}

func TestLocalizeDetectsChangedOriginals(t *testing.T) {
	rows, dir := translationFixture(t, "", "")
	for _, original := range []*string{&rows[2].Description, &rows[2].Component, &rows[1].Component, &rows[3].Note} {
		old := *original
		*original += "!"
		if err := Localize(rows, dir); err == nil || !strings.Contains(err.Error(), "stale") {
			t.Fatalf("changed %q: expected stale translation error, got %v", old, err)
		}
		*original = old
	}
}
