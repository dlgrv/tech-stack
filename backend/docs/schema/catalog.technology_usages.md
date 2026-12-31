# catalog.technology_usages

## Columns

| Name | Type | Default | Nullable | Children | Parents | Comment |
| ---- | ---- | ------- | -------- | -------- | ------- | ------- |
| company_id | uuid |  | false |  | [catalog.companies](catalog.companies.md) [catalog.products](catalog.products.md) [catalog.components](catalog.components.md) [catalog.product_components](catalog.product_components.md) |  |
| component_key | text |  | true |  | [catalog.components](catalog.components.md) [catalog.product_components](catalog.product_components.md) | Optional component within the same company; both keys require an explicit product-component edge. |
| ended_on | date |  | true |  |  |  |
| id | uuid | gen_random_uuid() | false | [catalog.usage_categories](catalog.usage_categories.md) [catalog.usage_platforms](catalog.usage_platforms.md) [catalog.usage_sources](catalog.usage_sources.md) | [catalog.usage_sources](catalog.usage_sources.md) [catalog.usage_categories](catalog.usage_categories.md) |  |
| last_verified_at | timestamp with time zone |  | true |  |  |  |
| primary_category_id | uuid |  | true |  | [catalog.usage_categories](catalog.usage_categories.md) | One of the assigned categories, required for a published usage to appear in the profile. |
| primary_source_id | uuid |  | true |  | [catalog.usage_sources](catalog.usage_sources.md) | Designated evidence link. Reassign or clear when unpublishing before removing the link. |
| product_key | text |  | true |  | [catalog.products](catalog.products.md) [catalog.product_components](catalog.product_components.md) | NULL when use by a particular product is not documented. |
| publication_status | text | 'draft'::text | false |  |  |  |
| purpose | text |  | true |  |  | Prose specific to this episode, not the definition of a global use case. |
| purpose_key | text |  | false |  |  | Stable use case within a scope, independent of article, category, wording or version. |
| purpose_translations | jsonb | '{}'::jsonb | false |  |  |  |
| rationale | text |  | true |  |  |  |
| started_on | date |  | true |  |  |  |
| technology_id | uuid |  | false |  | [catalog.technologies](catalog.technologies.md) |  |
| usage_status | text | 'unknown'::text | false |  |  | Latest documented state, not inferred from source dates. Historical use may have incomplete dates. |
| version | text |  | true |  |  |  |

## Constraints

