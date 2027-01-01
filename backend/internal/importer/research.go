package importer

import (
	"crypto/sha256"
	"fmt"
	"maps"
	"path/filepath"
	"slices"
	"strings"
	"time"
)

type researchCatalog struct {
	Companies map[string]struct {
		Slug     string `json:"slug"`
		Domain   string `json:"domain"`
		Industry string `json:"industry"`
		Research string `json:"research"`
	} `json:"companies"`
	Aliases    map[string]string   `json:"aliases"`
	Categories map[string][]string `json:"categories"`
	Featured   map[string][]string `json:"featured"`
}

type researchFile struct {
	Company string              `json:"company"`
	Gaps    []string            `json:"gaps"` // open questions, never evidence
	Sources []researchSource    `json:"sources"`
	Search  []map[string]string `json:"search"` // discovery logs, never evidence
	Leads   []map[string]string `json:"leads"`
}

// Research is filed under the original teams. Group product variants for display
// without attributing a Cursor implementation to Grok Build or vice versa.
func spaceXScope(team, product, component string) (string, string, error) {
	var group string
	switch product {
	case "":
		return "", team + " — " + component, nil
	case "Grok API", "Colossus":
		return product, component, nil
	case "Grok 4.8", "Grok Voice", "Grok Bot":
		group = "Grok"
	case "Grok Build", "Cursor":
		group = "Grok Build (Cursor)"
	case "Colossus I", "Colossus II":
		group = "Colossus"
	default:
		return "", "", fmt.Errorf("unreviewed SpaceX product %q", product)
	}
	return group, product + " — " + component, nil
}

func researchSources(dir, collection string, c Row) ([]researchSource, error) {
	type origin struct{ slug, name string }
	origins := []origin{{c.Company, c.Name}}
	sets := []string{"products", "supplement"}
	switch collection {
	case "":
	case "ai":
		sets = []string{"ai", "ai/round-2"}
		if c.Company == "spacex" {
			origins = []origin{{"xai", "xAI"}, {"anysphere", "Anysphere"}}
		}
	default:
		return nil, fmt.Errorf("%s: unknown research collection %q", c.Company, collection)
	}
	var sources []researchSource
	for _, team := range origins {
		for _, set := range sets {
			var data researchFile
			if err := readJSON(filepath.Join(dir, set, team.slug+".json"), &data); err != nil {
				return nil, err
			}
			if data.Company != team.name || len(data.Sources) == 0 {
				return nil, fmt.Errorf("%s/%s: missing or mismatched company", set, team.slug)
			}
			for _, src := range data.Sources {
				if c.Company == "spacex" {
					for i := range src.Uses {
						u := &src.Uses[i]
						product, component, err := spaceXScope(team.name, u.Product, u.Component)
						if err != nil {
							return nil, err
						}
						u.Product, u.Component = product, component
					}
				}
				sources = append(sources, src)
			}
		}
	}
	return sources, nil
}

type researchSource struct {
	Title string `json:"title"`
	URL   string `json:"url"`
	Date  string `json:"date"`
	Uses  []struct {
		Product   string   `json:"product"`
		Component string   `json:"component"`
		Platform  string   `json:"platform"`
		Tech      []string `json:"tech"`
		Purpose   string   `json:"purpose"`
		Status    string   `json:"status"`
		Evidence  string   `json:"evidence"`
	} `json:"uses"`
}

// The research files use localized names, not ASCII identifiers. Isolate
// equally named components of different products. Within a component the
// snapshot has one task per technology and platform set. Don't key on prose:
// a conflicting task must be reviewed rather than silently duplicated.
func researchKey(parts ...string) string {
	return fmt.Sprintf("research-%x", sha256.Sum256([]byte(strings.Join(parts, "\x00"))))
}

func validDate(date string) bool {
	if date == "" {
		return true
	}
	layout := time.DateOnly
	if len(date) == 4 {
		layout = "2006"
	}
	d, err := time.Parse(layout, date)
	return err == nil && d.Year() >= 1000
}

