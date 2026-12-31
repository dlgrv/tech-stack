# TechStack backend

Go API for a public read-only catalog and private user bookmarks. The [frontend](../frontend/) reads the catalog from this service. The [JSON snapshot](../frontend/src/app/data/) is input to the importer, not a browser fallback.

## Local development

Run the commands below from the repository root on macOS or Linux. Use Go 1.27.4+, GNU Make, Bash, OpenSSL, Docker with Compose supporting `up --wait`, and `psql` 15+ (for `\getenv`). Go tools install on demand into the ignored `backend/.tools/` directory. Race tests and some tools require a C compiler.

```sh
make up        # PostgreSQL 17, random loopback port, persistent Docker volume
make migrate   # Goose up, then provision reader, importer and app roles
make dry-run-import  # validate and roll back; review the JSON report
make import-catalog  # commit the same snapshot if the preview looks right
# make auth-up       # optional: enable user endpoints before starting the API
make dev-api   # build and run; Ctrl+C to stop the API
```

In a second terminal:

```sh
curl -i http://127.0.0.1:8080/healthz
curl -i http://127.0.0.1:8080/readyz
curl http://127.0.0.1:8080/api/v1/companies
curl -i http://127.0.0.1:8080/api/v1/companies/microsoft
```

**Upgrading from schema 1:** run `make migrate` to add display positions and provision writer grants, then preview and reimport the snapshot before serving traffic. Until the backfill, unranked entries sort alphabetically. The list includes role groups and a distinct source count per company; only the profile includes source documents.

**Before import a fresh database returns `[]` and `404`**. Migrations create the schema, not catalog data. Use `make test-db` to exercise the entire import and all profiles on a disposable snapshot.

`make down` stops the database and retains the volume. The Compose project is scoped to the absolute checkout path; moving it changes the project name. Use `make` rather than invoking Compose directly. The local helper creates `backend/.env.local` with two random secrets (owner and reader, in that order). `make migrate` generates `backend/.env.importer.local` for the importer and `backend/.env.app.local` for bookmarks. Keep these files private and restore the matching files if login fails. PostgreSQL does not change the password of an existing volume on restart. Do not reuse local credentials or Compose configuration for deployment.

## Local Supabase Auth

Auth is optional. Use Docker Compose 2.24+ and Node.js 22.19+. Start with `make up && make migrate` on a fresh checkout. Then run from the repository root:

```sh
make auth-up       # start the database if needed, provision auth, wait for GoTrue
curl -fsS http://127.0.0.1:9999/health
curl -fsS http://127.0.0.1:9999/settings
make test-auth     # independent disposable PostgreSQL and GoTrue, random loopback ports
make auth-down     # stop Auth only; make down stops both services without removing data
```

