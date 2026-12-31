// Package importer validates the frontend catalog before any database writes.
package importer

import (
	"encoding/json/jsontext"
	"encoding/json/v2"
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"unicode"
)

// Row is one source's evidence for a usage. Empty product fields mean company
// scope. Position, MentionOrder (within company) and CategoryOrder (within
// company and role) are zero-based. Highlight is one-based or zero if unranked.
type Row struct {
	Company               string            `json:"company"`
	Name                  string            `json:"name"`
	Domain                string            `json:"domain"`
	Industry              string            `json:"industry"`
	Position              int               `json:"position"`
	Title                 string            `json:"title"`
	URL                   string            `json:"url"`
	Note                  string            `json:"note"`
	Technology            string            `json:"technology"`
	TechKey               string            `json:"tech_key"`
	EntryKind             string            `json:"entry_kind"` // empty for legacy snapshots without classification
	Category              string            `json:"category"`
	Product               string            `json:"product"`
	ProductKey            string            `json:"product_key"`
	Purpose               string            `json:"purpose"` // stable key; not the display text
	Description           string            `json:"description"`
	Component             string            `json:"component"`
	ComponentKey          string            `json:"component_key"`
	Platform              string            `json:"platform"`
	Historical            bool              `json:"historical"`
	Evidence              string            `json:"evidence"`
	Date                  string            `json:"date"`
	Highlight             int               `json:"highlight"`
	MentionOrder          int               `json:"mention_order"`
	CategoryOrder         int               `json:"category_order"`
	EditorialNote         bool              `json:"-"`
	PurposeTranslations   map[string]string `json:"purpose_translations,omitempty"`
	ComponentTranslations map[string]string `json:"component_translations,omitempty"`
	NoteTranslations      map[string]string `json:"note_translations,omitempty"`
	// Set only by Localize, never supplied by the raw snapshot.
	locales []string
}

type company struct {
	Slug     string `json:"slug"`
	Name     string `json:"name"`
	Domain   string `json:"domain"`
	Industry string `json:"industry"`
	Sources  []struct {
		Title string   `json:"title"`
		URL   string   `json:"url"`
		Note  string   `json:"note"`
		Tech  []string `json:"tech"`
	} `json:"sources"`
}

// The original files have no slugs. Never derive a company ID from its name.
var legacySlugs = map[string]string{
	"openai.com": "openai", "google.com": "google", "microsoft.com": "microsoft",
	"stripe.com": "stripe", "netflix.com": "netflix", "meta.com": "meta",
	"figma.com": "figma", "spotify.com": "spotify", "github.com": "github",
	"vercel.com": "vercel", "discord.com": "discord", "airbnb.com": "airbnb", "shopify.com": "shopify",
}

// Only these reviewed company/document pairs supply additional context.
// Titles and notes are mutable prose, never identifiers.
type scope struct{ product, purpose, dotnetRole string }

var scopes = map[string]map[string]scope{
	"microsoft": {
		"https://devblogs.microsoft.com/dotnet/modernizing-push-notification-api-for-teams/":                       {product: "Teams", dotnetRole: "Backend"},
		"https://github.com/microsoft/PowerToys/blob/main/src/modules/launcher/PowerLauncher/PowerLauncher.csproj": {product: "PowerToys", dotnetRole: "Native apps & OS"},
		"https://github.com/microsoft/vscode/blob/main/package.json":                                               {product: "Visual Studio Code"},
		"https://github.com/microsoft/vscode/blob/main/src/vs/platform/storage/electron-main/storageMain.ts":       {product: "Visual Studio Code"},
	},
	"openai": {
		"https://openai.com/index/scaling-storage-one-billion-users-part-one/": {purpose: "habitat-storage"},
		"https://openai.com/index/unlocking-the-codex-harness/":                {purpose: "codex-server"},
		"https://openai.com/index/scaling-postgresql/":                         {purpose: "connection-pooling"},
		"https://openai.com/index/delivering-low-latency-voice-ai-at-scale/":   {purpose: "voice"},
	},
	"discord": {
		"https://discord.com/blog/how-discord-stores-trillions-of-messages":                   {purpose: "message-storage"},
		"https://discord.com/blog/using-rust-to-scale-elixir-for-11-million-concurrent-users": {purpose: "member-lists"},
	},
	"spotify": {
		"https://engineering.atspotify.com/2021/02/how-spotify-optimized-the-largest-dataflow-job-ever-for-wrapped-2020": {purpose: "wrapped"},
		"https://engineering.atspotify.com/2024/05/data-platform-explained-part-ii":                                      {purpose: "workflows"},
	},
}

