-- PostgreSQL 17. stage is a transaction-local input populated by the Go command.
-- The report counts logical records, not the physical rows of auxiliary names.
CREATE TEMP TABLE report (entity text PRIMARY KEY, created bigint, updated bigint, unchanged bigint) ON COMMIT DROP;

WITH incoming AS (SELECT DISTINCT industry AS name FROM stage), added AS (
    INSERT INTO catalog.industries(name) SELECT name FROM incoming
    ON CONFLICT (lower(name)) DO NOTHING RETURNING id
)
INSERT INTO report SELECT 'industries', count(*), 0, (SELECT count(*) FROM incoming)-count(*) FROM added;

WITH incoming AS (SELECT DISTINCT category AS name FROM stage), added AS (
    INSERT INTO catalog.categories(name) SELECT name FROM incoming
    ON CONFLICT (lower(name)) DO NOTHING RETURNING id
)
INSERT INTO report SELECT 'categories', count(*), 0, (SELECT count(*) FROM incoming)-count(*) FROM added;

WITH incoming AS (
    SELECT DISTINCT f.company, f.name, f.domain, f.position, i.id AS industry_id
    FROM stage f JOIN catalog.industries i ON lower(i.name)=lower(f.industry)
), changes AS (
    MERGE INTO catalog.companies c USING incoming f ON c.slug=f.company
    WHEN NOT MATCHED THEN INSERT (slug,name,domain,industry_id,display_order)
        VALUES (f.company,f.name,f.domain,f.industry_id,f.position)
    WHEN MATCHED AND (c.name,c.domain,c.industry_id,c.display_order)
        IS DISTINCT FROM (f.name,f.domain,f.industry_id,f.position)
        THEN UPDATE SET name=f.name,domain=f.domain,industry_id=f.industry_id,display_order=f.position
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'companies', count(*) FILTER (WHERE action='INSERT'), count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM incoming)-count(*) FROM changes;

WITH incoming AS (
    SELECT DISTINCT c.id AS company_id,f.product_key,f.product FROM stage f
    JOIN catalog.companies c ON c.slug=f.company WHERE f.product_key IS NOT NULL
), added AS (
    INSERT INTO catalog.products(company_id,product_key,name) SELECT * FROM incoming
    ON CONFLICT (company_id,product_key) DO NOTHING RETURNING company_id
)
INSERT INTO report SELECT 'products', count(*), 0, (SELECT count(*) FROM incoming)-count(*) FROM added;

-- Repeated mentions must agree on the entire map, including absent locales.
DO $$
BEGIN
    IF EXISTS (SELECT FROM stage WHERE component_key IS NOT NULL GROUP BY company,component_key
               HAVING count(DISTINCT component_translations)>1)
       OR EXISTS (SELECT FROM stage GROUP BY url HAVING count(DISTINCT note_translations)>1) THEN
        RAISE EXCEPTION 'conflicting translations for shared component or source';
    END IF;
END $$;

WITH incoming AS (
    SELECT DISTINCT c.id AS company_id,f.component_key,f.component,f.component_translations FROM stage f
    JOIN catalog.companies c ON c.slug=f.company WHERE f.component_key IS NOT NULL
), changes AS (
    MERGE INTO catalog.components x USING incoming f
      ON x.company_id=f.company_id AND x.component_key=f.component_key
    WHEN NOT MATCHED THEN INSERT (company_id,component_key,name,component_translations)
        VALUES (f.company_id,f.component_key,f.component,f.component_translations)
    WHEN MATCHED AND x.component_translations IS DISTINCT FROM f.component_translations
        THEN UPDATE SET component_translations=f.component_translations
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'components',count(*) FILTER (WHERE action='INSERT'),count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM incoming)-count(*) FROM changes;

WITH incoming AS (
    SELECT DISTINCT c.id AS company_id,f.product_key,f.component_key FROM stage f
    JOIN catalog.companies c ON c.slug=f.company WHERE f.component_key IS NOT NULL AND f.product_key IS NOT NULL
), added AS (
    INSERT INTO catalog.product_components(company_id,product_key,component_key) SELECT * FROM incoming
    ON CONFLICT DO NOTHING RETURNING company_id
)
INSERT INTO report SELECT 'product_components',count(*),0,(SELECT count(*) FROM incoming)-count(*) FROM added;

WITH incoming AS (SELECT DISTINCT string_to_table(platform, ', ') AS name FROM stage), added AS (
    INSERT INTO catalog.platforms(name) SELECT name FROM incoming
    ON CONFLICT DO NOTHING RETURNING id
)
INSERT INTO report SELECT 'platforms',count(*),0,(SELECT count(*) FROM incoming)-count(*) FROM added;

