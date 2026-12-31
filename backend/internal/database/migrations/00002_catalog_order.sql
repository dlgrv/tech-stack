-- +goose Up
-- Existing links have no known order until the next snapshot import.
ALTER TABLE catalog.usage_sources ADD COLUMN display_order integer CHECK (display_order >= 0);
ALTER TABLE catalog.usage_categories ADD COLUMN display_order integer CHECK (display_order >= 0);
COMMENT ON COLUMN catalog.usage_sources.display_order IS 'Zero-based mention within the company, traversing sources then technologies.';
COMMENT ON COLUMN catalog.usage_categories.display_order IS 'Zero-based technology index within this company and category.';

-- Append columns in place to preserve existing reader grants. Collapse repeated
-- mentions only after filtering out unpublished usages.
CREATE OR REPLACE VIEW catalog.company_stack AS
SELECT u.company_id, u.technology_id, u.technology, h.position AS highlight_position,
       min(us.display_order)::integer AS display_order
FROM catalog.published_usages u
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
LEFT JOIN catalog.company_highlights h ON h.company_id = u.company_id AND h.technology_id = u.technology_id
GROUP BY u.company_id, u.technology_id, u.technology, h.position;

CREATE OR REPLACE VIEW catalog.company_groups AS
SELECT u.company_id, c.name AS category, u.technology, min(uc.display_order)::integer AS display_order
FROM catalog.published_usages u
JOIN catalog.usage_categories uc ON uc.usage_id = u.usage_id
JOIN catalog.categories c ON c.id = uc.category_id
GROUP BY u.company_id, c.name, u.technology;

CREATE OR REPLACE VIEW catalog.company_sources AS
SELECT u.company_id, s.id AS source_id, s.canonical_url AS url, s.title, s.note, u.technology,
       min(us.display_order)::integer AS display_order
FROM catalog.published_usages u
JOIN catalog.usage_sources us ON us.usage_id = u.usage_id
JOIN catalog.sources s ON s.id = us.source_id
GROUP BY u.company_id, s.id, u.technology;

-- +goose Down
-- PostgreSQL cannot remove a view column in place. Restore only the local
-- reader's previous SELECT grants, including when no role was provisioned.
-- +goose StatementBegin
DO $$
DECLARE
    reader_views text;
BEGIN
    SELECT string_agg(format('catalog.%I', table_name), ', ') INTO reader_views
    FROM information_schema.table_privileges
    WHERE table_schema = 'catalog' AND table_name IN ('company_sources','company_groups','company_stack')
      AND privilege_type = 'SELECT' AND grantee = 'techstack_reader';

    DROP VIEW catalog.company_sources, catalog.company_groups, catalog.company_stack;
    CREATE VIEW catalog.company_stack AS
    SELECT DISTINCT u.company_id, u.technology_id, u.technology, h.position AS highlight_position
    FROM catalog.published_usages u
    LEFT JOIN catalog.company_highlights h ON h.company_id = u.company_id AND h.technology_id = u.technology_id;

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

    IF reader_views IS NOT NULL THEN
        EXECUTE 'GRANT SELECT ON ' || reader_views || ' TO techstack_reader';
    END IF;
END $$;
-- +goose StatementEnd

ALTER TABLE catalog.usage_sources DROP COLUMN display_order;
ALTER TABLE catalog.usage_categories DROP COLUMN display_order;
