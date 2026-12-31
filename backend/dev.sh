#!/usr/bin/env bash
# Local Compose cluster only. Production runs the Go binary directly.
set -euo pipefail
if [[ $# != 1 ]]; then echo 'Expected one action only. Use make dry-run-import for a preview.' >&2; exit 2; fi
secrets=backend/.env.local
if [[ $1 == up && ! -e $secrets ]]; then
  umask 077
  (set -C; openssl rand -hex 24 > "$secrets"; openssl rand -hex 24 >> "$secrets")
fi
disposable=false
if [[ $1 == test-auth || $1 == test-auth-ui ]]; then
  disposable=true
  project="tech-stack-test-$(openssl rand -hex 12)"
  owner=$(openssl rand -hex 24)
  reader=$(openssl rand -hex 24)
  app_password=$(openssl rand -hex 24)
  export COMPOSE_DISABLE_ENV_FILE=1 TECHSTACK_AUTH_PORT='' TECHSTACK_OAUTH_FILE=backend/internal/database/tests/auth.env
  unset COMPOSE_ENV_FILES TECHSTACK_AUTH_SECRET TECHSTACK_AUTH_KEYS TECHSTACK_AUTH_DB_URL
else
  if [[ ! -f $secrets ]]; then echo 'Run make up first' >&2; exit 1; fi
  { read -r owner; read -r reader; } < "$secrets"
  [[ $owner =~ ^[a-f0-9]{48}$ && $reader =~ ^[a-f0-9]{48}$ ]]
  # A second checkout must not stop this cluster or share its volume.
  project="tech-stack-$(pwd -P | cksum | cut -d ' ' -f 1)"
  export TECHSTACK_AUTH_PORT=9999 TECHSTACK_OAUTH_FILE=backend/.env.oauth.local
fi
compose() { TECHSTACK_DB_PASSWORD=$owner docker compose -p "$project" -f compose.yaml "$@"; }
case $1 in
  up) compose up -d --wait db ;;
  down) compose --profile auth down; exit ;;
  auth-down) compose stop auth; exit ;;
  test-auth|test-auth-ui)
    # Only this randomly named, disposable project may have its volume removed.
    [[ $project =~ ^tech-stack-test-[a-f0-9]{24}$ ]]
    trap 'compose --profile auth down -v' EXIT
    compose up -d --wait db
    ;;
