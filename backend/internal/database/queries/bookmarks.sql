-- name: IsBookmarkWriter :one
-- Resolve the FK through pg_catalog without giving the app access to Auth.
SELECT (current_user = session_user AND app.safe_bookmark_role(current_user)
    AND row_security_active('app.bookmarks'::regclass)
    AND has_table_privilege(current_user, 'app.bookmarks', 'SELECT')
    AND has_table_privilege(current_user, 'app.bookmarks', 'INSERT')
    AND has_table_privilege(current_user, 'app.bookmarks', 'DELETE')
    AND has_column_privilege(current_user, 'catalog.published_companies', 'id', 'SELECT')
    AND has_column_privilege(current_user, 'catalog.published_companies', 'slug', 'SELECT')
    AND EXISTS (
        SELECT FROM pg_catalog.pg_constraint fk
        JOIN pg_catalog.pg_class users ON users.oid = fk.confrelid
        JOIN pg_catalog.pg_namespace ns ON ns.oid = users.relnamespace
        WHERE fk.conrelid = 'app.bookmarks'::regclass AND fk.conname = 'bookmarks_user_fk'
          AND fk.contype = 'f' AND fk.convalidated AND fk.confdeltype = 'c'
          AND ns.nspname = 'auth' AND users.relname = 'users'
    ))::boolean AS allowed;

-- name: SetBookmarkUser :exec
SELECT set_config('app.user_id', sqlc.arg(user_id)::uuid::text, true);

-- name: ListBookmarks :many
SELECT c.slug
FROM app.bookmarks b JOIN catalog.published_companies c ON c.id = b.company_id
WHERE b.user_id = $1
ORDER BY c.slug COLLATE "C";

-- name: AddBookmarks :one
-- An existing bookmark is also a successful PUT. Test the published matches,
-- not the affected rows. Order inserts consistently for concurrent merges.
WITH published AS (
    SELECT id FROM catalog.published_companies WHERE slug = ANY(sqlc.arg(slugs)::text[])
), added AS (
    INSERT INTO app.bookmarks (user_id, company_id)
    SELECT sqlc.arg(user_id)::uuid, id FROM published ORDER BY id
    ON CONFLICT (user_id, company_id) DO NOTHING
)
SELECT EXISTS (SELECT FROM published) AS matched;

-- name: DeleteBookmark :exec
DELETE FROM app.bookmarks b USING catalog.published_companies c
WHERE b.user_id = $1 AND b.company_id = c.id AND c.slug = $2;