var (
	domainPattern = regexp.MustCompile(`^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]([a-z0-9-]{0,61}[a-z0-9])?$`)
	keyPattern    = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)
	separator     = regexp.MustCompile(`[^a-z0-9]+`)
)

func slug(name string) string {
	switch name {
	case "C++":
		return "cpp"
	case "C#":
		return "csharp"
	case ".NET":
		return "dotnet"
	}
	return separator.ReplaceAllString(strings.ToLower(name), "-")
}

func validKey(s string) bool    { return len(s) <= 96 && keyPattern.MatchString(s) }
func validDomain(s string) bool { return len(s) <= 253 && domainPattern.MatchString(s) }
func validName(s string) bool {
	return s != "" && len(s) <= 512 && strings.TrimSpace(s) == s && !strings.Contains(s, "  ") && strings.IndexFunc(s, unicode.IsControl) < 0
}

// Accept canonical HTTPS URLs, not alternate spellings of the same source.
func validURL(raw string) bool {
	u, err := url.Parse(raw)
	// RawPath is set when the supplied path differs from Go's canonical escaping.
	// An alternate spelling such as %70ackage.json must not bypass a reviewed scope.
	if err != nil || len(raw) > 2048 || u.Scheme != "https" || !validDomain(u.Host) || u.User != nil || u.RawPath != "" || u.ForceQuery ||
		!strings.HasPrefix(u.EscapedPath(), "/") || strings.ContainsAny(raw, "#\\") || strings.IndexFunc(raw, unicode.IsSpace) >= 0 || u.String() != raw {
		return false
	}
	for segment := range strings.SplitSeq(u.EscapedPath(), "/") {
		part, _ := url.PathUnescape(segment)
		if part == "." || part == ".." {
			return false
		}
	}
	_, err = url.QueryUnescape(u.RawQuery)
	return err == nil
}

// featured.json uses object member order for company display order.
type ranking struct {
	name string
	tech []string
}
type featured []ranking

func (f *featured) UnmarshalJSONFrom(d *jsontext.Decoder) error {
	if tok, err := d.ReadToken(); err != nil || tok.Kind() != '{' {
		return fmt.Errorf("expected a company ranking object")
	}
	for d.PeekKind() != '}' {
		var r ranking
		if err := json.UnmarshalDecode(d, &r.name); err != nil {
			return err
		}
		if err := json.UnmarshalDecode(d, &r.tech); err != nil {
			return err
		}
		if r.tech == nil {
			return fmt.Errorf("%s: expected highlight list", r.name)
		}
		*f = append(*f, r)
	}
	_, err := d.ReadToken()
	return err
}

func readJSON(path string, dest any) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	if err := json.Unmarshal(data, dest, json.RejectUnknownMembers(true)); err != nil {
		return fmt.Errorf("%s: %w", path, err)
	}
	return nil
}

// Load reads frontend/src/app, returning either a complete snapshot or no rows.
func Load(dir string) ([]Row, error) {
	var order featured
	if err := readJSON(filepath.Join(dir, "featured.json"), &order); err != nil {
		return nil, err
	}
	var roles map[string]map[string][]string
	if err := readJSON(filepath.Join(dir, "roles.json"), &roles); err != nil {
		return nil, err
	}
	files, err := os.ReadDir(filepath.Join(dir, "data"))
	if err != nil {
		return nil, err
	}
	companies := make(map[string]company)
	slugs := make(map[string]bool)
	industries := make(map[string]string)
	for _, file := range files {
		if !strings.HasSuffix(file.Name(), ".json") {
			continue
		}
		var batch []company
		if err := readJSON(filepath.Join(dir, "data", file.Name()), &batch); err != nil {
			return nil, err
		}
		if len(batch) == 0 {
			return nil, fmt.Errorf("%s: no companies", file.Name())
		}
		for _, c := range batch {
			pinned := legacySlugs[c.Domain]
			if c.Slug == "" {
				c.Slug = pinned
			}
			if !validKey(c.Slug) || (pinned != "" && c.Slug != pinned) || slugs[c.Slug] {
				return nil, fmt.Errorf("%s: missing, conflicting or duplicate slug %q", c.Name, c.Slug)
			}
			name := strings.ToLower(c.Name)
			if !validName(c.Name) || companies[name].Name != "" || !validDomain(c.Domain) || !validName(c.Industry) || len(c.Sources) == 0 {
				return nil, fmt.Errorf("%s: invalid or duplicate company %q or missing sources", file.Name(), c.Name)
			}
			key := strings.ToLower(c.Industry)
			if prev := industries[key]; prev != "" && prev != c.Industry {
				return nil, fmt.Errorf("conflicting industries %q and %q", prev, c.Industry)
			}
			industries[key], slugs[c.Slug], companies[name] = c.Industry, true, c
		}
	}
	if len(order) == 0 || len(order) != len(companies) || len(order) != len(roles) {
		return nil, fmt.Errorf("companies must match across data, roles and featured")
	}
	s := snapshot{categories: map[string]string{}, technologies: map[string]string{}, documents: map[string]document{}}
	for pos, rank := range order {
		c, ok := companies[strings.ToLower(rank.name)]
		if !ok || c.Name != rank.name || len(roles[c.Name]) == 0 {
			return nil, fmt.Errorf("%s: missing company or roles", rank.name)
		}
		if err := s.add(c, pos, rank.tech, roles[c.Name]); err != nil {
			return nil, fmt.Errorf("%s: %w", c.Name, err)
		}
	}
	return s.rows, nil
}

