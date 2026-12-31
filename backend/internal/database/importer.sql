-- Local development only; use a dedicated login, never the API reader.
\getenv importer_password TECHSTACK_IMPORTER_PASSWORD
SELECT 'CREATE ROLE techstack_importer LOGIN' WHERE NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname='techstack_importer'
) \gexec
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_roles WHERE rolname='techstack_importer' AND
              (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls OR NOT rolcanlogin))
       OR EXISTS (SELECT FROM pg_auth_members WHERE member='techstack_importer'::regrole)
       OR has_schema_privilege('techstack_importer','catalog','CREATE')
       OR EXISTS (SELECT FROM pg_class WHERE relnamespace='catalog'::regnamespace
          AND relkind IN ('r','p','v','m','f') AND has_table_privilege('techstack_importer',oid,'DELETE,TRUNCATE,TRIGGER,MAINTAIN'))
       OR EXISTS (SELECT FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid
          WHERE c.relnamespace='catalog'::regnamespace AND c.relkind IN ('r','p','v','m','f')
            AND a.attnum>0 AND NOT a.attisdropped AND has_column_privilege('techstack_importer',c.oid,a.attnum,'UPDATE')
            AND NOT ((c.relname='companies' AND a.attname IN ('name','industry_id','domain','display_order'))
                  OR (c.relname='technologies' AND a.attname='entry_kind')
                  OR (c.relname='components' AND a.attname='component_translations')
                  OR (c.relname='technology_usages' AND a.attname='purpose_translations')
                  OR (c.relname='sources' AND a.attname IN ('title','note','note_translations','published_on','published_year'))
                  OR (c.relname IN ('usage_sources','usage_categories') AND a.attname='display_order')
                  OR (c.relname='company_highlights' AND a.attname='position'))) THEN
        RAISE EXCEPTION 'Unexpected privileges for techstack_importer';
    END IF;
END $$;
ALTER ROLE techstack_importer PASSWORD :'importer_password';
GRANT CONNECT, TEMPORARY ON DATABASE techstack TO techstack_importer;
GRANT USAGE ON SCHEMA catalog TO techstack_importer;
GRANT SELECT ON catalog.industries,catalog.categories,catalog.companies,catalog.products,
    catalog.components,catalog.product_components,catalog.platforms,catalog.usage_platforms,
    catalog.sources,catalog.technologies,catalog.technology_names,catalog.technology_usages,
    catalog.usage_categories,catalog.usage_sources,catalog.company_highlights TO techstack_importer;
GRANT INSERT (name) ON catalog.industries,catalog.categories TO techstack_importer;
GRANT INSERT (slug,name,domain,industry_id,display_order), UPDATE (name,domain,industry_id,display_order)
    ON catalog.companies TO techstack_importer;
GRANT INSERT (company_id,product_key,name) ON catalog.products TO techstack_importer;
GRANT INSERT (company_id,component_key,name,component_translations), UPDATE (component_translations)
    ON catalog.components TO techstack_importer;
GRANT INSERT (company_id,product_key,component_key) ON catalog.product_components TO techstack_importer;
GRANT INSERT (name) ON catalog.platforms TO techstack_importer;
GRANT INSERT (usage_id,platform_id) ON catalog.usage_platforms TO techstack_importer;
GRANT INSERT (canonical_url,title,note,note_translations,published_on,published_year),
    UPDATE (title,note,note_translations,published_on,published_year) ON catalog.sources TO techstack_importer;
GRANT INSERT (slug,entry_kind), UPDATE (entry_kind) ON catalog.technologies TO techstack_importer;
GRANT INSERT (technology_id,id,name) ON catalog.technology_names TO techstack_importer;
GRANT INSERT (company_id,product_key,component_key,technology_id,purpose_key,purpose,purpose_translations,
              usage_status,publication_status,primary_source_id,primary_category_id),
    UPDATE (purpose_translations) ON catalog.technology_usages TO techstack_importer;
GRANT INSERT (usage_id,source_id,evidence,display_order), UPDATE (display_order) ON catalog.usage_sources TO techstack_importer;
GRANT INSERT (usage_id,category_id,display_order), UPDATE (display_order) ON catalog.usage_categories TO techstack_importer;
GRANT INSERT (company_id,technology_id,position), UPDATE (position) ON catalog.company_highlights TO techstack_importer;
