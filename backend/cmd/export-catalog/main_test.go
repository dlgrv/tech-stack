package main

import (
	"bytes"
	"encoding/json"
	"reflect"
	"regexp"
	"testing"

	"github.com/dlgrv/tech-stack/backend/internal/importer"
)

func TestCatalogOrderAndScope(t *testing.T) {
	got := catalog([]importer.Row{
		{Company: "alpha", Position: 1, URL: "one", Technology: "Y"},
		{Company: "beta", MentionOrder: 3, URL: "one", Technology: "Z"},
		{Company: "beta", MentionOrder: 2, URL: "two", Technology: "B", Highlight: 1},
		{Company: "beta", MentionOrder: 0, URL: "one", Technology: "Z"},
		{Company: "beta", MentionOrder: 1, URL: "one", Technology: "A", Highlight: 2},
		{Company: "beta", MentionOrder: 4, URL: "two", Technology: "Z"},
	})
	want := []company{
		{Slug: "beta", Tech: []string{"B", "A", "Z"}, Sources: []*source{
			{URL: "one", Tech: []string{"Z", "A"}},
			{URL: "two", Tech: []string{"B", "Z"}},
		}},
		{Slug: "alpha", Tech: []string{"Y"}, Sources: []*source{{URL: "one", Tech: []string{"Y"}}}},
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("unexpected catalog: %+v", got)
	}
}

func TestEnglishExport(t *testing.T) {
	t.Chdir("../..")
	var out bytes.Buffer
	if err := run(&out); err != nil {
		t.Fatal(err)
	}
	var companies []company
	if err := json.Unmarshal(out.Bytes(), &companies); err != nil {
		t.Fatal(err)
	}
	cyrillic := regexp.MustCompile(`\p{Cyrillic}`)
	var dated, undated int
	for _, c := range companies {
		for _, s := range c.Sources {
			if s.Title == "" || s.Note == "" || cyrillic.MatchString(s.Title+s.Note) {
				t.Errorf("missing English source text for %s", s.URL)
			}
			if s.Date == "" {
				undated++
			} else {
				dated++
			}
		}
	}
	if dated == 0 || undated == 0 || bytes.Contains(out.Bytes(), []byte(`"date":""`)) {
		t.Errorf("expected optional publication dates, got %d dated, %d undated", dated, undated)
	}
}