type document struct{ title, note string }
type snapshot struct {
	categories, technologies map[string]string
	documents                map[string]document
	rows                     []Row
}

func (s *snapshot) add(c company, position int, featured []string, roles map[string][]string) error {
	type membership struct{ tech, category string }
	type rank struct {
		index     int
		mentioned bool
	}
	ranks := map[membership]*rank{}
	categories := map[string][]string{}
	for category, names := range roles {
		key := strings.ToLower(category)
		if prev := s.categories[key]; !validName(category) || len(names) == 0 || (prev != "" && prev != category) {
			return fmt.Errorf("invalid or conflicting category %q", category)
		}
		s.categories[key] = category
		for i, tech := range names {
			m := membership{tech, category}
			if ranks[m] != nil {
				return fmt.Errorf("duplicate role %s: %s", category, tech)
			}
			ranks[m] = &rank{index: i}
			categories[tech] = append(categories[tech], category)
		}
	}
	highlights := map[string]int{}
	for i, tech := range featured {
		if highlights[tech] != 0 || categories[tech] == nil {
			return fmt.Errorf("duplicate or unknown highlight %q", tech)
		}
		highlights[tech] = i + 1
	}
	seen := map[string]bool{}
	firstRow := len(s.rows)
	for _, src := range c.Sources {
		doc := document{src.Title, src.Note}
		if !validURL(src.URL) || strings.TrimSpace(src.Title) == "" || strings.TrimSpace(src.Note) == "" || strings.Contains(src.Title+src.Note, "\x00") || len(src.Tech) == 0 {
			return fmt.Errorf("invalid source %q", src.URL)
		}
		if old, ok := s.documents[src.URL]; ok && old != doc {
			return fmt.Errorf("conflicting metadata for %s", src.URL)
		}
		if seen[src.URL] {
			return fmt.Errorf("duplicate source %s", src.URL)
		}
		seen[src.URL], s.documents[src.URL] = true, doc
		ctx := scopes[c.Slug][src.URL]
		if ctx.purpose == "" {
			ctx.purpose = "documented"
		}
		mentioned := map[string]bool{}
		for _, tech := range src.Tech {
			key := slug(tech)
			if old := s.technologies[key]; !validName(tech) || !validKey(key) || mentioned[tech] || (old != "" && old != tech) {
				return fmt.Errorf("%s: invalid, duplicate or conflicting technology %q", src.URL, tech)
			}
			mentioned[tech], s.technologies[key] = true, tech
			choices := categories[tech]
			var category string
			switch {
			case tech == ".NET" && ctx.dotnetRole != "":
				if !slices.Contains(choices, ctx.dotnetRole) {
					return fmt.Errorf("%s: missing .NET role %q", src.URL, ctx.dotnetRole)
				}
				category = ctx.dotnetRole
			case len(choices) == 1:
				category = choices[0]
			default:
				return fmt.Errorf("%s: missing or ambiguous role for %q", src.URL, tech)
			}
			role := ranks[membership{tech, category}]
			role.mentioned = true
			s.rows = append(s.rows, Row{
				Company: c.Slug, Name: c.Name, Domain: c.Domain, Industry: c.Industry, Position: position,
				Title: src.Title, URL: src.URL, Note: src.Note, EditorialNote: true, Technology: tech, TechKey: key, Category: category,
				Product: ctx.product, ProductKey: slug(ctx.product), Purpose: ctx.purpose, Highlight: highlights[tech],
				MentionOrder: len(s.rows) - firstRow, CategoryOrder: role.index,
			})
		}
	}
	for m, role := range ranks {
		if !role.mentioned {
			return fmt.Errorf("no source for %s: %s", m.category, m.tech)
		}
	}
	return nil
}
