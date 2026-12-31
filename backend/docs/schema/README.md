# techstack

## Tables

| Name | Columns | Comment | Type |
| ---- | ------- | ------- | ---- |
| [catalog.categories](catalog.categories.md) | 2 |  | BASE TABLE |
| [catalog.companies](catalog.companies.md) | 6 |  | BASE TABLE |
| [catalog.company_applications](catalog.company_applications.md) | 13 |  | VIEW |
| [catalog.company_groups](catalog.company_groups.md) | 4 |  | VIEW |
| [catalog.company_highlights](catalog.company_highlights.md) | 3 |  | BASE TABLE |
| [catalog.company_sources](catalog.company_sources.md) | 8 |  | VIEW |
| [catalog.company_stack](catalog.company_stack.md) | 5 |  | VIEW |
| [catalog.components](catalog.components.md) | 4 |  | BASE TABLE |
| [catalog.industries](catalog.industries.md) | 2 |  | BASE TABLE |
| [catalog.platforms](catalog.platforms.md) | 2 |  | BASE TABLE |
| [catalog.product_components](catalog.product_components.md) | 3 | Topology, not evidence that a product uses every technology of a shared component. | BASE TABLE |
| [catalog.product_stack](catalog.product_stack.md) | 4 |  | VIEW |
| [catalog.products](catalog.products.md) | 3 |  | BASE TABLE |
| [catalog.published_companies](catalog.published_companies.md) | 6 |  | VIEW |
| [catalog.published_usages](catalog.published_usages.md) | 7 |  | VIEW |
| [catalog.sources](catalog.sources.md) | 8 |  | BASE TABLE |
| [catalog.stack_usages](catalog.stack_usages.md) | 7 |  | VIEW |
| [catalog.technologies](catalog.technologies.md) | 4 |  | BASE TABLE |
| [catalog.technology_names](catalog.technology_names.md) | 3 |  | BASE TABLE |
| [catalog.technology_usages](catalog.technology_usages.md) | 17 |  | BASE TABLE |
| [catalog.usage_categories](catalog.usage_categories.md) | 3 |  | BASE TABLE |
| [catalog.usage_platforms](catalog.usage_platforms.md) | 2 |  | BASE TABLE |
| [catalog.usage_sources](catalog.usage_sources.md) | 5 |  | BASE TABLE |

## Stored procedures and functions

| Name | ReturnType | Arguments | Type |
| ---- | ------- | ------- | ---- |
| catalog.valid_translations | bool | translations jsonb | FUNCTION |

## Relations