// The empty scope is a summary in the original directory, never a wildcard.
// Match a technology to the exact source and application reviewed for it.
type review map[string]map[string]map[string][]string

func (v review) take(company, url, scope, tech string) bool {
	scopes := v[company][url]
	names := scopes[scope]
	i := slices.Index(names, tech)
	if i < 0 {
		return false
	}
	scopes[scope] = slices.Delete(names, i, i+1)
	return true
}

func (v review) check() error {
	for id, docs := range v {
		for url, scopes := range docs {
			for scope, names := range scopes {
				if len(names) > 0 {
					return fmt.Errorf("%s: unmatched approval for %s (%s): %v", id, url, scope, names)
				}
			}
		}
	}
	return nil
}

// LoadResearch filters both the legacy directory and the research archive.
// Categories are the public technology allowlist; current.json further limits
// where each name can appear. Neither a date nor 'documented' implies approval.
func LoadResearch(base []Row, dir string) ([]Row, error) {
	var cfg researchCatalog
	if err := readJSON(filepath.Join(dir, "catalog.json"), &cfg); err != nil {
		return nil, err
	}
	companies := map[string]Row{}
	docs := map[string]document{}
	technologies := map[string]string{}
	roles := map[string]string{}
	type rank struct{ company, category, tech string }
	ranks := map[rank]int{}
	for _, r := range base {
		companies[r.Company] = Row{Company: r.Company, Name: r.Name, Domain: r.Domain, Industry: r.Industry, Position: r.Position, MentionOrder: r.MentionOrder + 1}
		docs[r.URL] = document{r.Title, r.Note}
		technologies[r.TechKey] = r.Technology
		ranks[rank{r.Company, r.Category, r.Technology}] = r.CategoryOrder
	}
	for category, names := range cfg.Categories {
		if !validName(category) || len(names) == 0 {
			return nil, fmt.Errorf("invalid research category %q", category)
		}
		for _, name := range names {
			key := strings.Trim(slug(name), "-")
			if old := technologies[key]; !validName(name) || !validKey(key) || (old != "" && old != name) || roles[name] != "" {
				return nil, fmt.Errorf("invalid or conflicting research technology %q (%s)", name, old)
			}
			technologies[key], roles[name] = name, category
		}
	}
	var approved review
	if err := readJSON(filepath.Join(dir, "current.json"), &approved); err != nil {
		return nil, err
	}
	var additional map[string][]researchSource
	if err := readJSON(filepath.Join(dir, "additional.json"), &additional); err != nil {
		return nil, err
	}
	for alias, name := range cfg.Aliases {
		if !validName(alias) || roles[name] == "" || roles[alias] != "" {
			return nil, fmt.Errorf("invalid technology alias %q -> %q", alias, name)
		}
	}
	for _, name := range slices.Sorted(maps.Keys(cfg.Companies)) {
		c := cfg.Companies[name]
		if !validName(name) || !validKey(c.Slug) || companies[c.Slug].Name != "" || !validDomain(c.Domain) || !validName(c.Industry) {
			return nil, fmt.Errorf("invalid research company %q", name)
		}
		companies[c.Slug] = Row{Company: c.Slug, Name: name, Domain: c.Domain, Industry: c.Industry, Position: len(companies)}
	}
	for id := range additional {
		if companies[id].Name == "" {
			return nil, fmt.Errorf("unknown company %q", id)
		}
	}
	var rows []Row
	seen := map[string]map[string]bool{}
	for id := range companies {
		seen[id] = map[string]bool{}
	}
	for _, r := range base {
		if roles[r.Technology] == "" || r.Historical || !approved.take(r.Company, r.URL, "", r.Technology) {
			continue
		}
		r.Highlight = slices.Index(cfg.Featured[r.Company], r.Technology) + 1
		r.EntryKind = "stack"
		seen[r.Company][r.Technology] = true
		rows = append(rows, r)
	}
	summaries := len(rows)
	dates := map[string]string{}
	products := map[[2]string]string{}
	for _, r := range base {
		products[[2]string{r.Company, r.ProductKey}] = r.Product
	}
	for _, id := range slices.Sorted(maps.Keys(companies)) {
		c := companies[id]
		featured := cfg.Featured[id]
		if len(featured) == 0 {
			return nil, fmt.Errorf("%s: no highlights", id)
		}
		sources, err := researchSources(dir, cfg.Companies[c.Name].Research, c)
		if err != nil {
			return nil, err
		}
		for _, src := range append(sources, additional[id]...) {
			_, duplicate := dates[src.URL]
			if duplicate || !validURL(src.URL) || !validDate(src.Date) || strings.TrimSpace(src.Title) == "" || len(src.Uses) == 0 {
				return nil, fmt.Errorf("%s: duplicate or invalid research source %q", id, src.URL)
			}
			dates[src.URL] = src.Date
			doc, existing := docs[src.URL]
			first := len(rows)
			for _, u := range src.Uses {
				if u.Status == "historical" {
					continue
				}
				scope := u.Component
				if u.Product != "" {
					scope = u.Product + " / " + scope
				}
				if u.Platform != "" {
					scope += " / " + u.Platform
				}
				var names []string
				for _, tech := range u.Tech {
					if canonical, ok := cfg.Aliases[tech]; ok {
						tech = canonical
					}
					if roles[tech] != "" && approved.take(id, src.URL, scope, tech) {
						names = append(names, tech)
					}
				}
				if len(names) == 0 {
					continue
				}
				r := c
				r.URL, r.Date, r.EntryKind = src.URL, src.Date, "stack"
				r.EditorialNote = existing
				r.Product, r.ProductKey = u.Product, strings.Trim(slug(u.Product), "-")
				pk := [2]string{id, r.ProductKey}
				if old := products[pk]; (r.Product != "" && (!validName(r.Product) || !validKey(r.ProductKey))) || (old != "" && old != r.Product) {
					return nil, fmt.Errorf("%s: invalid or conflicting product %q", id, r.Product)
				}
				products[pk] = r.Product
				if !validName(u.Component) || strings.TrimSpace(u.Purpose) == "" || strings.TrimSpace(u.Evidence) == "" || len(u.Tech) == 0 || u.Status != "documented" {
					return nil, fmt.Errorf("%s: invalid research entry for %q", src.URL, u.Component)
				}
				r.Component, r.ComponentKey = u.Component, researchKey(r.ProductKey, u.Component)
				if u.Platform != "" {
					parts := strings.Split(u.Platform, ", ")
					for _, p := range parts {
						if !validName(p) || strings.Contains(p, ",") {
							return nil, fmt.Errorf("invalid platform %q", p)
						}
					}
					slices.Sort(parts)
					r.Platform = strings.Join(slices.Compact(parts), ", ")
				}
				r.Purpose, r.Description, r.Evidence = researchKey(r.ComponentKey, r.Platform), u.Purpose, u.Evidence
				for _, tech := range names {
					r.Technology, r.TechKey, r.Category = tech, strings.Trim(slug(tech), "-"), roles[tech]
					k := rank{id, r.Category, tech}
					if _, ok := ranks[k]; !ok {
						ranks[k] = c.MentionOrder
					}
					r.CategoryOrder, r.MentionOrder = ranks[k], c.MentionOrder
					c.MentionOrder++
					seen[id][tech] = true
					r.Highlight = slices.Index(featured, tech) + 1
					rows = append(rows, r)
				}
			}
			if !existing {
				doc = document{src.Title, ""}
			}
			for i := first; i < len(rows); i++ {
				rows[i].Title, rows[i].Note = doc.title, doc.note
			}
		}
		for i, tech := range featured {
			if !seen[id][tech] || slices.Index(featured, tech) != i {
				return nil, fmt.Errorf("%s: unsupported or duplicate highlight %q", id, tech)
			}
		}
	}
	for i := range summaries {
		rows[i].Date = dates[rows[i].URL]
	}
	if err := approved.check(); err != nil {
		return nil, err
	}
	if err := Localize(rows, dir); err != nil {
		return nil, err
	}
	return rows, nil
}
