-- +goose Up
-- Preserve year-only dates without inventing a month and day.
ALTER TABLE catalog.sources ADD COLUMN published_year smallint
    CHECK (published_year IS NULL OR (published_year BETWEEN 1000 AND 9999 AND published_on IS NULL));

-- Gather platforms per usage before grouping technology mentions. A shared
-- source is not evidence for any other usage, even within the same company.
CREATE VIEW catalog.company_applications WITH (security_barrier = true) AS
SELECT u.company_id, p.name AS product, c.name AS component, platforms.platform,
       detail.purpose, (u.usage_status = 'historical')::boolean AS historical,
       s.canonical_url AS url, us.evidence,
       coalesce(to_char(s.published_on, 'YYYY-MM-DD'), s.published_year::text) AS publication_date,
       u.technology,
       min(us.display_order)::integer AS display_order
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
DROP VIEW catalog.company_applications;
ALTER TABLE catalog.sources DROP COLUMN published_year;