-- Backfill missing dates, but don't change an existing editorial date.
DO $$
BEGIN
    IF EXISTS (SELECT FROM stage f JOIN catalog.sources s ON s.canonical_url=f.url
               WHERE (f.published_on IS NOT NULL OR f.published_year IS NOT NULL)
                 AND (s.published_on IS NOT NULL OR s.published_year IS NOT NULL)
                 AND (s.published_on,s.published_year) IS DISTINCT FROM (f.published_on,f.published_year)) THEN
        RAISE EXCEPTION 'source date conflict';
    END IF;
END $$;
WITH incoming AS (SELECT DISTINCT url,title,note,note_translations,published_on,published_year FROM stage), changes AS (
    MERGE INTO catalog.sources s USING incoming f ON s.canonical_url=f.url
    WHEN NOT MATCHED THEN INSERT (canonical_url,title,note,note_translations,published_on,published_year)
        VALUES (f.url,f.title,f.note,f.note_translations,f.published_on,f.published_year)
    WHEN MATCHED AND ((s.title,s.note,s.note_translations) IS DISTINCT FROM (f.title,f.note,f.note_translations)
        OR (s.published_on IS NULL AND f.published_on IS NOT NULL)
        OR (s.published_year IS NULL AND f.published_year IS NOT NULL))
        THEN UPDATE SET title=f.title,note=f.note,note_translations=f.note_translations,
                        published_on=coalesce(s.published_on,f.published_on),
                        published_year=coalesce(s.published_year,f.published_year)
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'sources', count(*) FILTER (WHERE action='INSERT'), count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM incoming)-count(*) FROM changes;

-- The derived key and any existing name must identify the same technology.
-- Never create a new name for an occupied slug or reassign a foreign alias.
DO $$
BEGIN
    IF EXISTS (SELECT FROM stage f
               LEFT JOIN catalog.technologies t ON t.slug=f.tech_key
               LEFT JOIN catalog.technology_names n ON lower(n.name)=lower(f.technology)
               WHERE t.id IS DISTINCT FROM n.technology_id) THEN
        RAISE EXCEPTION 'technology name or alias conflict';
    END IF;
END $$;
WITH incoming AS (SELECT DISTINCT tech_key,technology,entry_kind FROM stage), classified AS (
    UPDATE catalog.technologies t SET entry_kind=f.entry_kind FROM incoming f
    WHERE t.slug=f.tech_key AND f.entry_kind IS NOT NULL AND t.entry_kind<>f.entry_kind
    RETURNING t.id
), added AS (
    INSERT INTO catalog.technologies(slug,entry_kind)
    SELECT f.tech_key,coalesce(f.entry_kind,'stack') FROM incoming f WHERE NOT EXISTS (
        SELECT FROM catalog.technology_names n WHERE lower(n.name)=lower(f.technology)
    ) RETURNING id,primary_name_id,slug
), named AS (
    INSERT INTO catalog.technology_names(technology_id,id,name)
    SELECT a.id,a.primary_name_id,f.technology FROM added a JOIN incoming f ON f.tech_key=a.slug
    RETURNING technology_id
)
INSERT INTO report SELECT 'technologies', count(*), (SELECT count(*) FROM classified),
    (SELECT count(*) FROM incoming)-count(*)-(SELECT count(*) FROM classified) FROM named;

CREATE TEMP TABLE facts ON COMMIT DROP AS
SELECT c.id AS company_id,f.product_key,n.technology_id,f.purpose AS purpose_key,
       f.component_key,f.description,f.purpose_translations,f.platform,f.status,f.evidence,
       s.id AS source_id,k.id AS category_id,f.highlight,f.url,f.mention_order,f.category_order
FROM stage f JOIN catalog.companies c ON c.slug=f.company
JOIN catalog.technology_names n ON lower(n.name)=lower(f.technology)
JOIN catalog.categories k ON lower(k.name)=lower(f.category)
JOIN catalog.sources s ON s.canonical_url=f.url;

