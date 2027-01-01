# TechStack

TechStack is a directory of technologies that companies have publicly documented using. Search for a company, filter by one or more technologies, or open a company profile to see the sources behind each entry.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/techstack-dark.png">
  <img src="docs/images/techstack-light.png" alt="TechStack catalog showing search, filters, and the technology stacks of nine companies">
</picture>

For example, select **Rust** and **PostgreSQL** to find companies that use both. Open a profile and select a technology to see the engineering posts, repositories, or technical publications that mention it.

The catalog lists publicly available technologies, including paid services. Each [reviewed use](research/current.json) needs evidence that the company itself uses the technology to build or run a product. Examples for customers, integration guides and supported features alone do not qualify. A company’s own public tool can qualify when another product demonstrably uses it. It excludes supporting libraries, standard library modules, client SDKs, known past implementations, protocols, formats, algorithms and private tools. Public evidence is not a live inventory of everything a company runs.

## Project structure

- [Frontend](frontend/) — React and Vite application, catalog data, tests, and [performance audit](frontend/audit/README.md).
- [Backend](backend/) — [OpenAPI contract](backend/internal/transport/api/spec/api.yaml), [PostgreSQL model](backend/docs/data-model.md) and [generated schema](backend/docs/schema/README.md). The interactive catalog reads from the Go API. The static HTML build and the database import both use the same reviewed snapshot.

## Run locally

Start PostgreSQL and Go in the repository root (see [prerequisites](backend/README.md#local-development)):

```sh
make up
make migrate
make dry-run-import
make import-catalog  # after reviewing the preview
make dev-api
```

On subsequent starts with an up-to-date, populated volume, just run `make up` and `make dev-api`. Then in a second terminal:

```sh
cd frontend
npm ci
npm run dev -- --host 127.0.0.1 --port 5178
```

Open [the catalog](http://127.0.0.1:5178/) or go straight to [OpenAI’s profile](http://127.0.0.1:5178/company/openai/). Press `Ctrl+K` or `⌘K` to focus the search field.

[Local Supabase Auth](backend/README.md#local-supabase-auth) is optional. After `make migrate`, run `make auth-up` **before** `make dev-api` to enable the [profile and bookmarks API](backend/README.md#profile-and-bookmarks). The catalog is public. Guests can save companies in the browser. [Configure Google or GitHub](backend/README.md#oauth-configuration) to enable [sign-in](http://127.0.0.1:5178/login) and merge guest bookmarks into an account. New installations have all providers disabled.

`make test-auth` checks GoTrue and access control. `make test-auth-ui` runs Chrome against a disposable stack with two users. Both work without OAuth credentials; the browser test simulates the provider handoff.

## Delivery

[Production](https://techstack.dlgrv.com/) follows verified `main` commits. [Pull requests and pushes](.github/workflows/verify.yml) run on disposable GitHub-hosted VMs without production credentials. The same job builds Linux binaries and static assets. Only pushes to `main` upload release artifacts, identified by commit and run attempt. The host verifies both artifacts, stages the database changes against a restored snapshot and checks the API and site before completing the release. A green application check alone does not confirm deployment.

## Development

Vite proxies `/api/` to `127.0.0.1:8080`. Migrations alone leave a fresh database empty. `make down` stops PostgreSQL without deleting its data. `make test-db` checks the HTTP API against a separate PostgreSQL instance loaded from the catalog snapshot. See the [backend guide](backend/README.md) for prerequisites, endpoints and tests.

Use Node.js 22.19+ and install frontend dependencies first. `make gen-client` regenerates just the React Query client. With Go installed, `make gen` regenerates all API and database bindings; `make gen-check` checks them for drift.

See the [frontend guide](frontend/README.md) for build instructions, tests, and Liquid Glass maintenance.