esac
address=$(compose port db 5432)
[[ $address =~ ^127\.0\.0\.1:[0-9]+$ ]]
dsn="postgres://postgres@$address/techstack?sslmode=disable"
bootstrap() { PGPASSWORD=$owner psql -Xwq -v ON_ERROR_STOP=1 -1 "$dsn" -f "backend/internal/database/$1.sql"; }
app_file=backend/.env.app.local
provision_app() {
  if ! $disposable; then
    if [[ ! -e $app_file ]]; then
      (umask 077; set -C; openssl rand -hex 24 > "$app_file")
    fi
    read -r app_password < "$app_file"
    [[ $app_password =~ ^[a-f0-9]{48}$ ]]
  fi
  TECHSTACK_APP_PASSWORD=$app_password bootstrap app
}
provision_catalog() {
  PGPASSWORD=$owner goose -env none -dir backend/internal/database/migrations postgres "$dsn" up
  TECHSTACK_READER_PASSWORD=$reader bootstrap reader
  TECHSTACK_IMPORTER_PASSWORD=$writer bootstrap importer
}
read_keys() {
  read -r auth_password
  read -r TECHSTACK_AUTH_SECRET
  read -r TECHSTACK_AUTH_KEYS
  [[ $auth_password =~ ^[a-f0-9]{48}$ && $TECHSTACK_AUTH_SECRET =~ ^[a-f0-9]{64}$ && -n $TECHSTACK_AUTH_KEYS ]]
}
case $1 in
  up)
    if ! PGPASSWORD=$owner psql -Xwq "$dsn" -c 'SELECT 1' >/dev/null; then
      echo "Cannot authenticate to $project. Restore the matching $secrets; the volume has not been reset." >&2
      exit 1
    fi
    ;;
  migrate|import-catalog|dry-run-import)
    importer_secret=backend/.env.importer.local
    if [[ $1 == migrate && ! -e $importer_secret ]]; then
      (umask 077; set -C; openssl rand -hex 24 > "$importer_secret")
    fi
    if [[ ! -f $importer_secret ]]; then echo 'Run make migrate first' >&2; exit 1; fi
    read -r writer < "$importer_secret"
    [[ $writer =~ ^[a-f0-9]{48}$ ]]
    if [[ $1 != migrate ]]; then
      export PGPASSWORD=$writer IMPORT_DATABASE_URL="postgres://techstack_importer@$address/techstack?sslmode=disable"
      if [[ $1 == dry-run-import ]]; then exec backend/bin/import-catalog --research research --dry-run; fi
      exec backend/bin/import-catalog --research research
    fi
    provision_catalog
    provision_app
    ;;
  auth-up|test-auth|test-auth-ui)
    if $disposable; then
      writer=$(openssl rand -hex 24)
      provision_catalog
      provision_app
      read_keys < <(node backend/auth-keys.mjs)
    else
      auth_file=backend/.env.auth.local
      if [[ ! -e $auth_file ]]; then
        (umask 077; set -C; node backend/auth-keys.mjs > "$auth_file")
      fi
      read_keys < "$auth_file"
    fi
    TECHSTACK_AUTH_PASSWORD=$auth_password bootstrap auth
    export TECHSTACK_AUTH_SECRET TECHSTACK_AUTH_KEYS
    export TECHSTACK_AUTH_DB_URL="postgres://techstack_auth:$auth_password@db:5432/techstack?sslmode=disable"
    if ! compose up -d --wait auth; then
      echo 'Auth startup failed. Inspect the auth container logs locally.' >&2
      exit 1
    fi
    provision_app
    if $disposable; then
      auth_address=$(compose port auth 9999)
      [[ $auth_address =~ ^127\.0\.0\.1:[0-9]+$ && $auth_address != 127.0.0.1:9999 ]]
      unset TECHSTACK_AUTH_SECRET TECHSTACK_AUTH_KEYS TECHSTACK_AUTH_DB_URL
      (cd backend && PGPASSWORD=$writer IMPORT_DATABASE_URL="postgres://techstack_importer@$address/techstack?sslmode=disable" \
        go run ./cmd/import-catalog --dir ../frontend/src/app >/dev/null)
      account_test() {
        (cd backend && AUTH_ADDRESS=$auth_address TEST_APP_PASSWORD=$app_password PGPASSWORD=$reader \
          TEST_READER_DSN="postgres://techstack_reader@$address/techstack?sslmode=disable" \
          go test -race -count=1 -tags=integration "$@" ./internal/transport/api)
      }
      if [[ $1 == test-auth-ui ]]; then
        account_test -v -run '^TestAuthUI$'
        exit
      fi
      TECHSTACK_AUTH_PASSWORD=$auth_password bootstrap auth
      provision_app
      # Check both the allowed and forbidden query using each actual login.
      check_access() {
        PGPASSWORD=$2 psql -Xwq -v ON_ERROR_STOP=1 "postgres://$1@$address/techstack?sslmode=disable" <<SQL
DO \$\$
BEGIN
  PERFORM 1 FROM $3 LIMIT 0;
  BEGIN
    PERFORM 1 FROM $4 LIMIT 0;
    RAISE EXCEPTION 'Unexpected access to $4 for $1';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END \$\$;
SQL
      }
      check_access techstack_reader "$reader" catalog.published_companies auth.users
      check_access techstack_importer "$writer" catalog.companies auth.users
      check_access techstack_auth "$auth_password" auth.users catalog.companies
      check_access techstack_reader "$reader" catalog.published_companies app.bookmarks
      check_access techstack_importer "$writer" catalog.companies app.bookmarks
      check_access techstack_auth "$auth_password" auth.users app.bookmarks
      check_access techstack_app "$app_password" app.bookmarks auth.users
      check_access techstack_app "$app_password" app.bookmarks catalog.companies
      AUTH_ADDRESS=$auth_address node backend/internal/database/tests/auth.mjs
      PGPASSWORD=$owner psql -Xwq -v ON_ERROR_STOP=1 "$dsn" -c "INSERT INTO catalog.companies(slug,name,domain,industry_id)
        SELECT 'draft-only','Draft Only','draft.test',id FROM catalog.industries LIMIT 1"
      account_test -run '^TestAccountsGoTrue$'
      PGPASSWORD=$owner psql -Xwq -v ON_ERROR_STOP=1 "$dsn" -f backend/internal/database/tests/bookmarks.sql
    fi
    ;;
  serve)
    unset APP_DATABASE_URL AUTH_ISSUER
    if [[ -n $(compose --profile auth ps -q --status running auth) ]]; then
      if [[ ! -f $app_file ]]; then echo 'Run make migrate and make auth-up first' >&2; exit 1; fi
      read -r app_password < "$app_file"
      [[ $app_password =~ ^[a-f0-9]{48}$ ]]
      export APP_DATABASE_URL="postgres://techstack_app:$app_password@$address/techstack?sslmode=disable"
      export AUTH_ISSUER=http://127.0.0.1:9999
    fi
    export PGPASSWORD=$reader DATABASE_URL="postgres://techstack_reader@$address/techstack?sslmode=disable"
    exec backend/bin/api
    ;;
  *) exit 2 ;;
esac
