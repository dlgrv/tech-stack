# Frontend invariants

## Market cap

Refresh the USD snapshot and `marketCapDate` in [market-cap.ts](../frontend/src/app/market-cap.ts) together from the [CompaniesMarketCap CSV](https://companiesmarketcap.com/?download=csv). Use public market caps, not private valuations or acquisition prices. Google represents Alphabet. Sort descending with a stable sort so ties and unlisted companies retain catalog order.

| Catalog slug | Ticker |
| --- | --- |
| `google` | `GOOG` |
| `microsoft` | `MSFT` |
| `spacex` | `SPCX` |
| `anthropic` | `ANT` |
| `meta` | `META` |
| `netflix` | `NFLX` |
| `shopify` | `SHOP` |
| `alibaba` | `BABA` |
| `cloudflare` | `NET` |
| `spotify` | `SPOT` |
| `uber` | `UBER` |
| `airbnb` | `ABNB` |
| `datadog` | `DDOG` |
| `zai` | `2513.HK` |
| `reddit` | `RDDT` |
| `pinterest` | `PINS` |
| `minimax` | `0100.HK` |
| `dropbox` | `DBX` |
| `figma` | `FIG` |

## Auth and bookmarks

- In [bookmark storage](../frontend/src/app/bookmark-storage.ts), legacy strings are company **names** in both guest and pending lists. New entries use `{ slug }`. Unsaved edits belong only to the current tab’s guest view. Never import them.
- Reserve guest entries in `pending[userId]` before sending them. Use a separate per-account merge lock so slow imports do not block guest writes. Re-read pending entries inside the lock after any previous tab’s acknowledgement. A denied lock must never fall back to an unlocked write or import.
- Token rotation invalidates [verified access](../frontend/src/app/auth.ts) immediately. Recheck it inside the storage lock before reserving entries. Only `/api/v1/me` can verify the new token. If a merge completed during rotation, acknowledge the confirmed entries but discard the stale response list.
- Queue the [bookmark state](../frontend/src/app/bookmarks.ts) requested at click time. For the same verified owner, refresh behind queued clicks after every successful `/me`. Discard the queue on logout or account change. Confirm the owner before showing a failure; never replay a mutation with an unknown outcome.

## Catalog and profiles

- The product search bundle includes only product names, not application records or research inputs. Build icons offline from pinned sets and checked-in assets. Map families explicitly: Apple’s UIKit is not the UIkit web framework.
- Repeated applications keep independent citations. When a control disappears, restore focus to the selected evidence tab or a surviving product control. Reset stale product, search and technology selections when refreshed data no longer supports them.

## Public pages and SEO

The [static build](../frontend/scripts/seo/build.mjs) uses the same review rules as the database import, without a live API. Before React mounts, render controls for layout but expose only working links. The static and client [metadata](../frontend/src/app/metadata.ts) must describe the same pages. The directory’s `ItemList` follows the default market-cap order, not API order or visitor filters.

Keep the parsed HTML and metadata during slow requests or temporary failures only when the route matches the original canonical URL. Never carry another page’s snapshot, canonical, JSON-LD or `noindex` across navigation or an SPA fallback. A confirmed missing profile drops the snapshot and gets `noindex`.

## UI kit and toasts

- Keep React and its scheduler in a shared chunk. Otherwise import order can make the SDK and Liquid Glass chunks depend on each other before React initializes. The production build rejects chunk cycles.
- The dark UI and the static directory without JavaScript share the `dark-palette` utility. Keep `color-scheme` native in both selectors: icon contrast tests load the raw tokens without Tailwind.

- Keep nonvisual SDK utilities independent of React and CSS. Overlay metrics can be zero during static rendering because overlays never open there. Keep radio selectors inside the tabs adapter: `GlassTabs` exposes no item refs. Use `data-closed` for dialog exit styles because the window and backdrop can lose `data-ending-style` independently before unmount.
- Vite applies [Liquid Glass patches](../frontend/patches/liquid-glass/) in memory. Keep vendored files unchanged. Preserve the last frame under a modal and redraw on reactivation. In quick mode, menu items follow the closing shape rather than replaying the opening animation backwards.
- Dismiss a [toast](../frontend/src/ui/toast.tsx) only if both `id` and `scope` match. Another owner may have reused the slot. The `glass-toast` patch supplies the localized accessible label for the close button.
