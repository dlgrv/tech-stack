package importer

import (
	"fmt"
	"maps"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"unicode"
)

var localeTag = regexp.MustCompile(`^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2}|-[0-9]{3})?$`)

func checkTranslations(texts map[string]string, locales []string) error {
	for _, tag := range locales {
		text := texts[tag]
		if text == "" || strings.TrimSpace(text) != text || strings.IndexFunc(text, unicode.IsControl) >= 0 {
			return fmt.Errorf("missing or invalid %s translation", tag)
		}
	}
	if len(locales) == 0 || len(texts) != len(locales) {
		return fmt.Errorf("translations do not match registered locales %v", locales)
	}
	return nil
}

type translationFile struct {
	name    string
	entries map[string]map[string]string
	used    map[string]bool
}

// Look up by identity only. The reviewed source value is a revision check, not
// a lookup key: changing the original requires re-reviewing its translations.
func (f translationFile) lookup(id, original, source string, locales []string) (map[string]string, error) {
	entry, ok := f.entries[id]
	if !ok {
		return nil, fmt.Errorf("%s: missing translation for %s", f.name, id)
	}
	f.used[id] = true
	texts := maps.Clone(entry)
	// Component originals can be in different languages, or explicitly
	// language-independent. Neither case is inferred from the text itself.
	if source == "" {
		if name, shared := texts["shared"]; shared {
			if len(texts) != 1 {
				return nil, fmt.Errorf("%s: mixed shared and translated name for %s", f.name, id)
			}
			delete(texts, "shared")
			for _, tag := range locales {
				texts[tag] = name
			}
			source = "en"
		} else {
			source = texts["source"]
			delete(texts, "source")
		}
	}
	if err := checkTranslations(texts, locales); err != nil {
		return nil, fmt.Errorf("%s: %s: %w", f.name, id, err)
	}
	if texts[source] != original {
		return nil, fmt.Errorf("%s: stale or missing source for %s", f.name, id)
	}
	return texts, nil
}

// Each language lists distinct component names in research order. Keep the
// original separately (empty tag); a semicolon within one name is not a split.
type noteParts map[string][]string

func (p noteParts) add(tag, name string) {
	if !slices.Contains(p[tag], name) {
		p[tag] = append(p[tag], name)
	}
}

// Localize validates the complete approved snapshot before import. Only
// editorial notes have independent translations; research notes are derived.
func Localize(rows []Row, dir string) error {
	dir = filepath.Join(dir, "translations")
	var locales []string
	if err := readJSON(filepath.Join(dir, "locales.json"), &locales); err != nil {
		return err
	}
	for i, tag := range locales {
		if !localeTag.MatchString(tag) || slices.Contains(locales[:i], tag) {
			return fmt.Errorf("locales.json: invalid or duplicate locale %q", tag)
		}
	}
	if !slices.Contains(locales, "en") || !slices.Contains(locales, "ru") {
		return fmt.Errorf("locales.json: missing editorial or research source locale")
	}
	purposes := translationFile{name: "purposes.json"}
	components := translationFile{name: "components.json"}
	notes := translationFile{name: "notes.json"}
	files := []*translationFile{&purposes, &components, &notes}
	for _, f := range files {
		if err := readJSON(filepath.Join(dir, f.name), &f.entries); err != nil {
			return err
		}
		f.used = map[string]bool{}
	}

	parts := map[string]noteParts{}
	for i := range rows {
		r := &rows[i]
		r.locales = locales
		var err error
		if r.Description != "" {
			id := r.Company + "/" + r.Purpose
			// Several technologies can serve different purposes in the same
			// component/platform context (e.g. Blink's V8 and Skia).
			if _, ok := purposes.entries[id+"/"+r.TechKey]; ok {
				id += "/" + r.TechKey
			}
			r.PurposeTranslations, err = purposes.lookup(id, r.Description, "ru", locales)
			if err != nil {
				return err
			}
		}
		if r.Component != "" {
			r.ComponentTranslations, err = components.lookup(r.Company+"/"+r.ComponentKey, r.Component, "", locales)
			if err != nil {
				return err
			}
		}
		if r.EditorialNote {
			r.NoteTranslations, err = notes.lookup(r.URL, r.Note, "en", locales)
			if err != nil {
				return err
			}
		} else if r.Component != "" {
			if parts[r.URL] == nil {
				parts[r.URL] = noteParts{}
			}
			parts[r.URL].add("", r.Component)
			for tag, name := range r.ComponentTranslations {
				parts[r.URL].add(tag, name)
			}
		}
	}
	for _, f := range files {
		for id := range f.entries {
			if !f.used[id] {
				return fmt.Errorf("%s: orphan translation for %s", f.name, id)
			}
		}
	}
	for i := range rows {
		r := &rows[i]
		if p := parts[r.URL]; !r.EditorialNote && p != nil {
			r.Note = strings.Join(p[""], "; ")
			r.NoteTranslations = make(map[string]string, len(locales))
			for _, tag := range locales {
				r.NoteTranslations[tag] = strings.Join(p[tag], "; ")
			}
		}
	}
	return nil
}
