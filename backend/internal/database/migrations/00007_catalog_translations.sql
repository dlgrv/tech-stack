-- +goose Up
-- An empty map leaves legacy rows readable using their original text. The
-- importer replaces the whole map, never the identity or the original task.
CREATE FUNCTION catalog.valid_translations(translations jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
    SELECT CASE WHEN jsonb_typeof(translations) <> 'object' THEN false ELSE NOT EXISTS (
        SELECT FROM jsonb_each(translations)
        WHERE key COLLATE "C" !~ '^[a-z]{2,3}(-[A-Z][a-z]{3})?(-[A-Z]{2}|-[0-9]{3})?$'
           OR jsonb_typeof(value) <> 'string' OR (value #>> '{}') !~ '[^[:space:]]'
    ) END
$$;

ALTER TABLE catalog.technology_usages ADD COLUMN purpose_translations jsonb NOT NULL DEFAULT '{}'
    CHECK (catalog.valid_translations(purpose_translations) AND (purpose IS NOT NULL OR purpose_translations = '{}'));
ALTER TABLE catalog.components ADD COLUMN component_translations jsonb NOT NULL DEFAULT '{}'
    CHECK (catalog.valid_translations(component_translations));
ALTER TABLE catalog.sources ADD COLUMN note_translations jsonb NOT NULL DEFAULT '{}'
    CHECK (catalog.valid_translations(note_translations));

-- Append to both views in place, preserving existing reader grants.
CREATE OR REPLACE VIEW catalog.company_sources AS
SELECT u.company_id, s.id AS source_id, s.canonical_url AS url, s.title, s.note, u.technology,
       min(us.display_order)::integer AS display_order, s.note_translations
FROM catalog.published_usages u
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
JOIN catalog.sources s ON s.id = us.source_id
GROUP BY u.company_id, s.id, u.technology;

-- Translations are display data, not grouping keys. For duplicate mentions
-- prefer the first localized one without changing the original mention rank.
CREATE OR REPLACE VIEW catalog.company_applications WITH (security_barrier = true) AS
SELECT u.company_id, p.name AS product, c.name AS component, platforms.platform,
       detail.purpose, (u.usage_status = 'historical')::boolean AS historical,
       s.canonical_url AS url, us.evidence,
       coalesce(to_char(s.published_on, 'YYYY-MM-DD'), s.published_year::text) AS publication_date,
       u.technology, min(us.display_order)::integer AS display_order,
       (array_agg(detail.purpose_translations ORDER BY detail.purpose_translations = '{}', us.display_order, u.usage_id))[1]::jsonb AS purpose_translations,
       coalesce((array_agg(c.component_translations ORDER BY c.component_translations = '{}', us.display_order, u.usage_id))[1], '{}')::jsonb AS component_translations
FROM catalog.published_usages u
JOIN catalog.technology_usages detail ON detail.id = u.usage_id
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
JOIN catalog.sources s ON s.id = us.source_id
LEFT JOIN catalog.products p ON p.company_id = u.company_id AND p.product_key = u.product_key
LEFT JOIN catalog.components c ON c.company_id = u.company_id AND c.component_key = u.component_key
LEFT JOIN (
    SELECT up.usage_id, string_agg(pl.name, ', ' ORDER BY pl.name) AS platform
    FROM catalog.usage_platforms up
    JOIN catalog.platforms pl ON pl.id = up.platform_id
    GROUP BY up.usage_id
) platforms ON platforms.usage_id = u.usage_id
WHERE detail.purpose IS NOT NULL AND us.evidence IS NOT NULL
GROUP BY u.company_id, p.name, c.name, platforms.platform, detail.purpose,
         (u.usage_status = 'historical'), s.canonical_url, us.evidence, s.published_on, s.published_year, u.technology;

-- +goose Down
-- PostgreSQL cannot remove a view column in place. Restore the prior views
-- and only those reader grants that were provisioned before the rollback.
-- +goose StatementBegin
DO $$
DECLARE
    reader_views text;
BEGIN
    SELECT string_agg(format('catalog.%I', table_name), ', ') INTO reader_views
    FROM information_schema.table_privileges
    WHERE table_schema = 'catalog' AND table_name IN ('company_sources','company_applications')
      AND privilege_type = 'SELECT' AND grantee = 'techstack_reader';

    DROP VIEW catalog.company_sources, catalog.company_applications;
    CREATE VIEW catalog.company_sources AS
    SELECT u.company_id, s.id AS source_id, s.canonical_url AS url, s.title, s.note, u.technology,
           min(us.display_order)::integer AS display_order
    FROM catalog.published_usages u
    JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
    JOIN catalog.sources s ON s.id = us.source_id
    GROUP BY u.company_id, s.id, u.technology;

    CREATE VIEW catalog.company_applications WITH (security_barrier = true) AS
    SELECT u.company_id, p.name AS product, c.name AS component, platforms.platform,
           detail.purpose, (u.usage_status = 'historical')::boolean AS historical,
           s.canonical_url AS url, us.evidence,
           coalesce(to_char(s.published_on, 'YYYY-MM-DD'), s.published_year::text) AS publication_date,
           u.technology, min(us.display_order)::integer AS display_order
    FROM catalog.published_usages u
    JOIN catalog.technology_usages detail ON detail.id = u.usage_id
    JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
    JOIN catalog.sources s ON s.id = us.source_id
    LEFT JOIN catalog.products p ON p.company_id = u.company_id AND p.product_key = u.product_key
    LEFT JOIN catalog.components c ON c.company_id = u.company_id AND c.component_key = u.component_key
    LEFT JOIN (
        SELECT up.usage_id, string_agg(pl.name, ', ' ORDER BY pl.name) AS platform
        FROM catalog.usage_platforms up
        JOIN catalog.platforms pl ON pl.id = up.platform_id
        GROUP BY up.usage_id
    ) platforms ON platforms.usage_id = u.usage_id
    WHERE detail.purpose IS NOT NULL AND us.evidence IS NOT NULL
    GROUP BY u.company_id, p.name, c.name, platforms.platform, detail.purpose,
             (u.usage_status = 'historical'), s.canonical_url, us.evidence, s.published_on, s.published_year, u.technology;

    IF reader_views IS NOT NULL THEN
        EXECUTE 'GRANT SELECT ON ' || reader_views || ' TO techstack_reader';
    END IF;
END $$;
-- +goose StatementEnd

ALTER TABLE catalog.sources DROP COLUMN note_translations;
ALTER TABLE catalog.components DROP COLUMN component_translations;
ALTER TABLE catalog.technology_usages DROP COLUMN purpose_translations;
DROP FUNCTION catalog.valid_translations(jsonb);
