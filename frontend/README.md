# TechStack frontend

Run the following commands from `frontend/`.

## Quality checks

Use Node 22.22.2 or newer in the 22.x line and run `npm ci` before checking a checkout. `npm run quality` is the CI gate: it checks Orval output, types and UI contracts, ESLint, Oxlint, Stylelint, source policy, unused code (Knip), duplicates (jscpd) and formatting. Warnings fail lint. Run `npm run format` to apply ESLint fixes, Oxfmt for scripts and Prettier for CSS, HTML, translations and configuration. Review the diff, especially side-effect imports. Run `npm test` and the browser suites separately.

Keep rationale in [frontend invariants](../docs/frontend.md), not comments or suppression directives. This applies to owned frontend sources, tests, scripts, configuration and added patch lines. Do not edit third-party sources, licenses, generated clients or data snapshots to satisfy the formatters.

## Run locally

Start the [Go API with a populated PostgreSQL database](../backend/README.md#local-development) in a separate terminal. Vite dev and preview proxy `/api/` to `http://127.0.0.1:8080`. For deployment, route `/api/` to Go on the same origin before serving static pages. See [public pages](#public-pages) for the HTML routes.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5178
```

Open [the catalog](http://127.0.0.1:5178/) or go straight to [OpenAI’s profile](http://127.0.0.1:5178/company/openai/). Press `Ctrl+K` or `⌘K` to focus the search field.

### Accounts

The public catalog and guest bookmarks work without Auth. For [Google or GitHub](../backend/README.md#oauth-configuration), start GoTrue **before** the Go API and use `http://127.0.0.1:5178` consistently. Open **Sign in** in the header or visit [the sign-in page](http://127.0.0.1:5178/login). The browser checks `/auth/settings` before starting OAuth. Vite forwards `/auth/` to `http://127.0.0.1:9999/`, stripping the prefix. There is no Supabase gateway, anon key or frontend secret.

[Auth client](src/lib/auth.ts) uses `@supabase/auth-js` with PKCE. The provider redirects to GoTrue, which returns a single-use code to `/login`. The browser clears the callback URL, exchanges the code and automatically refreshes the session. PKCE verifiers are tab-local. The SDK session in `techstack.auth` persists across reloads and tabs; provider tokens are excluded. Like any browser storage, this is readable by JavaScript on the origin. Use a dedicated trusted origin, HTTPS and a restrictive content security policy for deployment. Do not log callback query strings or Authorization headers.

[Session state](src/app/auth.ts) uses the verified `/api/v1/me` response, not local profile fields. Profile and bookmark requests bypass the shared public query cache. **Log out** clears the browser session across tabs and requests server revocation for this device, not other devices.

## Project structure

- [`src/app/`](src/app/) contains the entry point, catalog data, search rules, and navigation. Views import interactive components from `../ui`.
- [`src/ui/`](src/ui/) defines the public component API in [`index.ts`](src/ui/index.ts), along with themes, styles, and behavior. This is the only application layer that imports Liquid Glass and UI SDK directly.
- [`src/vendor/liquid-glass/`](src/vendor/liquid-glass/) contains unmodified source files from [Liquid Glass at commit `64e8148`](https://github.com/bilalgursen/liquid-glass/tree/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/src/components/liquid-glass). The upstream code is licensed under the [MIT License](src/vendor/liquid-glass/LICENSE), © 2026 Bilal Abdullah Gürşen. The build also includes the license at `dist/liquid-glass.LICENSE.txt`.

## API client

[Orval](https://orval.dev/) reads the shared [OpenAPI contract](../backend/internal/transport/api/spec/api.yaml) and generates [TypeScript types, Fetch requests, query keys, and TanStack Query hooks](src/lib/api/generated/catalog.ts). Run `npm run gen:api` after changing the contract or [generator settings](orval.config.ts). Never edit the output manually. Use `npm run gen:api -- --outdated` to check for drift without writing files.

`useListCompanies()` fetches one list with roles and source counts. The [catalog index](src/app/catalog.ts) supports local search, filters, previews and sorting without extra requests. Sources and detailed applications load separately with `useGetCompany(slug)`. Pressing a card starts prefetch with the same generated query key as the dialog. A direct link starts the profile independently of the list.

[Query functions](src/app/queries.ts) use generated Fetch requests with cancellation, a 10-second deadline per attempt and response checks before caching. Queries stay fresh for 5 minutes and unused entries are collected after 15 minutes. Transient failures retry once; a missing profile has a separate state. The browser never imports `data/*.json`, `roles.json`, `featured.json` or the [research inputs](../research/). To publish changes to these files, follow the [import instructions](../backend/README.md#catalog-import) and rebuild the frontend from the same revision.

## Public pages

`npm run build` requires Node 22.22.2+ and the Go version in [go.mod](../backend/go.mod). [The build script](scripts/seo/build.mjs) runs the [catalog exporter](../backend/cmd/export-catalog/) without database credentials. It writes English HTML for `/` and `/company/<slug>/`, using the same reviewed data as the API. Both people and crawlers get the same HTML, including links from each technology list to supporting documents. React replaces this content with the interactive application and updates the [page metadata](src/app/metadata.ts) on navigation and language changes. The Russian UI uses the same URLs; it is not a separate set of indexed pages.

Serve `dist/` at the site root. Keep `/api/` and `/auth/` proxies separate. Replace the generic SPA fallback with the [public nginx locations](nginx-public.conf) inside `server {}`. The snippet is configuration, **not** part of `dist/`; install it separately. Do not keep a second `location /` or an `error_page 404` pointing to the catalog. See the [test server](tests/nginx.conf) for the static part. If TLS terminates upstream, ensure redirects preserve the public HTTPS origin (for example, `absolute_redirect off;` for relative redirects).

The explicit profile file lookup avoids redirect loops from internal `index` requests. Preserve OAuth query strings on `/login` and avoid logging them. Return a real HTTP 404 on unknown company paths, rather than the catalog HTML. Keep HTML and discovery files revalidatable, and return the appropriate MIME types for XML and plain text.

After a release, run both checks from this directory:

```sh
APP_URL=https://techstack.dlgrv.com/ npm run test:seo:routes
APP_URL=https://techstack.dlgrv.com/ npm run test:seo
```

The route check exercises HTTP status codes and redirects without following them. The second check compares HTML, metadata and source links with the API before and after JavaScript runs. It simulates failures in Chrome only, verifying that direct visits retain their static content on a temporary outage and drop it on a confirmed missing profile.

Submit `https://techstack.dlgrv.com/sitemap.xml` in Google Search Console, Bing Webmaster Tools and Yandex Webmaster. Inspect a profile’s rendered content and selected canonical. Verify that search crawlers such as OAI-SearchBot are not blocked at the CDN. `llms.txt` is an optional directory, not an indexing requirement or a guarantee of citations. Track search impressions, referrals and actual linked answers separately.

## How it works

### Search and navigation

The catalog, filter dialog and company profiles use UI SDK’s `matchRanges` for substring searches across names and aliases. For example, `go` matches both `Go` and `Google`, and `gola` matches `Go` via `golang`. Selected technology filters are exact: a company must use **all** selected technologies. React manages local UI state.

Company cards and the copy action use `/company/openai/`-style URLs. Wouter still recognizes legacy links such as `#company/openai`. Closing a profile opened from the catalog goes back one history entry. Closing a direct link returns to the catalog, preserving the query string.

### Localization

[i18next and react-i18next](src/i18n/index.ts) load all supported languages at startup. Switching languages preserves filters and open profiles, updates `html.lang` and syncs `techstack.language` across tabs. Use semantic keys in `common`, `catalog`, `profile`, `account` or `ui` instead of comparing language codes in components.

To add a language:

1. Add the five [dictionaries](src/i18n/locales/) including `common.nativeName` and the locale’s cardinal plural forms. Register the bundle in [resources.ts](src/i18n/resources.ts).
2. Register the same tag in [locales.json](../research/translations/locales.json) and translate [catalog data](../research/translations/). Keep purpose keys (`company/purpose`, optionally `/tech_key`), component keys (`company/component_key`) and editorial note URLs stable. Leave `shared` names as-is. Derived notes use the translated components.
3. Run `npm test` in `frontend` to check message keys, interpolation variables, plurals and locale agreement. From the repository root, run `make dry-run-import` before `make import-catalog`. The API returns additional fields under `translations[locale]`; missing or shared fields fall back to their English base individually. No schema change is needed for a new locale.

### Design tokens

Keep breakpoints, palettes, spacing, typography, motion and component sizes in [tokens.css](src/ui/tokens.css). Use `var()` in styles and `theme()` in media queries. For JavaScript consumers, expose a scalar through [uiMetrics](src/ui/metrics.ts) with the expected unit. The dark palette applies to both the interactive app and the static directory without JavaScript.

Use a 4px spacing grid, with 2px steps up to 16px for compact controls. Prefer the nearest existing step. Keep exceptional optical adjustments on the component token, not in the shared scale. Use `--focus-clearance` to reserve space for the focus ring in scrollable panels.

`npm run quality` checks literal design values with Stylelint and ESLint. Keep layout math, runtime measurements and logo proportions local. Name nonvisual limits and timeouts in the module that owns the behavior rather than putting them in CSS. `npm test` checks references to custom properties and the CSS-to-JavaScript unit contract.

### Themes and bookmarks

UI SDK’s `createColorScheme` and `usePreference` track the selected theme and the system color scheme. A short script in [`index.html`](index.html) applies the palette before React loads.

`createLocalStorage` keeps guest bookmarks (`techstack.saved`) and theme (`techstack.theme`) in sync across tabs. [Bookmark storage](src/app/bookmark-storage.ts) stores new entries as `{ slug }` and reads legacy strings as names, so a slug cannot accidentally select another company with that name. If the browser blocks writes, a notice explains that guest changes last only until reload. These temporary edits stay in the guest view of that tab, survive updates from other tabs and do not enter account imports.

On sign-in, guest entries are reserved for the verified user in `{ guest, pending }` before any import. Only the owner can retry a reserved import. With Web Locks, tabs serialize the read, merge and acknowledgement per account. Without Web Locks, only actions in the same tab are serialized; simultaneous tabs can repeat an import. If reservation itself fails, nothing is sent and the original guest entries remain unclaimed.

[Bookmark actions](src/app/bookmarks.ts) queue the requested state at click time. A background refresh cannot invert it. The queue waits for `/me` when the session token rotates and is discarded on logout or account change. The server list stays in memory and is refreshed on focus and after re-verification. The API confirms changes before the UI shows success.

### Components

- **Cards and links:** Company cards use a UI SDK `Button` for the main action. After 150 ms of waiting, the catalog shows five rows of placeholders with one shared CSS shimmer. Only the contents crossfade when data arrives; card frames stay still. Reduced motion skips both effects. The `.stretched` Wouter link sits alongside the bookmark and preview controls rather than wrapping them. Links use `Button` with `render={<a ... />}`. Neither cards nor preview triggers need their own canvas.
- **Controls:** Filters, categories, and bookmarks use `Toggle`. Other actions use `Button`, and fields use `Input` and `FieldLabel`. `useShortcut` handles the search shortcuts and `⌘.` to close a dialog. Heading counters use `GlassCounter` without WebGL.
- **Dialogs:** [`modal.tsx`](src/ui/modal.tsx) uses `GlassDialog` and `GlassDialogClose` with UI SDK’s `DialogContent`. The opaque panel needs no canvas. Glass buttons sample only the contents of the dialog, so the page behind it does not show through.
- **Previews and notifications:** In [`popover.tsx`](src/ui/popover.tsx), a lightweight UI SDK trigger opens a `GlassCard` with a title, description, and action. Toasts use `gather={false}` to avoid distorting the page.

## Maintaining Liquid Glass

TechStack imports Button, Tabs, Input, Dropdown Menu, Toast, Card, Counter, and parts of Dialog and Popover, along with their dependencies. Importing the upstream `index.ts` would require the full component set.

The [Vite plugin](vite.config.ts) applies [local patches](patches/liquid-glass/) in memory before TypeScript processing in both development and production. It never rewrites the vendored files. Imports outside Vite use the original, unpatched code.

| Patch | Purpose |
| --- | --- |
| [`engine.ts.patch`](patches/liquid-glass/engine.ts.patch) | Pause redraws inside `inert` regions and refresh them when they become active. Reduce reflection and dialog setup costs. Under reduced motion, skip reflection fades and pointer tracking redraws, including when the preference changes. |
| [`glass-counter.tsx.patch`](patches/liquid-glass/glass-counter.tsx.patch) | Finish an in-progress roll on the next frame when the user enables reduced motion. |
| [`glass-lens.tsx.patch`](patches/liquid-glass/glass-lens.tsx.patch) | Recheck the motion preference before a delayed press starts the highlight animation. |
| [`dom-snapshot.ts.patch`](patches/liquid-glass/dom-snapshot.ts.patch) | Allow snapshot reuse after CSS animations finish. Measure font bounds with a Latin sample so the probe alone cannot trigger an extended Latin font download. |
| [`glass-layer.tsx.patch`](patches/liquid-glass/glass-layer.tsx.patch) | Ignore unrelated scroll events and excluded layers. Unless `backdrop` is explicit, limit refraction and reflections to the nearest `[data-glass-scope]`, falling back to the page. |
| [`glass-popup.tsx.patch`](patches/liquid-glass/glass-popup.tsx.patch) | Respond to theme changes, ignore unrelated scrolling, and close menus in `quick` mode without replaying every animation frame in reverse. |
| [`glass-toast.tsx.patch`](patches/liquid-glass/glass-toast.tsx.patch) | Use the current UI language for the accessible name of each toast’s close button. |

### Add or update a component

1. Check whether the component is already present. For a new component, copy the source file and any missing local dependencies from the pinned upstream revision.
2. When upgrading, take all required files and the root `LICENSE` from the same revision. To inspect a file before replacing it, extract it to a temporary location:

   ```sh
   revision=64e81488d06060c6e5d3a4625a25d8fcf31afc0b
   git -C /path/to/liquid-glass show "$revision:src/components/liquid-glass/glass-button.tsx" > /tmp/glass-button.tsx
   ```

3. Review the changes and update [`liquid-glass.lock.json`](src/vendor/liquid-glass.lock.json) with the full commit SHA and the SHA-256 checksum of each original file (`shasum -a 256`).
4. Check whether each patch is still necessary. Restart Vite if you add or remove a patch, then run the checks below.

## Checks

| Command | What it checks |
| --- | --- |
| `npm test` | Catalog data, module boundaries, upstream file integrity, whether the app uses every vendored module, and types after patching. |
| `npm run build` | Type-checks the original sources and builds the production app with patches applied, public HTML and discovery files. |
| `npm run test:seo` | Checks a production build served by `npm run preview -- --host 127.0.0.1 --port 5178` against the public API in Chrome with and without JavaScript. |
| `npm run test:seo:routes` | Checks the static server, not Vite. Defaults to nginx at `http://127.0.0.1:5179/` as configured in [CI](../.github/workflows/verify.yml). |
| `npm run test:ui` | Tests Google Chrome against Vite and the Go API loaded with the current snapshot, then checks delayed, failed and malformed responses using intercepted requests. Default URL: `http://127.0.0.1:5178/`. |

From the repository root, `make test-auth-ui` checks sign-in and bookmark synchronization against a [disposable stack](../backend/README.md#oauth-configuration) with a simulated OAuth provider and real GoTrue sessions.

The UI suite checks English and Russian layouts at 320 CSS pixels, with 200% text and with custom text spacing. It also exercises both motion preferences and switching to reduced motion while the result counter is rolling.

For `npm run test:ui`, set `APP_URL` to test another loopback server (`127.0.0.1`, `localhost` or `[::1]`), `CSS_ONLY=1` to disable WebGL2, or `REDUCED_MOTION=1` to emulate a preference for reduced motion.

See the [performance audit](audit/README.md) for benchmark results, methodology, and limitations.
