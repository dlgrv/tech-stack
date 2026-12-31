-- Only on the disposable GoTrue fixture created by make test-auth.
BEGIN;
DO $$
BEGIN
    IF (SELECT count(*) FROM app.bookmarks) <> 2 THEN
        RAISE EXCEPTION 'expected exactly one bookmark per test account';
    END IF;
    DELETE FROM auth.users WHERE email = 'alice@example.test';
    IF (SELECT count(*) FROM app.bookmarks) <> 1 OR NOT EXISTS (
        SELECT FROM app.bookmarks b JOIN auth.users u ON b.user_id = u.id
        JOIN catalog.companies c ON c.id = b.company_id
        WHERE u.email = 'bob@example.test' AND c.slug = 'github'
    ) THEN
        RAISE EXCEPTION 'deleting an account must cascade only to its own bookmarks';
    END IF;
END $$;
ROLLBACK;
