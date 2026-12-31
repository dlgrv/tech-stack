-- +goose Up
CREATE SCHEMA app;

-- GoTrue migrates independently. The owner adds the auth.users FK in app.sql
-- before enabling access for the application login.
CREATE TABLE app.bookmarks (
    user_id uuid NOT NULL,
    company_id uuid NOT NULL REFERENCES catalog.companies ON DELETE CASCADE,
    PRIMARY KEY (user_id, company_id)
);
CREATE INDEX bookmarks_company ON app.bookmarks (company_id);

ALTER TABLE app.bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.bookmarks FORCE ROW LEVEL SECURITY;
-- SET LOCAL leaves an empty custom setting on a reused connection. Both that
-- and a missing setting must match no rows. USING also applies to WITH CHECK.
CREATE POLICY own_bookmarks ON app.bookmarks USING (
    user_id = nullif(current_setting('app.user_id', true), '')::uuid
    AND company_id IN (SELECT id FROM catalog.published_companies)
);

-- Bootstrap and runtime readiness must reject the same excessive privileges,
-- including column grants and membership in a more powerful role.
-- +goose StatementBegin
CREATE FUNCTION app.safe_bookmark_role(login name) RETURNS boolean
LANGUAGE sql STABLE SET search_path = pg_catalog, pg_temp AS $$
    SELECT r.rolcanlogin AND NOT (r.rolsuper OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication OR r.rolbypassrls)
        AND NOT EXISTS (SELECT FROM pg_auth_members m WHERE r.oid IN (m.member, m.roleid))
        AND NOT has_database_privilege(r.oid, current_database(), 'CREATE')
        AND NOT EXISTS (
            SELECT FROM pg_namespace n WHERE n.nspname IN ('public','app','catalog','auth')
              AND (has_schema_privilege(r.oid, n.oid, 'CREATE')
                   OR (n.nspname = 'auth' AND has_schema_privilege(r.oid, n.oid, 'USAGE')))
        )
        AND NOT EXISTS (
            SELECT FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
            WHERE n.nspname IN ('app','catalog','auth') AND c.relkind IN ('r','p','v','m','f')
              AND (has_table_privilege(r.oid, c.oid, 'TRUNCATE,TRIGGER,MAINTAIN')
                   OR has_any_column_privilege(r.oid, c.oid, 'UPDATE,REFERENCES')
                   OR (c.oid <> 'app.bookmarks'::regclass AND
                       (has_table_privilege(r.oid, c.oid, 'DELETE')
                        OR has_any_column_privilege(r.oid, c.oid, 'INSERT')))
                   OR (c.oid NOT IN ('app.bookmarks'::regclass, 'catalog.published_companies'::regclass)
                       AND has_any_column_privilege(r.oid, c.oid, 'SELECT')))
        )
    FROM pg_roles r WHERE r.rolname = login;
$$;
-- +goose StatementEnd
REVOKE EXECUTE ON FUNCTION app.safe_bookmark_role(name) FROM PUBLIC;

-- +goose Down
DROP FUNCTION app.safe_bookmark_role(name);
DROP TABLE app.bookmarks;
DROP SCHEMA app;
