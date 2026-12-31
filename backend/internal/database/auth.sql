-- Local bootstrap only. GoTrue owns its migrations, independent of Goose.
\getenv auth_password TECHSTACK_AUTH_PASSWORD
SELECT 'CREATE ROLE techstack_auth LOGIN' WHERE NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname = 'techstack_auth'
) \gexec
CREATE SCHEMA IF NOT EXISTS auth AUTHORIZATION techstack_auth;
DO $$
BEGIN
    IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'techstack_auth' AND
               (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication OR rolbypassrls OR NOT rolcanlogin))
       OR EXISTS (SELECT FROM pg_auth_members WHERE 'techstack_auth'::regrole IN (member, roleid))
       OR has_database_privilege('techstack_auth',current_database(),'CREATE')
       OR has_schema_privilege('techstack_auth','public','CREATE')
       OR has_schema_privilege('techstack_auth','catalog','USAGE,CREATE')
       OR (SELECT nspowner FROM pg_namespace WHERE nspname='auth') <> 'techstack_auth'::regrole
       OR has_schema_privilege('techstack_reader','auth','USAGE,CREATE')
       OR has_schema_privilege('techstack_importer','auth','USAGE,CREATE') THEN
        RAISE EXCEPTION 'Unexpected permissions on local Auth or catalog';
    END IF;
END $$;
ALTER ROLE techstack_auth IN DATABASE techstack SET search_path = auth;
ALTER ROLE techstack_auth PASSWORD :'auth_password';