```mermaid
erDiagram

"catalog.companies" }o--|| "catalog.industries" : "FOREIGN KEY (industry_id) REFERENCES catalog.industries(id)"
"catalog.company_highlights" }o--|| "catalog.companies" : "FOREIGN KEY (company_id) REFERENCES catalog.companies(id)"
"catalog.company_highlights" }o--|| "catalog.technologies" : "FOREIGN KEY (technology_id) REFERENCES catalog.technologies(id)"
"catalog.components" }o--|| "catalog.companies" : "FOREIGN KEY (company_id) REFERENCES catalog.companies(id)"
"catalog.product_components" }o--|| "catalog.products" : "FOREIGN KEY (company_id, product_key) REFERENCES catalog.products(company_id, product_key)"
"catalog.product_components" }o--|| "catalog.components" : "FOREIGN KEY (company_id, component_key) REFERENCES catalog.components(company_id, component_key)"
"catalog.products" }o--|| "catalog.companies" : "FOREIGN KEY (company_id) REFERENCES catalog.companies(id)"
"catalog.technologies" }o--|| "catalog.technology_names" : "FOREIGN KEY (id, primary_name_id) REFERENCES catalog.technology_names(technology_id, id) DEFERRABLE INITIALLY DEFERRED"
"catalog.technology_names" }o--|| "catalog.technologies" : "FOREIGN KEY (technology_id) REFERENCES catalog.technologies(id) ON DELETE CASCADE"
"catalog.technology_usages" }o--|| "catalog.companies" : "FOREIGN KEY (company_id) REFERENCES catalog.companies(id)"
"catalog.technology_usages" }o--|| "catalog.products" : "FOREIGN KEY (company_id, product_key) REFERENCES catalog.products(company_id, product_key)"
"catalog.technology_usages" }o--|| "catalog.components" : "FOREIGN KEY (company_id, component_key) REFERENCES catalog.components(company_id, component_key)"
"catalog.technology_usages" }o--|| "catalog.product_components" : "FOREIGN KEY (company_id, product_key, component_key) REFERENCES catalog.product_components(company_id, product_key, component_key)"
"catalog.technology_usages" }o--|| "catalog.technologies" : "FOREIGN KEY (technology_id) REFERENCES catalog.technologies(id)"
"catalog.technology_usages" }o--|| "catalog.usage_sources" : "FOREIGN KEY (id, primary_source_id) REFERENCES catalog.usage_sources(usage_id, source_id) DEFERRABLE INITIALLY DEFERRED"
"catalog.technology_usages" }o--|| "catalog.usage_categories" : "FOREIGN KEY (id, primary_category_id) REFERENCES catalog.usage_categories(usage_id, category_id) DEFERRABLE INITIALLY DEFERRED"
"catalog.usage_categories" }o--|| "catalog.categories" : "FOREIGN KEY (category_id) REFERENCES catalog.categories(id)"
"catalog.usage_categories" }o--|| "catalog.technology_usages" : "FOREIGN KEY (usage_id) REFERENCES catalog.technology_usages(id) ON DELETE CASCADE"
"catalog.usage_platforms" }o--|| "catalog.platforms" : "FOREIGN KEY (platform_id) REFERENCES catalog.platforms(id)"
"catalog.usage_platforms" }o--|| "catalog.technology_usages" : "FOREIGN KEY (usage_id) REFERENCES catalog.technology_usages(id) ON DELETE CASCADE"
"catalog.usage_sources" }o--|| "catalog.sources" : "FOREIGN KEY (source_id) REFERENCES catalog.sources(id)"
"catalog.usage_sources" }o--|| "catalog.technology_usages" : "FOREIGN KEY (usage_id) REFERENCES catalog.technology_usages(id) ON DELETE CASCADE"

"catalog.categories" {
  uuid id
  text name
}
"catalog.companies" {
  integer display_order
  text domain
  uuid id
  uuid industry_id FK
  text name
  text slug
}
"catalog.company_applications" {
  uuid company_id
  text component
  jsonb component_translations
  integer display_order
  text evidence
  boolean historical
  text platform
  text product
  text publication_date
  text purpose
  jsonb purpose_translations
  text technology
  text url
}
"catalog.company_groups" {
  text category
  uuid company_id
  integer display_order
  text technology
}
"catalog.company_highlights" {
  uuid company_id FK
  integer position
  uuid technology_id FK
}
"catalog.company_sources" {
  uuid company_id
  integer display_order
  text note
  jsonb note_translations
  uuid source_id
  text technology
  text title
  text url
}
"catalog.company_stack" {
  uuid company_id
  integer display_order
  integer highlight_position
  text technology
  uuid technology_id
}
"catalog.components" {
  uuid company_id FK
  text component_key
  jsonb component_translations
  text name
}
"catalog.industries" {
  uuid id
  text name
}
"catalog.platforms" {
  uuid id
  text name
}
"catalog.product_components" {
  uuid company_id FK
  text component_key FK
  text product_key FK
}
"catalog.product_stack" {
  uuid company_id
  text product_key
  text technology
  uuid technology_id
}
"catalog.products" {
  uuid company_id FK
  text name
  text product_key
}
"catalog.published_companies" {
  integer display_order
  text domain
  uuid id
  text industry
  text name
  text slug
}
"catalog.published_usages" {
  uuid company_id
  text component_key
  text product_key
  text technology
  uuid technology_id
  uuid usage_id
  text usage_status
}
"catalog.sources" {
  text canonical_url
  uuid id
  timestamp_with_time_zone last_checked_at
  text note
  jsonb note_translations
  date published_on
  smallint published_year
  text title
}
"catalog.stack_usages" {
  uuid company_id
  text component_key
  text product_key
  text technology
  uuid technology_id
  uuid usage_id
  text usage_status
}
"catalog.technologies" {
  text entry_kind
  uuid id FK
  uuid primary_name_id FK
  text slug
}
"catalog.technology_names" {
  uuid id
  text name
  uuid technology_id FK
}
"catalog.technology_usages" {
  uuid company_id FK
  text component_key FK
  date ended_on
  uuid id FK
  timestamp_with_time_zone last_verified_at
  uuid primary_category_id FK
  uuid primary_source_id FK
  text product_key FK
  text publication_status
  text purpose
  text purpose_key
  jsonb purpose_translations
  text rationale
  date started_on
  uuid technology_id FK
  text usage_status
  text version
}
"catalog.usage_categories" {
  uuid category_id FK
  integer display_order
  uuid usage_id FK
}
"catalog.usage_platforms" {
  uuid platform_id FK
  uuid usage_id FK
}
"catalog.usage_sources" {
  integer display_order
  text evidence
  text locator
  uuid source_id FK
  uuid usage_id FK
}
```

---

> Generated by [tbls](https://github.com/k1LoW/tbls)