The pinned `supabase/gotrue` service listens on host loopback port 9999. There is no gateway or `/auth/v1` prefix. The browser uses the [standalone Auth client](../frontend/README.md#accounts) through Vite’s `/auth/` proxy. The Go API verifies GoTrue access tokens. [Bootstrap SQL](internal/database/auth.sql) provisions a dedicated `techstack_auth` login and the `auth` schema in the existing database. GoTrue runs its own migrations there. Do not manage its tables with Goose or grant the catalog reader or importer access.

`make auth-up` generates a private `backend/.env.auth.local` on first use. It contains the DB password, GoTrue secret and signing key. Keep this file with the matching local volume. Never commit, print or expose it to Vite. Docker administrators can inspect the container environment. This setup is for trusted local development only.

Access tokens use ES256, a 15-minute lifetime, issuer `http://127.0.0.1:9999` and audience `authenticated`. Public verification keys are available at `http://127.0.0.1:9999/.well-known/jwks.json`. Refresh tokens rotate. Logging out revokes refresh access; offline verification alone cannot revoke an already issued access token before expiry.

**Testing without providers:** `make test-auth` uses [disposable settings](internal/database/tests/auth.env) instead of the OAuth override. Only that instance allows automatic email confirmation. The test registers a random-password account, logs in, verifies the access token against JWKS, reads the user, refreshes and logs out, then checks that the session can no longer refresh. It also signs up two independent users, exercises all five private Go handlers, forces both users through a single app connection, checks direct RLS enforcement and verifies account deletion cascades only to its own bookmarks. The temporary project and its volume are removed on exit. The persistent cluster starts with registration and all providers disabled.

## Profile and bookmarks

For an existing schema 2 cluster, run `make migrate`, `make auth-up`, then restart `make dev-api`. No catalog reimport is needed. The local launcher detects the running Auth container **at startup**. With Auth off, public reads and probes still work; private requests without a bearer token return 401, and token verification is unavailable (503). Starting or stopping GoTrue does not reconfigure an already running API.

Send `Authorization: Bearer <access_token>` on each private request. The API verifies the ES256 signature using keys from the configured issuer, validates issuer, audience, role, expiry and UUID subject, and rejects anonymous users and recovery sessions. JWKS is fetched on demand and cached for five minutes. Verification failures return 401 with `WWW-Authenticate: Bearer`; inability to fetch required keys returns 503. All responses use `Cache-Control: no-store`.

| Method | Path | Result |
| --- | --- | --- |
| GET | `/api/v1/me` | Verified `id` and profile claims `email`, `name`, `avatarUrl` (empty when absent). Display metadata is not an authorization source. |
| GET | `/api/v1/me/bookmarks` | `{"slugs":["openai","stripe"]}` in slug order; published companies only. |
| PUT | `/api/v1/me/bookmarks/{slug}` | 204 even when saved already; 404 for an unknown or unpublished slug. |
| DELETE | `/api/v1/me/bookmarks/{slug}` | 204 even when absent. |
| POST | `/api/v1/me/bookmarks/merge` | JSON `{"slugs":["stripe","openai"]}`. Add published matches atomically, ignore unknowns and duplicates, return the full list. |

Merge accepts only `application/json` (415 otherwise), at most 64 KiB (413) and up to 500 valid slugs. Missing or extra fields, malformed JSON or invalid slugs return 400. An empty list leaves existing bookmarks untouched.

[Migration 3](internal/database/migrations/00003_app.sql) creates `app.bookmarks` with a composite primary key and forced RLS. [App bootstrap](internal/database/app.sql) enables writes only after GoTrue creates `auth.users` and the owner installs the cascading foreign key. `techstack_app` can select published company IDs/slugs and select, insert and delete bookmarks. The reader, importer and GoTrue logins cannot access `app`. The [store](internal/bookmarks/store.go) sets `app.user_id` transaction-locally from the verified subject and scopes queries to it. RLS protects against a missing SQL filter; the app credential is trusted to set this value and must never be given to clients.

### OAuth configuration

Register a separate development application with each provider. Use `http://127.0.0.1:5178` for the site and exactly `http://127.0.0.1:9999/callback` as the authorized redirect URI for **both** Google and GitHub. The callback belongs to GoTrue, not the frontend. Use the same host spelling throughout.

Create `backend/.env.oauth.local` with mode `0600`. Set only the provider(s) you need, supplying the real values locally. Do not store client secrets in the frontend. Allow first-time OAuth registration only after configuring a provider:

```dotenv
GOTRUE_DISABLE_SIGNUP=false
GOTRUE_EXTERNAL_GOOGLE_ENABLED=true
GOTRUE_EXTERNAL_GOOGLE_CLIENT_ID=<google-client-id>
GOTRUE_EXTERNAL_GOOGLE_SECRET=<google-client-secret>
GOTRUE_EXTERNAL_GITHUB_ENABLED=true
GOTRUE_EXTERNAL_GITHUB_CLIENT_ID=<github-client-id>
GOTRUE_EXTERNAL_GITHUB_SECRET=<github-client-secret>
```

Run `make auth-up` again to apply changes. If the API was started without Auth, restart `make dev-api`. Check `http://127.0.0.1:5178/auth/settings` and open [Sign in](http://127.0.0.1:5178/login). Test each configured provider with an allowed development account. Expect a redirect to the provider, then to GoTrue and finally to `/login` on the site. The frontend exchanges a PKCE code and returns to the catalog. Do not reuse this HTTP configuration or dev secrets in production.

`make test-auth-ui` requires `npm ci` in `frontend/` and Google Chrome. It starts its own PostgreSQL, GoTrue, Go API and Vite on temporary loopback ports. Playwright simulates provider availability, authorization and the PKCE code response using sessions issued by the disposable GoTrue. Refresh, logout, JWT verification, profile reads, bookmark writes and cross-account isolation run against real services. This does not test provider consent or the upstream OAuth callback.

## Catalog import

`make build-import` builds [import-catalog](cmd/import-catalog/). Run it from the repository root with `backend/bin/import-catalog --dry-run --dir frontend/src/app --research research` using `IMPORT_DATABASE_URL` and `PGPASSWORD` for the dedicated `techstack_importer` login. Without `--dry-run` the command **commits**. The local Make targets above supply credentials and `--research research` automatically. Omitting `--research` resolves the sibling `research/` directory; the base snapshot is never imported unfiltered. Do not pass CLI flags to Make. Use `make -s dry-run-import` or `make -s import-catalog` for JSON-only stdout.

- The input is a trusted, reviewed snapshot: `data/*.json`, `roles.json` and `featured.json`. [Validation](internal/importer/snapshot.go) runs before connecting. New companies need a stable `slug`. See the [identity and scope rules](docs/data-model.md#snapshot-validation-and-migration-boundary) before adding contexts or changing URLs.
- [Research import](internal/importer/research.go) checks the base and the research archive (`products/`, `supplement/`, `additional.json`) against the canonical categories in [catalog.json](../research/catalog.json) and the company, URL, scope and technology in [current.json](../research/current.json). Empty scope means a base summary, not a wildcard. Historical uses and unapproved mentions are skipped. An unmatched approval fails validation.
- **Before upgrading to schema 6, back up the database.** [Migration 6](internal/database/migrations/00006_current_stack.sql) deletes historical and retired evidence, prunes newly orphaned records and clears affected highlights. Down cannot restore deleted data. Run `make migrate`, `make dry-run-import`, then `make import-catalog` to refresh the reviewed ranks and new evidence. Future removals require a reviewed owner migration, not just omission from the input.
- [Migration 8](internal/database/migrations/00008_implementation_stack.sql) archives reviewed integration and template usages, not the evidence or its IDs. It skips drafts, active overrides and usages with additional sources. Only obsolete highlights for affected pairs are removed. Back up first and run migration and reviewed import together in a maintenance window: Reddit gets its replacement evidence on import. Down does not republish rejected claims or restore ranks; use the backup to revert editorial changes.
- Preview and apply run the same [merge](internal/importer/merge.sql) including deferred constraints. Each run takes a transaction-scoped advisory lock in one `SERIALIZABLE` transaction. A preview rolls back and does not reserve the database or freeze the files. Recheck the preview after changes or contention; do not edit the catalog concurrently.
- `mentions` counts input evidence rows. `changes` reports created, updated and unchanged logical records per entity, excluding records absent from the snapshot. Company metadata/order, source title/note, missing publication dates, highlight positions and display positions on source/category links may change. New usages are **published**. Existing usages, primary links and omitted records are not replaced or deleted. A conflict fails the whole import. On connection loss during commit, verify the result by previewing again.
- [Local writer grants](internal/database/importer.sql) are separate from the API and migration owner. They include base-table reads, limited inserts and column updates, not deletion or truncation. This is a trusted batch role: the merge enforces scope and publication checks, not row-level database policies. Do not expose the login to clients or use it as an editorial role.

## Runtime

- `make build-api` writes `backend/bin/api`. For direct execution, supply `DATABASE_URL` as a PostgreSQL URL using a dedicated reader, never the migration owner. `PGPASSWORD` is supported by pgx. For accounts, also set `APP_DATABASE_URL` with separate bookmark credentials and `AUTH_ISSUER` with the exact trusted issuer URL (HTTPS, or HTTP on loopback). JWKS comes from `/.well-known/jwks.json` under that issuer, never from a token. Omit both for catalog-only mode. `make dev-api` supplies the local settings. Override `HTTP_ADDR` with a loopback IP and port, e.g. `HTTP_ADDR=127.0.0.1:8090 make dev-api`.
- [OpenAPI](internal/transport/api/spec/api.yaml) defines the two catalog and five private routes. A malformed slug returns 400. Unknown or unpublished companies return 404. Temporary database failures return 503 and unexpected failures return 500. Errors use a JSON `message` without SQL or connection details.
- [Chi handlers](internal/transport/api/) use generated strict bindings. [Catalog reads](internal/catalog/) use sqlc and pgxpool. The four profile queries run in a read-only `REPEATABLE READ` transaction so the summary, categories, sources and applications share a snapshot. [Reader setup](internal/database/reader.sql) is local only: grant schema usage and SELECT on the five public projections, not underlying tables.
- Startup and `/readyz` check required columns and grants on all five views without loading catalog rows. They reject privileged accounts and unexpected access to catalog tables, including column-level grants. When accounts are enabled they also check app privileges, RLS and the Auth foreign key, without fetching JWKS. `/healthz` checks the process independently. Both return 200 when healthy. Readiness has a 1 s budget; API requests have 5 s. SIGINT and SIGTERM start graceful shutdown with a 12 s drain deadline.

## Generation and checks

Use Node.js 22.19+ for the JSON fixture and Orval. Install frontend dependencies with `npm --prefix frontend ci` before client generation or drift checks. The [Makefile](../Makefile) pins oapi-codegen, sqlc, Goose and tbls. `make tools` preinstalls all four; it is optional.

```sh
make gen        # gen-api (Go), gen-db (Go), gen-client (Orval React Query)
make gen-check  # compare generated bindings, without changing source files
make test-api   # go vet + unit and HTTP tests with the race detector; no DB
make test-db    # disposable PostgreSQL, migrations, fixture, reader and HTTP integration
make schema     # regenerate the ER diagram and field dictionary from a fresh DB
```

Keep `operationId` stable: Orval uses it to name client functions and hooks. Include regenerated files when changing the contract, migrations or queries.

`test-db` and `schema` use a separate `postgres:17-alpine` container with temporary storage on a random loopback port. No application database or local secrets are needed. `test-db` checks migration replay, integrity constraints, preview, import, replay with stable IDs, metadata and rank changes, conflicts and rollback, repeat provisioning of the reader and importer, disabled app writes without Auth, access restrictions and published profiles, then rolls back the schema. The migration requires `btree_gist` or permission to install it.

[Model and decisions](docs/data-model.md) · [ER diagram and dictionary](docs/schema/README.md) · [Migrations](internal/database/migrations/) · [Queries](internal/database/queries/) · [Integration checks](internal/database/tests/)