DO $$
BEGIN
    IF (SELECT count(*) FROM facts) <> (SELECT count(*) FROM stage) THEN
        RAISE EXCEPTION 'unresolved catalog references';
    END IF;
    IF EXISTS (SELECT FROM stage f JOIN catalog.companies c ON c.slug=f.company
               JOIN catalog.products p ON p.company_id=c.id AND p.product_key=f.product_key WHERE p.name<>f.product) THEN
        RAISE EXCEPTION 'product identity conflict';
    END IF;
    IF EXISTS (SELECT FROM stage f JOIN catalog.companies c ON c.slug=f.company
               JOIN catalog.components x ON x.company_id=c.id AND x.component_key=f.component_key WHERE x.name<>f.component) THEN
        RAISE EXCEPTION 'component identity conflict';
    END IF;
END $$;

-- Only translations may change on an existing usage. Do not republish drafts,
-- convert historical episodes, or silently move the same evidence.
CREATE TEMP TABLE episodes ON COMMIT DROP AS
SELECT DISTINCT ON (f.company_id,f.product_key,f.component_key,f.technology_id,f.purpose_key)
       f.company_id,f.product_key,f.component_key,f.technology_id,f.purpose_key,f.category_id,f.source_id,
       f.description,f.purpose_translations,f.status,
       u.id AS existing_id,u.publication_status
FROM facts f LEFT JOIN catalog.technology_usages u
  ON u.company_id=f.company_id AND u.technology_id=f.technology_id AND u.purpose_key=f.purpose_key
  AND u.product_key IS NOT DISTINCT FROM f.product_key AND u.component_key IS NOT DISTINCT FROM f.component_key
  AND (u.usage_status='historical')=(f.status='historical')
  AND (f.status<>'historical' OR (u.started_on IS NULL AND u.ended_on IS NULL))
ORDER BY f.company_id,f.product_key,f.component_key,f.technology_id,f.purpose_key,f.url COLLATE "C";

DO $$
BEGIN
    IF EXISTS (SELECT FROM episodes e WHERE e.existing_id IS NOT NULL AND
        (e.publication_status<>'published' OR NOT EXISTS (
            SELECT FROM catalog.usage_categories k WHERE k.usage_id=e.existing_id AND k.category_id=e.category_id))) THEN
        RAISE EXCEPTION 'unpublished usage or changed category requires review';
    END IF;
    IF EXISTS (SELECT FROM episodes e JOIN catalog.technology_usages u
               ON u.company_id=e.company_id AND u.technology_id=e.technology_id AND u.purpose_key=e.purpose_key
               -- A second reviewed product (e.g. PowerToys beside Teams) is safe
               -- only if the input also accounts for the existing usage.
               WHERE (e.existing_id IS NULL AND NOT EXISTS (
                         SELECT FROM episodes other WHERE other.existing_id=u.id))
                  OR (u.usage_status='historical' AND u.product_key IS NOT DISTINCT FROM e.product_key
                      AND u.component_key IS NOT DISTINCT FROM e.component_key AND u.id IS DISTINCT FROM e.existing_id)) THEN
        RAISE EXCEPTION 'existing episode in another scope or period requires review';
    END IF;
    IF EXISTS (SELECT FROM facts f JOIN catalog.usage_sources l ON l.source_id=f.source_id
               JOIN catalog.technology_usages u ON u.id=l.usage_id AND u.company_id=f.company_id
                 AND u.technology_id=f.technology_id
               -- A research document can cover several components, and may
               -- already have a company-level summary in the base catalog.
               WHERE f.component_key IS NULL AND u.component_key IS NULL
                 AND (u.product_key,u.purpose_key) IS DISTINCT FROM (f.product_key,f.purpose_key)) THEN
        RAISE EXCEPTION 'evidence already belongs to another scope or purpose';
    END IF;
    IF EXISTS (SELECT FROM episodes e JOIN catalog.technology_usages u ON u.id=e.existing_id
               WHERE e.component_key IS NOT NULL AND u.purpose IS DISTINCT FROM e.description)
       OR EXISTS (SELECT FROM facts GROUP BY company_id,product_key,component_key,technology_id,purpose_key
                  HAVING count(DISTINCT (status,description,purpose_translations,platform))>1
                      OR count(*)<>count(DISTINCT source_id)) THEN
        RAISE EXCEPTION 'conflicting task or duplicate evidence requires review';
    END IF;
    IF EXISTS (SELECT FROM facts GROUP BY company_id,product_key,component_key,technology_id,purpose_key
               HAVING count(DISTINCT category_id)>1) THEN
        RAISE EXCEPTION 'ambiguous usage category';
    END IF;
END $$;

