-- Local development only. Run as the migration owner after Goose and again
-- when GoTrue has finished creating auth.users. Use psql -1 ON_ERROR_STOP=1.
\getenv app_password TECHSTACK_APP_PASSWORD
SELECT 'CREATE ROLE techstack_app LOGIN' WHERE NOT EXISTS (
    SELECT FROM pg_roles WHERE rolname = 'techstack_app'
) \gexec
DO $$
BEGIN
    IF app.safe_bookmark_role('techstack_app') IS NOT TRUE OR EXISTS (
        SELECT FROM pg_roles WHERE rolname IN ('techstack_reader','techstack_importer','techstack_auth')
          AND has_schema_privilege(oid, 'app', 'USAGE,CREATE')
    ) THEN
        RAISE EXCEPTION 'Unexpected privileges on local bookmarks, Auth or catalog';
    END IF;

    -- Without Auth, do not allow orphan bookmarks even if the app login exists.
    IF to_regclass('auth.users') IS NULL THEN
        REVOKE ALL ON app.bookmarks FROM techstack_app;
    ELSE
        IF NOT EXISTS (
            SELECT FROM pg_constraint WHERE conrelid = 'app.bookmarks'::regclass
              AND conname = 'bookmarks_user_fk' AND contype = 'f' AND convalidated
              AND confrelid = 'auth.users'::regclass AND confdeltype = 'c'
        ) THEN
            ALTER TABLE app.bookmarks ADD CONSTRAINT bookmarks_user_fk
                FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
        END IF;
        GRANT SELECT, INSERT, DELETE ON app.bookmarks TO techstack_app;
    END IF;
END $$;
GRANT USAGE ON SCHEMA app, catalog TO techstack_app;
GRANT EXECUTE ON FUNCTION app.safe_bookmark_role(name) TO techstack_app;
GRANT SELECT (id, slug) ON catalog.published_companies TO techstack_app;
ALTER ROLE techstack_app PASSWORD :'app_password';
