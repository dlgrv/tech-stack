# TechStack

TechStack is a directory of technologies that companies have publicly documented using. Search for a company, filter by one or more technologies, or open a company profile to see the sources behind each entry.

For example, select **Rust** and **PostgreSQL** to find companies that use both. Open a profile and select a technology to see the engineering posts, repositories, or technical publications that mention it.

A source may describe just one product or an earlier version of a system. The catalog is a collection of documented examples, not a live inventory of everything a company runs.

## Run locally

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5178
```

Open [the catalog](http://127.0.0.1:5178/) or go straight to [OpenAI’s profile](http://127.0.0.1:5178/#company/openai). Press `Ctrl+K` or `⌘K` to focus the search field.

## Project structure

- [`src/app/`](src/app/) contains the entry point, catalog data, search rules, and navigation. Views import interactive components from `../ui`.
- [`src/ui/`](src/ui/) defines the public component API in [`index.ts`](src/ui/index.ts), along with themes, styles, and behavior. This is the only application layer that imports Liquid Glass and UI SDK directly.
- [`src/vendor/liquid-glass/`](src/vendor/liquid-glass/) contains unmodified source files from [Liquid Glass at commit `64e8148`](https://github.com/bilalgursen/liquid-glass/tree/64e81488d06060c6e5d3a4625a25d8fcf31afc0b/src/components/liquid-glass). The upstream code is licensed under the [MIT License](src/vendor/liquid-glass/LICENSE), © 2026 Bilal Abdullah Gürşen. The build also includes the license at `dist/liquid-glass.LICENSE.txt`.

## How it works

### Search and navigation

The catalog and filter dialog use UI SDK’s `matchRanges` for text matching. The app handles aliases, exact matches for terms such as `Go`, and the rule that a company must match **all** selected technologies. React manages local UI state.

Company profiles use Wouter’s `useLocationProperty` and `navigate`. The browser adapter preserves links such as `#company/openai`, whereas the hash adapter inserts a `/` after `#`. Closing a profile opened from the catalog goes back one history entry. Closing a direct link removes only the URL fragment.

### Themes and bookmarks

UI SDK’s `createColorScheme` and `usePreference` track the selected theme and the system color scheme. A short script in [`index.html`](index.html) applies the palette before React loads.

`createLocalStorage` keeps `techstack.theme` and `techstack.saved` in sync across tabs without changing the storage format. If the browser blocks writes, changes stay in memory until the page reloads.

### Components

- **Cards and links:** Company cards use a UI SDK `Button` for the main action and Liquid Glass’s `data-glass-in` for the entrance animation. The `.stretched` button sits alongside the bookmark and preview controls rather than wrapping them. Links use `Button` with `render={<a ... />}`. Neither cards nor preview triggers need their own canvas.
- **Controls:** Filters, categories, and bookmarks use `Toggle`. Other actions use `Button`, and fields use `Input` and `FieldLabel`. `useShortcut` handles the search shortcuts and `⌘.` to close a dialog. Heading counters use `GlassCounter` without WebGL.
- **Dialogs:** [`modal.tsx`](src/ui/modal.tsx) uses `GlassDialog` and `GlassDialogClose` with UI SDK’s `DialogContent`. The opaque panel needs no canvas. Glass buttons sample only the contents of the dialog, so the page behind it does not show through.
- **Previews and notifications:** In [`popover.tsx`](src/ui/popover.tsx), a lightweight UI SDK trigger opens a `GlassCard` with a title, description, and action. Toasts use `gather={false}` to avoid distorting the page.

## Maintaining Liquid Glass

TechStack imports Button, Tabs, Input, Dropdown Menu, Toast, Card, Counter, and parts of Dialog and Popover, along with their dependencies. Importing the upstream `index.ts` would require the full component set.

The [Vite plugin](vite.config.ts) applies [local patches](patches/liquid-glass/) in memory before TypeScript processing in both development and production. It never rewrites the vendored files. Imports outside Vite use the original, unpatched code.

| Patch | Purpose |
| --- | --- |
| [`engine.ts.patch`](patches/liquid-glass/engine.ts.patch) | Pause redraws of glass inside `inert` regions and refresh them when they become active. Reduce the cost of reading reflections and drawing the first dialog frame. |
| [`dom-snapshot.ts.patch`](patches/liquid-glass/dom-snapshot.ts.patch) | Allow snapshot reuse after CSS animations finish. |
| [`glass-layer.tsx.patch`](patches/liquid-glass/glass-layer.tsx.patch) | Ignore unrelated scroll events and excluded layers. Unless `backdrop` is explicit, limit refraction and reflections to the nearest `[data-glass-scope]`, falling back to the page. |
| [`glass-popup.tsx.patch`](patches/liquid-glass/glass-popup.tsx.patch) | Respond to theme changes, ignore unrelated scrolling, and close menus in `quick` mode without replaying every animation frame in reverse. |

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
| `npm run build` | Type-checks the original sources and builds the production app with patches applied. |
| `npm run test:ui` | Runs browser tests in Google Chrome against a running server. The default URL is `http://127.0.0.1:5178/`. |

Set `APP_URL` to test another server, `CSS_ONLY=1` to disable WebGL2, or `REDUCED_MOTION=1` to emulate a preference for reduced motion.

See the [performance audit](audit/README.md) for benchmark results, methodology, and limitations.
