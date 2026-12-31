-- +goose Up
-- Shared PostgreSQL extension; Down never removes shared infrastructure.
CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE SCHEMA catalog;

CREATE TABLE catalog.industries (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )')
);
CREATE UNIQUE INDEX industries_name ON catalog.industries (lower(name));

CREATE TABLE catalog.companies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE CHECK (length(slug) <= 96 AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )'),
    domain text NOT NULL CHECK (length(domain) <= 253 AND domain ~ '^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z]([a-z0-9-]{0,61}[a-z0-9])?$'),
    industry_id uuid NOT NULL REFERENCES catalog.industries,
    display_order integer CHECK (display_order >= 0)
);
CREATE UNIQUE INDEX companies_identity ON catalog.companies (domain, lower(name));
CREATE INDEX companies_industry ON catalog.companies (industry_id);

-- Product and component keys are local to the company, not global IDs.
CREATE TABLE catalog.products (
    company_id uuid NOT NULL REFERENCES catalog.companies,
    product_key text NOT NULL CHECK (length(product_key) <= 96 AND product_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )'),
    PRIMARY KEY (company_id, product_key)
);
CREATE TABLE catalog.components (
    company_id uuid NOT NULL REFERENCES catalog.companies,
    component_key text NOT NULL CHECK (length(component_key) <= 96 AND component_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )'),
    PRIMARY KEY (company_id, component_key)
);
CREATE TABLE catalog.product_components (
    company_id uuid NOT NULL,
    product_key text NOT NULL,
    component_key text NOT NULL,
    PRIMARY KEY (company_id, product_key, component_key),
    FOREIGN KEY (company_id, product_key) REFERENCES catalog.products,
    FOREIGN KEY (company_id, component_key) REFERENCES catalog.components
);
CREATE INDEX product_components_component ON catalog.product_components (company_id, component_key);

CREATE TABLE catalog.technologies (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL UNIQUE CHECK (length(slug) <= 96 AND slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    primary_name_id uuid NOT NULL DEFAULT gen_random_uuid()
);
CREATE TABLE catalog.technology_names (
    technology_id uuid NOT NULL REFERENCES catalog.technologies ON DELETE CASCADE,
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )'),
    PRIMARY KEY (technology_id, id)
);
CREATE UNIQUE INDEX technology_names_lookup ON catalog.technology_names (lower(name));
ALTER TABLE catalog.technologies ADD CONSTRAINT technology_primary_name
    FOREIGN KEY (id, primary_name_id) REFERENCES catalog.technology_names (technology_id, id)
    DEFERRABLE INITIALLY DEFERRED;

-- A ranking preference is not evidence. It only applies to documented technologies.
CREATE TABLE catalog.company_highlights (
    company_id uuid NOT NULL REFERENCES catalog.companies,
    technology_id uuid NOT NULL REFERENCES catalog.technologies,
    position integer NOT NULL CHECK (position > 0),
    PRIMARY KEY (company_id, technology_id),
    UNIQUE (company_id, position) DEFERRABLE INITIALLY IMMEDIATE
);
CREATE INDEX highlights_technology ON catalog.company_highlights (technology_id);

CREATE TABLE catalog.categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )')
);
CREATE UNIQUE INDEX categories_name ON catalog.categories (lower(name));
CREATE TABLE catalog.platforms (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (octet_length(name) BETWEEN 1 AND 512 AND name !~ '(^[[:space:]]|[[:space:]]$|[[:cntrl:]]|  )')
);
CREATE UNIQUE INDEX platforms_name ON catalog.platforms (lower(name));

CREATE TABLE catalog.sources (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_url text NOT NULL UNIQUE CHECK (octet_length(canonical_url) <= 2048 AND canonical_url ~ '^https://[a-z0-9.-]+/[^#[:space:]]*$'),
    title text NOT NULL CHECK (title ~ '[^[:space:]]'),
    note text NOT NULL CHECK (note ~ '[^[:space:]]'),
    published_on date,
    last_checked_at timestamptz
);

