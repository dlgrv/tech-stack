-- For a fresh, local TechStack cluster only. Run after the catalog migration.
\getenv reader_password TECHSTACK_READER_PASSWORD
SELECT 'CREATE ROLE techstack_reader LOGIN' WHERE NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname = 'techstack_reader'
) \gexec
-- Do not reset the password of a role that has acquired additional powers.
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'techstack_reader' AND
               (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls OR NOT rolcanlogin))
       OR EXISTS (SELECT FROM pg_auth_members WHERE member = 'techstack_reader'::regrole)
       OR has_schema_privilege('techstack_reader', 'catalog', 'CREATE')
       OR EXISTS (
           SELECT FROM pg_class WHERE relnamespace = 'catalog'::regnamespace AND relkind IN ('r','p','v','m','f')
             AND (has_table_privilege('techstack_reader', oid, 'DELETE,TRUNCATE,TRIGGER,MAINTAIN')
                  OR has_any_column_privilege('techstack_reader', oid, 'INSERT,UPDATE,REFERENCES')
                  OR (relname NOT IN ('published_companies','company_stack','company_sources','company_groups','company_applications')
                      AND has_any_column_privilege('techstack_reader', oid, 'SELECT')))
       ) THEN
        RAISE EXCEPTION 'Unexpected privileges for techstack_reader';
    END IF;
END $$;
ALTER ROLE techstack_reader SET default_transaction_read_only = on;
ALTER ROLE techstack_reader PASSWORD :'reader_password';
GRANT USAGE ON SCHEMA catalog TO techstack_reader;
GRANT SELECT ON catalog.published_companies, catalog.company_stack,
    catalog.company_sources, catalog.company_groups, catalog.company_applications TO techstack_reader;
