// Command export-catalog writes the reviewed English catalog without a database.
package main

import (
	"cmp"
	"encoding/json"
	"fmt"
	"io"
	"math"
	"os"
	"slices"

	"github.com/dlgrv/tech-stack/backend/internal/importer"
)

type company struct {
	Slug     string    `json:"slug"`
	Name     string    `json:"name"`
	Domain   string    `json:"domain"`
	Industry string    `json:"industry"`
	Tech     []string  `json:"tech"`
	Sources  []*source `json:"sources"`
}

type source struct {
	URL   string   `json:"url"`
	Title string   `json:"title"`
	Note  string   `json:"note"`
	Date  string   `json:"date,omitempty"`
	Tech  []string `json:"tech"`
	Uses  []*usage `json:"uses,omitempty"`
}

type usage struct {
	Product   string   `json:"product,omitempty"`
	Component string   `json:"component"`
	Platform  string   `json:"platform,omitempty"`
	Purpose   string   `json:"purpose"`
	Tech      []string `json:"tech"`
}

func main() {
	if err := run(os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, "catalog export:", err)
		os.Exit(1)
	}
}

func run(out io.Writer) error {
	base, err := importer.Load("../frontend/src/app")
	if err != nil {
		return err
	}
	rows, err := importer.LoadResearch(base, "../research")
	if err != nil {
		return err
	}
	return json.NewEncoder(out).Encode(catalog(rows))
}

func catalog(rows []importer.Row) []company {
	// Position and MentionOrder are unique within the catalog and company,
	// respectively. First mentions define both source and technology order.
	slices.SortFunc(rows, func(a, b importer.Row) int {
		return cmp.Or(cmp.Compare(a.Position, b.Position), cmp.Compare(a.MentionOrder, b.MentionOrder))
	})
	companies := []company{}
	for len(rows) > 0 {
		n := 1
		for n < len(rows) && rows[n].Company == rows[0].Company {
			n++
		}
		companies = append(companies, profile(rows[:n]))
		rows = rows[n:]
	}
	return companies
}

func profile(rows []importer.Row) company {
	first := rows[0]
	c := company{Slug: first.Company, Name: first.Name, Domain: first.Domain, Industry: first.Industry}
	sources := map[string]*source{}
	// The same document can describe independent components and stacks.
	type scope struct{ url, product, component, platform, purpose, evidence string }
	uses := map[scope]*usage{}
	ranks := map[string]int{}
	for _, r := range rows {
		s := sources[r.URL]
		if s == nil {
			s = &source{URL: r.URL, Title: r.Title, Note: cmp.Or(r.NoteTranslations["en"], r.Note), Date: r.Date}
			sources[r.URL] = s
			c.Sources = append(c.Sources, s)
		}
		if !slices.Contains(s.Tech, r.Technology) {
			s.Tech = append(s.Tech, r.Technology)
		}
		if r.Description != "" && r.Evidence != "" && !r.Historical {
			key := scope{r.URL, r.Product, r.Component, r.Platform, r.Description, r.Evidence}
			u := uses[key]
			if u == nil {
				u = &usage{Product: r.Product, Platform: r.Platform,
					Component: cmp.Or(r.ComponentTranslations["en"], r.Component),
					Purpose:   cmp.Or(r.PurposeTranslations["en"], r.Description)}
				uses[key] = u
				s.Uses = append(s.Uses, u)
			}
			if !slices.Contains(u.Tech, r.Technology) {
				u.Tech = append(u.Tech, r.Technology)
			}
		}
		if _, seen := ranks[r.Technology]; !seen {
			c.Tech = append(c.Tech, r.Technology)
			ranks[r.Technology] = cmp.Or(r.Highlight, math.MaxInt)
		}
	}
	// Only the company stack promotes highlights; keep other mentions in order.
	slices.SortStableFunc(c.Tech, func(a, b string) int { return cmp.Compare(ranks[a], ranks[b]) })
	return c
}