| Name | Type | Definition |
| ---- | ---- | ---------- |
| current_only | CHECK | CHECK ((usage_status <> 'historical'::text)) |
| published_requires_category | CHECK | CHECK (((publication_status <> 'published'::text) OR (primary_category_id IS NOT NULL))) |
| published_requires_evidence | CHECK | CHECK (((publication_status <> 'published'::text) OR (primary_source_id IS NOT NULL))) |
| technology_usages_check | CHECK | CHECK ((catalog.valid_translations(purpose_translations) AND ((purpose IS NOT NULL) OR (purpose_translations = '{}'::jsonb)))) |
| technology_usages_company_id_component_key_fkey | FOREIGN KEY | FOREIGN KEY (company_id, component_key) REFERENCES catalog.components(company_id, component_key) |
| technology_usages_company_id_fkey | FOREIGN KEY | FOREIGN KEY (company_id) REFERENCES catalog.companies(id) |
| technology_usages_company_id_product_key_component_key_fkey | FOREIGN KEY | FOREIGN KEY (company_id, product_key, component_key) REFERENCES catalog.product_components(company_id, product_key, component_key) |
| technology_usages_company_id_product_key_fkey | FOREIGN KEY | FOREIGN KEY (company_id, product_key) REFERENCES catalog.products(company_id, product_key) |
| technology_usages_pkey | PRIMARY KEY | PRIMARY KEY (id) |
| technology_usages_publication_status_check | CHECK | CHECK ((publication_status = ANY (ARRAY['draft'::text, 'in_review'::text, 'published'::text, 'archived'::text]))) |
| technology_usages_purpose_check | CHECK | CHECK ((purpose ~ '[^[:space:]]'::text)) |
| technology_usages_purpose_key_check | CHECK | CHECK (((length(purpose_key) <= 96) AND (purpose_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'::text))) |
| technology_usages_rationale_check | CHECK | CHECK ((rationale ~ '[^[:space:]]'::text)) |
| technology_usages_technology_id_fkey | FOREIGN KEY | FOREIGN KEY (technology_id) REFERENCES catalog.technologies(id) |
| technology_usages_usage_status_check | CHECK | CHECK ((usage_status = ANY (ARRAY['unknown'::text, 'active'::text, 'historical'::text]))) |
| technology_usages_version_check | CHECK | CHECK ((version ~ '[^[:space:]]'::text)) |
| usage_dates | CHECK | CHECK (((isfinite(started_on) IS NOT FALSE) AND (isfinite(ended_on) IS NOT FALSE) AND ((ended_on IS NULL) OR ((usage_status = 'historical'::text) AND ((started_on IS NULL) OR (ended_on >= started_on)))))) |
| usage_no_overlap | x | EXCLUDE USING gist (company_id WITH =, COALESCE(product_key, ''::text) WITH =, COALESCE(component_key, ''::text) WITH =, technology_id WITH =, purpose_key WITH =, daterange(COALESCE(started_on, ended_on),<br />CASE<br />    WHEN (usage_status = 'active'::text) THEN NULL::date<br />    ELSE COALESCE(ended_on, started_on)<br />END, '[]'::text) WITH &&) WHERE (((started_on IS NOT NULL) OR (ended_on IS NOT NULL))) |
| usage_primary_category | FOREIGN KEY | FOREIGN KEY (id, primary_category_id) REFERENCES catalog.usage_categories(usage_id, category_id) DEFERRABLE INITIALLY DEFERRED |
| usage_primary_source | FOREIGN KEY | FOREIGN KEY (id, primary_source_id) REFERENCES catalog.usage_sources(usage_id, source_id) DEFERRABLE INITIALLY DEFERRED |

## Indexes

| Name | Definition |
| ---- | ---------- |
| technology_usages_pkey | CREATE UNIQUE INDEX technology_usages_pkey ON catalog.technology_usages USING btree (id) |
| usage_no_overlap | CREATE INDEX usage_no_overlap ON catalog.technology_usages USING gist (company_id, COALESCE(product_key, ''::text), COALESCE(component_key, ''::text), technology_id, purpose_key, daterange(COALESCE(started_on, ended_on),<br />CASE<br />    WHEN (usage_status = 'active'::text) THEN NULL::date<br />    ELSE COALESCE(ended_on, started_on)<br />END, '[]'::text)) WHERE ((started_on IS NOT NULL) OR (ended_on IS NOT NULL)) |
| usage_one_open | CREATE UNIQUE INDEX usage_one_open ON catalog.technology_usages USING btree (company_id, product_key, component_key, technology_id, purpose_key) NULLS NOT DISTINCT WHERE (usage_status <> 'historical'::text) |
| usage_undated_history | CREATE UNIQUE INDEX usage_undated_history ON catalog.technology_usages USING btree (company_id, product_key, component_key, technology_id, purpose_key) NULLS NOT DISTINCT WHERE ((usage_status = 'historical'::text) AND (started_on IS NULL) AND (ended_on IS NULL)) |
| usages_by_scope | CREATE INDEX usages_by_scope ON catalog.technology_usages USING btree (company_id, product_key, component_key) |
| usages_by_technology | CREATE INDEX usages_by_technology ON catalog.technology_usages USING btree (technology_id, company_id) |
| usages_component | CREATE INDEX usages_component ON catalog.technology_usages USING btree (company_id, component_key) WHERE (component_key IS NOT NULL) |

## Relations

```mermaid
erDiagram

"catalog.technology_usages" }o--|| "catalog.companies" : "FOREIGN KEY (company_id) REFERENCES catalog.companies(id)"
"catalog.technology_usages" }o--|| "catalog.products" : "FOREIGN KEY (company_id, product_key) REFERENCES catalog.products(company_id, product_key)"
"catalog.technology_usages" }o--|| "catalog.components" : "FOREIGN KEY (company_id, component_key) REFERENCES catalog.components(company_id, component_key)"
"catalog.technology_usages" }o--|| "catalog.product_components" : "FOREIGN KEY (company_id, product_key, component_key) REFERENCES catalog.product_components(company_id, product_key, component_key)"
"catalog.technology_usages" }o--|| "catalog.usage_sources" : "FOREIGN KEY (id, primary_source_id) REFERENCES catalog.usage_sources(usage_id, source_id) DEFERRABLE INITIALLY DEFERRED"
"catalog.technology_usages" }o--|| "catalog.usage_categories" : "FOREIGN KEY (id, primary_category_id) REFERENCES catalog.usage_categories(usage_id, category_id) DEFERRABLE INITIALLY DEFERRED"
"catalog.usage_categories" }o--|| "catalog.technology_usages" : "FOREIGN KEY (usage_id) REFERENCES catalog.technology_usages(id) ON DELETE CASCADE"
"catalog.usage_platforms" }o--|| "catalog.technology_usages" : "FOREIGN KEY (usage_id) REFERENCES catalog.technology_usages(id) ON DELETE CASCADE"
"catalog.usage_sources" }o--|| "catalog.technology_usages" : "FOREIGN KEY (usage_id) REFERENCES catalog.technology_usages(id) ON DELETE CASCADE"
"catalog.technology_usages" }o--|| "catalog.technologies" : "FOREIGN KEY (technology_id) REFERENCES catalog.technologies(id)"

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
"catalog.companies" {
  integer display_order
  text domain
  uuid id
  uuid industry_id FK
  text name
  text slug
}
"catalog.products" {
  uuid company_id FK
  text name
  text product_key
}
"catalog.components" {
  uuid company_id FK
  text component_key
  jsonb component_translations
  text name
}
"catalog.product_components" {
  uuid company_id FK
  text component_key FK
  text product_key FK
}
"catalog.usage_sources" {
  integer display_order
  text evidence
  text locator
  uuid source_id FK
  uuid usage_id FK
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
"catalog.technologies" {
  text entry_kind
  uuid id FK
  uuid primary_name_id FK
  text slug
}
```

---

> Generated by [tbls](https://github.com/k1LoW/tbls)
