package importer

import (
	"reflect"
	"testing"
)

func TestResearchSnapshot(t *testing.T) {
	base, err := Load("../../../frontend/src/app")
	if err != nil {
		t.Fatal(err)
	}
	rows, err := LoadResearch(base, "../../../research")
	if err != nil {
		t.Fatal(err)
	}
	again, err := LoadResearch(base, "../../../research")
	if err != nil || !reflect.DeepEqual(rows, again) {
		t.Fatalf("unstable research load: %v", err)
	}
	companies, technologies, dates := map[string]bool{}, map[string]bool{}, map[string]string{}
	episodes := map[[4]string]bool{}
	history, years := 0, 0
	for _, r := range rows {
		if date, ok := dates[r.URL]; ok && date != r.Date {
			t.Fatalf("conflicting dates for %s", r.URL)
		}
		dates[r.URL], companies[r.Company], technologies[r.TechKey] = r.Date, true, true
		if r.Historical || r.EntryKind != "stack" {
			t.Fatalf("unreviewed entry: %+v", r)
		}
		// Reject the reviewed integration examples, not all uses of an SDK
		// or a language that happens to appear in a client template.
		switch r.URL {
		case "https://dev.twitch.tv/docs/chat/send-receive-messages/",
			"https://dev.twitch.tv/docs/embed/video-and-clips/",
			"https://www.canva.dev/docs/apps/canva-app-scripts/",
			"https://www.canva.dev/docs/apps/positioning-elements/",
			"https://business.reddit.com/advertise/reporting",
			"https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview",
			"https://developers.reddit.com/docs/capabilities/server/redis",
			"https://developers.figma.com/docs/plugins/working-in-slides/",
			"https://docs.stripe.com/checkout/embedded/quickstart.md":
			t.Errorf("client example in %s stack: %s (%s)", r.Company, r.Technology, r.URL)
		}
		if r.ComponentKey == "" {
			continue
		}
		key := [4]string{r.Company, r.ComponentKey, r.TechKey, r.Purpose}
		if episodes[key] || !validKey(r.ComponentKey) || !validKey(r.Purpose) || r.Evidence == "" || r.Description == "" {
			t.Fatalf("duplicate or incomplete episode: %s %s %s", r.Company, r.Component, r.Technology)
		}
		episodes[key] = true
		if r.Historical {
			history++
		}
	}
	for _, date := range dates {
		if len(date) == 4 {
			years++
		}
	}
	if len(companies) != 34 || len(technologies) != 305 || len(dates) != 322 || years != 0 || len(episodes) != 665 || history != 0 {
		t.Fatalf("companies=%d tech=%d sources=%d year-only=%d research mentions=%d historical=%d", len(companies), len(technologies), len(dates), years, len(episodes), history)
	}
}
