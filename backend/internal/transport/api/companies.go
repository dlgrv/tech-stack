package api

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"

	"github.com/dlgrv/tech-stack/backend/internal/catalog"
	"github.com/dlgrv/tech-stack/backend/internal/database/db"
	"github.com/dlgrv/tech-stack/backend/internal/transport/api/gen"
)

type Catalog interface {
	Ready(context.Context) error
	List(context.Context) ([]db.ListCompaniesRow, error)
	Get(context.Context, string) (catalog.Profile, error)
}

func (h handler) ListCompanies(ctx context.Context, _ gen.ListCompaniesRequestObject) (gen.ListCompaniesResponseObject, error) {
	rows, err := h.store.List(ctx)
	if err != nil {
		return nil, err
	}
	result := make(gen.ListCompanies200JSONResponse, len(rows))
	for i, c := range rows {
		result[i] = gen.CompanySummary{
			Slug: c.Slug, Name: c.Name, Domain: c.Domain, Industry: c.Industry, Tech: c.Tech,
			SourceCount: int(c.SourceCount),
		}
		if err := json.Unmarshal(c.Groups, &result[i].Groups); err != nil {
			return nil, err
		}
	}
	return result, nil
}

// The generated path binder decodes strings but does not enforce OpenAPI patterns.
var slugPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

func validSlug(slug string) bool {
	return len(slug) <= 96 && slugPattern.MatchString(slug)
}

func (h handler) GetCompany(ctx context.Context, req gen.GetCompanyRequestObject) (gen.GetCompanyResponseObject, error) {
	if !validSlug(req.Slug) {
		return gen.GetCompany400JSONResponse{Message: "Invalid company slug"}, nil
	}
	p, err := h.store.Get(ctx, req.Slug)
	if errors.Is(err, catalog.ErrNotFound) {
		return gen.GetCompany404JSONResponse{Message: "Company not found"}, nil
	}
	if err != nil {
		return nil, err
	}
	c := p.Company
	result := gen.GetCompany200JSONResponse{
		Slug: c.Slug, Name: c.Name, Domain: c.Domain, Industry: c.Industry, Tech: c.Tech,
		Groups: make(map[string][]string, len(p.Groups)), SourceCount: len(p.Sources),
		Sources: make([]gen.Source, len(p.Sources)),
	}
	for _, g := range p.Groups {
		result.Groups[g.Category] = g.Tech
	}
	for i, s := range p.Sources {
		note, alternatives, err := localizedText(s.Note, s.NoteTranslations)
		if err != nil {
			return nil, err
		}
		translations := map[string]gen.SourceTranslation{}
		for lang, value := range alternatives {
			translations[lang] = gen.SourceTranslation{Note: &value}
		}
		result.Sources[i] = gen.Source{Title: s.Title, Url: s.Url, Note: note, Translations: optionalTranslations(translations), Tech: s.Tech}
	}
	if len(p.Applications) > 0 {
		applications := make([]gen.Application, len(p.Applications))
		for i, a := range p.Applications {
			component, names, err := localizedText(a.Component, a.ComponentTranslations)
			if err != nil {
				return nil, err
			}
			purpose, descriptions, err := localizedText(a.Purpose, a.PurposeTranslations)
			if err != nil {
				return nil, err
			}
			translations := map[string]gen.ApplicationTranslation{}
			for lang, name := range names {
				translations[lang] = gen.ApplicationTranslation{Component: &name}
			}
			for lang, description := range descriptions {
				entry := translations[lang]
				entry.Purpose = &description
				translations[lang] = entry
			}
			applications[i] = gen.Application{
				Product: optionalString(a.Product), Component: optionalString(component), Platform: optionalString(a.Platform),
				Purpose: purpose, Translations: optionalTranslations(translations), Historical: a.Historical, Url: a.Url, Tech: a.Tech, Evidence: a.Evidence,
				Date: optionalString(a.PublicationDate),
			}
		}
		result.Applications = &applications
	}
	return result, nil
}

func optionalString(name string) *string {
	if name == "" {
		return nil
	}
	return &name
}

// The original belongs to the research record and need not be English. Only
// untranslated legacy records lack an English base. Don't repeat shared names.
func localizedText(original string, raw []byte) (string, map[string]string, error) {
	if len(raw) == 0 {
		return original, nil, nil
	}
	var texts map[string]string
	if err := json.Unmarshal(raw, &texts); err != nil {
		return "", nil, err
	}
	base := texts["en"]
	if base == "" {
		base = original
	}
	for lang, value := range texts {
		if value == base || value == "" {
			delete(texts, lang)
		}
	}
	return base, texts, nil
}

func optionalTranslations[T any](texts map[string]T) *map[string]T {
	if len(texts) == 0 {
		return nil
	}
	return &texts
}
