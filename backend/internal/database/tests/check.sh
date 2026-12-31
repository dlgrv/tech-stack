#!/usr/bin/env bash
# Run from backend/. Never use the application's database.
set -euo pipefail
mode=${1:-test}
case "$mode" in
  test) tools=(node sqlc go) ;;
  schema) tools=(tbls) ;;
  *) exit 2 ;;
esac
for tool in docker openssl psql goose "${tools[@]}"; do
  command -v "$tool" >/dev/null || { echo "Missing tool: $tool" >&2; exit 1; }
done
PGPASSWORD=$(openssl rand -hex 24)
export PGPASSWORD
container=$(POSTGRES_PASSWORD=$PGPASSWORD docker run --rm -d --tmpfs /var/lib/postgresql/data -p 127.0.0.1::5432 \
  -e POSTGRES_PASSWORD -e POSTGRES_DB=techstack postgres:17-alpine)
trap 'docker stop -t 2 "${container:?}" >/dev/null' EXIT
address=$(docker port "$container" 5432/tcp)
[[ "$address" =~ ^127\.0\.0\.1:[0-9]+$ ]]
export TEST_DSN="postgres://postgres@$address/techstack?sslmode=disable"
for ((i=0; i<60; i++)); do
  if PGCONNECT_TIMEOUT=2 psql -Xwq "$TEST_DSN" -c 'SELECT 1' >/dev/null 2>&1; then break; fi
  sleep 0.5
done
if (( i == 60 )); then echo 'Temporary PostgreSQL failed to start' >&2; exit 1; fi
migrate() { goose -env none -dir internal/database/migrations postgres "$TEST_DSN" "$@"; }
goose -env none -dir internal/database/migrations validate
migrate up
if [[ "$mode" == schema ]]; then
  tbls doc "$TEST_DSN" docs/schema --include 'catalog.*' --sort --er-format mermaid --force
  exit
fi
sqlc compile
migrate down-to 7
psql -Xwq -v ON_ERROR_STOP=1 "$TEST_DSN" -f internal/database/tests/implementation_stack.sql
migrate up-to 8
migrate redo
psql -Xwq -v ON_ERROR_STOP=1 "$TEST_DSN" <<'SQL'
SET search_path = catalog, public;
SET plpgsql.check_asserts = on;
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM technology_usages WHERE publication_status='archived') = 1;
  ASSERT (SELECT count(*) FROM usage_sources WHERE evidence='Original citation') = 2;
  ASSERT (SELECT count(*) FROM company_highlights) = 1;
  ASSERT (SELECT technology='Twitch API' AND highlight_position=2 FROM company_stack);
  ASSERT NOT EXISTS (SELECT FROM company_groups WHERE technology='EventSub');
END $$;
SQL
migrate down-to 0
migrate up
# Without GoTrue the login must not be able to create orphaned bookmarks.
app_password=$(openssl rand -hex 24)
TECHSTACK_APP_PASSWORD=$app_password psql -Xwq -v ON_ERROR_STOP=1 -1 "$TEST_DSN" -f internal/database/app.sql
[[ $(psql -XwAt "$TEST_DSN" -c "SELECT NOT has_table_privilege('techstack_app','app.bookmarks','SELECT,INSERT,UPDATE,DELETE')") == t ]]
psql -Xq -v ON_ERROR_STOP=1 "$TEST_DSN" -f internal/database/tests/integrity.sql
writer=$(openssl rand -hex 24)
for i in 1 2; do
  TECHSTACK_IMPORTER_PASSWORD=$writer psql -Xwq -v ON_ERROR_STOP=1 -1 "$TEST_DSN" -f internal/database/importer.sql
done
export IMPORT_DATABASE_URL="postgres://techstack_importer@$address/techstack?sslmode=disable"
run_import() { PGPASSWORD=$writer go run ./cmd/import-catalog --dir ../frontend/src/app "$@"; }
preview=$(run_import --dry-run)
[[ $(psql -XwAt "$TEST_DSN" -c 'SELECT count(*) FROM catalog.companies') == 0 ]]
result=$(run_import)
[[ $preview == *'"dry_run": true'* && ${preview/true/false} == "$result" ]]
node internal/database/tests/catalog.mjs
psql -Xwq -v ON_ERROR_STOP=1 "$TEST_DSN" <<'SQL'
CREATE TABLE public.disposable_import_test (id int);
WITH draft AS (
  INSERT INTO catalog.companies(slug,name,domain,industry_id)
  SELECT 'draft-only','Draft Only','draft.test',id FROM catalog.industries LIMIT 1 RETURNING id
)
INSERT INTO catalog.technology_usages(company_id,technology_id,purpose_key)
SELECT draft.id,t.id,'draft' FROM draft CROSS JOIN catalog.technologies t LIMIT 1;
SQL
reader=$(openssl rand -hex 24)
for i in 1 2; do
  TECHSTACK_READER_PASSWORD=$reader psql -Xwq -v ON_ERROR_STOP=1 -1 "$TEST_DSN" -f internal/database/reader.sql
done
test_reader() {
  TEST_READER_DSN="postgres://techstack_reader@$address/techstack?sslmode=disable" PGPASSWORD=$reader \
    go test -count=1 -race -tags=integration -run "^${1}$" ./internal/transport/api
}
test_reader TestCatalogPostgres
TEST_WRITER_PASSWORD=$writer go test -count=1 -race -tags=integration ./internal/importer
psql -Xwq -v ON_ERROR_STOP=1 -1 "$TEST_DSN" -f internal/database/tests/applications.sql
test_reader TestApplicationsPostgres
# Simulate a grant accidentally left behind on a reused cluster.
psql -Xwq -v ON_ERROR_STOP=1 "$TEST_DSN" -c 'GRANT UPDATE (name) ON catalog.companies TO techstack_reader'
test_reader TestRejectExcessGrants
migrate down-to 0
[[ $(psql -XAt "$TEST_DSN" -c "SELECT to_regnamespace('catalog') IS NULL AND to_regnamespace('app') IS NULL") == t ]]