-- Primary FKs are deferred until both sets of links have been inserted.
WITH changes AS (
    MERGE INTO catalog.technology_usages u USING episodes e ON u.id=e.existing_id
    WHEN NOT MATCHED THEN INSERT (company_id,product_key,component_key,technology_id,purpose_key,purpose,
                                  purpose_translations,usage_status,publication_status,primary_source_id,primary_category_id)
        VALUES (e.company_id,e.product_key,e.component_key,e.technology_id,e.purpose_key,e.description,
                e.purpose_translations,e.status,'published',e.source_id,e.category_id)
    WHEN MATCHED AND u.purpose_translations IS DISTINCT FROM e.purpose_translations
        THEN UPDATE SET purpose_translations=e.purpose_translations
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'usages',count(*) FILTER (WHERE action='INSERT'),count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM episodes)-count(*) FROM changes;

CREATE TEMP TABLE links ON COMMIT DROP AS
SELECT u.id AS usage_id,f.source_id,f.category_id,f.mention_order,f.category_order,f.evidence,f.platform FROM facts f
JOIN catalog.technology_usages u USING (company_id,technology_id,purpose_key)
WHERE u.product_key IS NOT DISTINCT FROM f.product_key AND u.component_key IS NOT DISTINCT FROM f.component_key
  AND (u.usage_status='historical')=(f.status='historical') AND u.publication_status='published'
  AND (f.status<>'historical' OR (u.started_on IS NULL AND u.ended_on IS NULL));

DO $$
BEGIN
    IF EXISTS (SELECT FROM links f JOIN catalog.usage_sources s USING (usage_id,source_id)
               WHERE f.evidence IS NOT NULL AND f.evidence IS DISTINCT FROM s.evidence) THEN
        RAISE EXCEPTION 'changed evidence requires review';
    END IF;
END $$;

WITH incoming AS (
    SELECT DISTINCT l.usage_id,p.id AS platform_id FROM links l
    CROSS JOIN LATERAL string_to_table(l.platform, ', ') AS pl(name)
    JOIN catalog.platforms p ON lower(p.name)=lower(pl.name)
), added AS (
    INSERT INTO catalog.usage_platforms(usage_id,platform_id) SELECT * FROM incoming
    ON CONFLICT DO NOTHING RETURNING usage_id
)
INSERT INTO report SELECT 'usage_platforms',count(*),0,(SELECT count(*) FROM incoming)-count(*) FROM added;

WITH changes AS (
    MERGE INTO catalog.usage_sources s USING links f ON s.usage_id=f.usage_id AND s.source_id=f.source_id
    WHEN NOT MATCHED THEN INSERT (usage_id,source_id,evidence,display_order) VALUES (f.usage_id,f.source_id,f.evidence,f.mention_order)
    WHEN MATCHED AND s.display_order IS DISTINCT FROM f.mention_order THEN UPDATE SET display_order=f.mention_order
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'usage_sources',count(*) FILTER (WHERE action='INSERT'),count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM links)-count(*) FROM changes;

-- Multiple sources may substantiate the same usage and category.
WITH incoming AS (SELECT DISTINCT usage_id,category_id,category_order FROM links), changes AS (
    MERGE INTO catalog.usage_categories k USING incoming f ON k.usage_id=f.usage_id AND k.category_id=f.category_id
    WHEN NOT MATCHED THEN INSERT (usage_id,category_id,display_order) VALUES (f.usage_id,f.category_id,f.category_order)
    WHEN MATCHED AND k.display_order IS DISTINCT FROM f.category_order THEN UPDATE SET display_order=f.category_order
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'usage_categories',count(*) FILTER (WHERE action='INSERT'),count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM incoming)-count(*) FROM changes;

WITH incoming AS (SELECT DISTINCT company_id,technology_id,highlight FROM facts WHERE highlight>0), changes AS (
    MERGE INTO catalog.company_highlights h USING incoming f
      ON h.company_id=f.company_id AND h.technology_id=f.technology_id
    WHEN NOT MATCHED THEN INSERT (company_id,technology_id,position) VALUES (f.company_id,f.technology_id,f.highlight)
    WHEN MATCHED AND h.position<>f.highlight THEN UPDATE SET position=f.highlight
    RETURNING merge_action() AS action
)
INSERT INTO report SELECT 'highlights',count(*) FILTER (WHERE action='INSERT'),count(*) FILTER (WHERE action='UPDATE'),
    (SELECT count(*) FROM incoming)-count(*) FROM changes;

DO $$
BEGIN
    IF (SELECT count(*) FROM links) <> (SELECT count(*) FROM stage) THEN
        RAISE EXCEPTION 'incomplete evidence links';
    END IF;
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