CREATE TABLE catalog.technology_usages (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES catalog.companies,
    product_key text,
    component_key text,
    technology_id uuid NOT NULL REFERENCES catalog.technologies,
    purpose_key text NOT NULL CHECK (length(purpose_key) <= 96 AND purpose_key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    purpose text CHECK (purpose ~ '[^[:space:]]'),
    rationale text CHECK (rationale ~ '[^[:space:]]'),
    version text CHECK (version ~ '[^[:space:]]'),
    usage_status text NOT NULL DEFAULT 'unknown' CHECK (usage_status IN ('unknown','active','historical')),
    started_on date,
    ended_on date,
    last_verified_at timestamptz,
    publication_status text NOT NULL DEFAULT 'draft'
        CHECK (publication_status IN ('draft','in_review','published','archived')),
    primary_source_id uuid,
    primary_category_id uuid,
    FOREIGN KEY (company_id, product_key) REFERENCES catalog.products,
    FOREIGN KEY (company_id, component_key) REFERENCES catalog.components,
    FOREIGN KEY (company_id, product_key, component_key) REFERENCES catalog.product_components,
    CONSTRAINT usage_dates CHECK (
        isfinite(started_on) IS NOT FALSE AND isfinite(ended_on) IS NOT FALSE AND
        (ended_on IS NULL OR (usage_status = 'historical' AND (started_on IS NULL OR ended_on >= started_on)))
    ),
    CONSTRAINT published_requires_evidence CHECK (publication_status <> 'published' OR primary_source_id IS NOT NULL),
    CONSTRAINT published_requires_category CHECK (publication_status <> 'published' OR primary_category_id IS NOT NULL),
    -- Endpoints are inclusive. An unknown boundary is not evidence of an unbounded period.
    CONSTRAINT usage_no_overlap EXCLUDE USING gist (
        company_id WITH =, (coalesce(product_key, '')) WITH =, (coalesce(component_key, '')) WITH =,
        technology_id WITH =, purpose_key WITH =,
        (daterange(coalesce(started_on, ended_on),
                   CASE WHEN usage_status = 'active' THEN NULL ELSE coalesce(ended_on, started_on) END, '[]')) WITH &&
    ) WHERE (started_on IS NOT NULL OR ended_on IS NOT NULL)
);
CREATE UNIQUE INDEX usage_one_open ON catalog.technology_usages
    (company_id, product_key, component_key, technology_id, purpose_key) NULLS NOT DISTINCT
    WHERE usage_status <> 'historical';
CREATE UNIQUE INDEX usage_undated_history ON catalog.technology_usages
    (company_id, product_key, component_key, technology_id, purpose_key) NULLS NOT DISTINCT
    WHERE usage_status = 'historical' AND started_on IS NULL AND ended_on IS NULL;
CREATE INDEX usages_by_scope ON catalog.technology_usages (company_id, product_key, component_key);
CREATE INDEX usages_component ON catalog.technology_usages (company_id, component_key) WHERE component_key IS NOT NULL;
CREATE INDEX usages_by_technology ON catalog.technology_usages (technology_id, company_id);

CREATE TABLE catalog.usage_sources (
    usage_id uuid NOT NULL REFERENCES catalog.technology_usages ON DELETE CASCADE,
    source_id uuid NOT NULL REFERENCES catalog.sources,
    evidence text CHECK (evidence ~ '[^[:space:]]'),
    locator text CHECK (locator ~ '[^[:space:]]'),
    PRIMARY KEY (usage_id, source_id)
);
CREATE INDEX usage_sources_source ON catalog.usage_sources (source_id, usage_id);
ALTER TABLE catalog.technology_usages ADD CONSTRAINT usage_primary_source
    FOREIGN KEY (id, primary_source_id) REFERENCES catalog.usage_sources (usage_id, source_id)
    DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE catalog.usage_categories (
    usage_id uuid NOT NULL REFERENCES catalog.technology_usages ON DELETE CASCADE,
    category_id uuid NOT NULL REFERENCES catalog.categories,
    PRIMARY KEY (usage_id, category_id)
);
CREATE INDEX usage_categories_category ON catalog.usage_categories (category_id, usage_id);
ALTER TABLE catalog.technology_usages ADD CONSTRAINT usage_primary_category
    FOREIGN KEY (id, primary_category_id) REFERENCES catalog.usage_categories (usage_id, category_id)
    DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE catalog.usage_platforms (
    usage_id uuid NOT NULL REFERENCES catalog.technology_usages ON DELETE CASCADE,
    platform_id uuid NOT NULL REFERENCES catalog.platforms,
    PRIMARY KEY (usage_id, platform_id)
);
CREATE INDEX usage_platforms_platform ON catalog.usage_platforms (platform_id, usage_id);

COMMENT ON TABLE catalog.product_components IS 'Topology, not evidence that a product uses every technology of a shared component.';
COMMENT ON COLUMN catalog.technologies.primary_name_id IS 'One name owned by this technology. All other names are search aliases.';
COMMENT ON COLUMN catalog.technology_usages.product_key IS 'NULL when use by a particular product is not documented.';
COMMENT ON COLUMN catalog.technology_usages.component_key IS 'Optional component within the same company; both keys require an explicit product-component edge.';
COMMENT ON COLUMN catalog.technology_usages.purpose_key IS 'Stable use case within a scope, independent of article, category, wording or version.';
COMMENT ON COLUMN catalog.technology_usages.primary_source_id IS 'Designated evidence link. Reassign or clear when unpublishing before removing the link.';
COMMENT ON COLUMN catalog.technology_usages.primary_category_id IS 'One of the assigned categories, required for a published usage to appear in the profile.';
COMMENT ON COLUMN catalog.technology_usages.usage_status IS 'Latest documented state, not inferred from source dates. Historical use may have incomplete dates.';
COMMENT ON COLUMN catalog.technology_usages.purpose IS 'Prose specific to this episode, not the definition of a global use case.';
COMMENT ON COLUMN catalog.sources.note IS 'Public summary of the document, not a claim about an individual usage.';
COMMENT ON COLUMN catalog.usage_sources.evidence IS 'What this source establishes for this particular usage.';
COMMENT ON COLUMN catalog.usage_sources.locator IS 'Section, URL fragment or file location within the document.';

CREATE VIEW catalog.published_usages AS
SELECT u.id AS usage_id, u.company_id, u.product_key, u.component_key,
       u.technology_id, n.name AS technology, u.usage_status
FROM catalog.technology_usages u
JOIN catalog.technologies t ON t.id = u.technology_id
JOIN catalog.technology_names n ON (n.technology_id, n.id) = (t.id, t.primary_name_id)
WHERE u.publication_status = 'published';

CREATE VIEW catalog.company_stack AS
SELECT DISTINCT u.company_id, u.technology_id, u.technology, h.position AS highlight_position
FROM catalog.published_usages u
LEFT JOIN catalog.company_highlights h ON h.company_id = u.company_id AND h.technology_id = u.technology_id;
CREATE VIEW catalog.product_stack AS
SELECT DISTINCT company_id, product_key, technology_id, technology
FROM catalog.published_usages WHERE product_key IS NOT NULL;

CREATE VIEW catalog.published_companies AS
SELECT c.id, c.slug, c.name, c.domain, i.name AS industry, c.display_order
FROM catalog.companies c JOIN catalog.industries i ON i.id = c.industry_id
WHERE EXISTS (SELECT 1 FROM catalog.published_usages u WHERE u.company_id = c.id);

CREATE VIEW catalog.company_groups AS
SELECT DISTINCT u.company_id, c.name AS category, u.technology
FROM catalog.published_usages u
JOIN catalog.usage_categories uc ON uc.usage_id = u.usage_id
JOIN catalog.categories c ON c.id = uc.category_id;

CREATE VIEW catalog.company_sources AS
SELECT DISTINCT u.company_id, s.id AS source_id, s.canonical_url AS url, s.title, s.note, u.technology
FROM catalog.published_usages u
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
JOIN catalog.sources s ON s.id = us.source_id;

-- +goose Down
DROP VIEW catalog.company_sources, catalog.company_groups, catalog.published_companies;
DROP VIEW catalog.product_stack, catalog.company_stack;
DROP VIEW catalog.published_usages;
ALTER TABLE catalog.technology_usages DROP CONSTRAINT usage_primary_source, DROP CONSTRAINT usage_primary_category;
DROP TABLE catalog.usage_platforms, catalog.usage_categories, catalog.usage_sources;
DROP TABLE catalog.technology_usages;
DROP TABLE catalog.sources, catalog.platforms, catalog.categories, catalog.company_highlights;
ALTER TABLE catalog.technologies DROP CONSTRAINT technology_primary_name;
DROP TABLE catalog.technology_names, catalog.technologies;
DROP TABLE catalog.product_components;
DROP TABLE catalog.components, catalog.products;
DROP TABLE catalog.companies, catalog.industries;
DROP SCHEMA catalog;
