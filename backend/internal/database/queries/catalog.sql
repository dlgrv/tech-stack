-- name: CheckCatalog :exec
-- Resolve the columns and grants used by the API without scanning the catalog.
SELECT 1 FROM (SELECT id, slug, name, domain, industry, display_order FROM catalog.published_companies) c
UNION ALL SELECT 1 FROM (SELECT company_id, technology, highlight_position, display_order FROM catalog.company_stack) s
UNION ALL SELECT 1 FROM (SELECT company_id, category, technology, display_order FROM catalog.company_groups) g
UNION ALL SELECT 1 FROM (SELECT company_id, source_id, title, url, note, technology, display_order, note_translations
                         FROM catalog.company_sources) src
UNION ALL SELECT 1 FROM (SELECT company_id, product, component, platform, purpose, historical, url, evidence,
                                publication_date, technology, display_order, purpose_translations, component_translations
                         FROM catalog.company_applications) a
LIMIT 0;

-- name: IsCatalogReader :one
-- A read-only session default is not a substitute for database permissions.
SELECT (current_user = session_user
    AND NOT has_schema_privilege(current_user, 'catalog', 'CREATE')
    AND NOT EXISTS (SELECT FROM pg_catalog.pg_auth_members m WHERE m.member = current_user::regrole)
    AND NOT EXISTS (
        SELECT FROM pg_catalog.pg_roles r WHERE r.rolname = current_user
          AND (r.rolsuper OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication OR r.rolbypassrls)
    )
    AND NOT EXISTS (
        SELECT FROM pg_catalog.pg_class c WHERE c.relnamespace = 'catalog'::regnamespace
          AND c.relkind IN ('r','p','v','m','f')
          AND (has_table_privilege(current_user, c.oid, 'DELETE,TRUNCATE,TRIGGER,MAINTAIN')
               OR has_any_column_privilege(current_user, c.oid, 'INSERT,UPDATE,REFERENCES')
               OR (c.relname NOT IN ('published_companies','company_stack','company_sources','company_groups','company_applications')
                   AND has_any_column_privilege(current_user, c.oid, 'SELECT')))
    ))::boolean AS allowed;

-- name: ListCompanies :many
WITH stacks AS (
    SELECT company_id,
           array_agg(technology ORDER BY highlight_position NULLS LAST, display_order NULLS LAST, technology)::text[] AS tech
    FROM catalog.company_stack
    GROUP BY company_id
), categories AS (
    SELECT company_id, category, array_agg(technology ORDER BY display_order NULLS LAST, technology)::text[] AS tech
    FROM catalog.company_groups
    GROUP BY company_id, category
), grouped AS (
    SELECT company_id, jsonb_object_agg(category, tech)::jsonb AS groups
    FROM categories
    GROUP BY company_id
), source_counts AS (
    SELECT company_id, count(DISTINCT source_id) AS source_count
    FROM catalog.company_sources
    GROUP BY company_id
)
SELECT c.slug, c.name, c.domain, c.industry, s.tech, g.groups, src.source_count
FROM catalog.published_companies c
JOIN stacks s ON s.company_id = c.id
JOIN grouped g ON g.company_id = c.id
JOIN source_counts src ON src.company_id = c.id
ORDER BY c.display_order NULLS LAST, c.slug;

-- name: GetCompany :one
SELECT c.id, c.slug, c.name, c.domain, c.industry,
       array_agg(s.technology ORDER BY s.highlight_position NULLS LAST, s.display_order NULLS LAST, s.technology)::text[] AS tech
FROM catalog.published_companies c
JOIN catalog.company_stack s ON s.company_id = c.id
WHERE c.slug = $1
GROUP BY c.id, c.slug, c.name, c.domain, c.industry;

-- name: ListCompanyGroups :many
SELECT category, array_agg(technology ORDER BY display_order NULLS LAST, technology)::text[] AS tech
FROM catalog.company_groups WHERE company_id = $1
GROUP BY category ORDER BY category;

-- name: ListCompanySources :many
SELECT title, url, note, array_agg(technology ORDER BY display_order NULLS LAST, technology)::text[] AS tech,
       note_translations
FROM catalog.company_sources WHERE company_id = $1
GROUP BY source_id, title, url, note, note_translations
ORDER BY min(display_order) NULLS LAST, title, url;

-- name: ListCompanyApplications :many
SELECT coalesce(product, '')::text AS product, coalesce(component, '')::text AS component,
       coalesce(platform, '')::text AS platform, purpose::text, historical, url, evidence::text,
       coalesce(publication_date, '')::text AS publication_date,
       array_agg(technology ORDER BY display_order NULLS LAST, technology)::text[] AS tech,
       (array_agg(purpose_translations ORDER BY purpose_translations = '{}', display_order, technology))[1]::jsonb AS purpose_translations,
       (array_agg(component_translations ORDER BY component_translations = '{}', display_order, technology))[1]::jsonb AS component_translations
FROM catalog.company_applications WHERE company_id = $1
GROUP BY product, component, platform, purpose, historical, url, evidence, publication_date
ORDER BY min(display_order) NULLS LAST, url, product, component, platform, purpose, historical, evidence;
