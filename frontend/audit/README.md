# TechStack performance audit

## Catalog startup and rendering (34 companies)

Compared with `cb53033`, the static directory and React now leave the first three cards at the browser default and mark later logos `loading="lazy"`. Liquid Glass measures font bounds without requesting extended Latin just for its sample. Technology previews calculate their contents on open. With the current data, the [development probe](probes.mjs) counted 169 triggers and zero preview renders on load, then one preview render on hover.

Local production builds, headless Chrome 159, English, DPR 2, three fresh processes per build and configuration. Values are medians. The mobile probe used touch emulation at 390 × 844, not a physical phone. It sampled 850 ms after the catalog links and fonts were ready. The desktop benchmark used 1440 × 900, a 1,100 ms wait and alternating builds (AB, BA, AB).

| Metric | Before | After |
| --- | ---: | ---: |
| Mobile icon resource entries before scrolling | 90 | 38 |
| Mobile encoded bodies, WebGL / CSS only, kB | 665 / 583 | 482 / 482 |
| Mobile WebGL, first interactive catalog link in DOM, ms | 152 | 126 |
| Mobile WebGL, local LCP, ms | 140 | 120 |
| Desktop WebGL, first interactive catalog link in DOM, ms | 172 | 159 |
| Desktop WebGL, main-thread work across 14 scenarios, ms | 1,620 | 1,658 |
| All JS assets, gzip level 9, bytes | 341,600 | 341,683 |
| Lighthouse mobile performance score | 84 | 84 |
| Lighthouse simulated LCP, s | 4.48 | 4.54 |
| Lighthouse CLS | 0 | 0 |

Encoded bodies sum `encodedBodySize` across navigation and resource entries, not network traffic. Browsers choose how far ahead to fetch. In a separate mobile WebGL check, scrolling 600 px down and back increased icon entries from 38 to 49. The longest rAF interval was 16.8 ms on both builds, although main-thread work in the mobile scroll scenario rose from 72 to 91 ms. Desktop totals overlapped (1,574–1,624 vs. 1,505–1,668 ms). These runs show less upfront loading, not faster interactions. Local paint and Event Timing samples are not field Core Web Vitals.

For a separate scaling check we repeated the 34 records with unique slugs, intercepted the catalog response and measured time to all card links in the DOM, not paint. At 1,000 cards with WebGL disabled, deferring previews alone reduced the median from 463 to 435 ms and sampled V8 heap from 172 to 156 MiB (three runs per variant, no forced GC). At 5,000 cards a single run took 1.57 s and sampled process-tree RSS reached 2.6 GiB, so we stopped before mounting 10,000. With 10,000 synthetic records in Node 22 without React or DOM, indexing took 2.5 ms and searching companies for `react` took 10.5 ms (seven-run medians). Limit mounted cards before scaling to thousands.

## UI SDK controls and Wouter navigation

We compared the production build that already used upstream Liquid Glass with the build that added UI SDK controls, GlassCounter, and Wouter. Each build ran three times in separate headless Chrome 159 processes with WebGL2 at 1440 × 900 CSS pixels and a device pixel ratio (DPR) of 2.

Historical results in execution order: [before 1](sdk-before1.json), [after 1](sdk-after1.json), [after 2](sdk-after2.json), [before 2](sdk-before2.json), [before 3](sdk-before3.json), [after 3](sdk-after3.json).

| Metric | Before | After |
| --- | ---: | ---: |
| JS + CSS, gzipped (kB) | 275.0 | 279.1 |
| First contentful paint (FCP), ms | 108 | 128 |
| Main-thread time across 14 scenarios, ms | 960.2 | 951.3 |
| Open profile, ms | 58.4 | 57.5 |
| Close profile, ms | 59.5 | 64.3 |
| Sort menu, ms | 86.8 | 103.8 |
| Catalog search, ms | 172.3 | 188.5 |
| Switch to list view, ms | 59.8 | 78.4 |
| Search within filters, ms | 62.0 | 71.1 |
| Longest requestAnimationFrame (rAF) interval when opening a profile, ms | 16.8 | 16.8 |

Timings are medians. Action rows report main-thread work during each observation window (`TaskDuration`), not response latency. Total work per run ranged from 821 to 978 ms before and 920 to 1005 ms after, so the data does not establish a speedup. FCP was higher in all three new runs.

The DOM grew from 510 to 537 elements. The number of glass surfaces ready at load stayed at five. Cards and preview triggers have no dedicated canvases. [React counters in development](probes-sdk.json) recorded no `Card` or `TechTile` calls and no DOM card replacements when opening a profile, switching between grid and list, or typing in the filters. See the [current development probe instructions](#reproduce-the-measurements) to repeat the check.

## Earlier migration to upstream Liquid Glass

Both builds in this comparison predate the UI SDK and Wouter changes above. The current dialog is opaque, so the older measurements of a glass panel do not describe the current dialog.

`src/app` uses `src/ui`. The upstream modules live in `src/vendor/liquid-glass` and local engine changes in `patches/liquid-glass`. See the [pinned version and patch descriptions](../README.md). The migration omitted `halfBackdrop` because nothing used it anymore.

Each production build ran three times in separate headless Chrome 159 processes with WebGL2 at 1440 × 900 and DPR 2. Raw results in execution order: [old1](paired-old1.json), [new1](paired-new1.json), [new2](paired-new2.json), [old2](paired-old2.json), [old3](paired-old3.json), [new3](paired-new3.json).

| Metric, median (ms) | Before | After |
| --- | ---: | ---: |
| First contentful paint (FCP) | 112 | 148 |
| Main-thread time across 14 scenarios (sum of TaskDuration per run) | 937 | 851 |
| Hover over a technology | 99.3 | 107.1 |
| Open profile | 68.1 | 66.6 |
| Scroll within profile | 51.3 | 41.1 |
| Close profile | 72.7 | 62.2 |
| Search | 180.6 | 159.9 |

Main-thread time is not response latency. The median longest rAF interval when opening a profile was 16.8 ms in both builds. At the start of the idle period, median WebGL calls increased from 1 to 7 over 700 ms. Vite reported about 2 kB more gzipped JS and CSS. The sample was small, and the ranges overlapped for both FCP (108–140 vs. 108–176 ms) and total main-thread time (768–997 vs. 789–1002 ms). These results do not establish a speedup or slowdown for users.

## Original audit environment

The original tests ran locally in headless Chrome 159.0.8154.113 on an Apple M5 Pro, using WebGL2 through ANGLE Metal at 1440 × 900 CSS pixels and DPR 2. The baseline rAF interval was about 16.7 ms. These were not physical display recordings, GPU timings, field INP measurements, or 120 Hz tests. Diagnostic variants initially ran only in test tabs. The P0/P1 changes below were then applied to the app.

## Initial optimizations

- The filter dialog owns its search query. Stable handlers and memoization let React skip unchanged cards and technologies. Removing the layout and saved-only flag from the container key allowed grid and list views to reuse DOM nodes without replaying entrance animations.
- The engine reused snapshots after CSS animations finished, kept the dialog backdrop when its contents scrolled, and skipped redraws of visible elements inside `inert` regions. It applied pending updates when those regions became active again. Dialog buttons skipped reflection comparisons on the first frame.
- At DPR 2, the heavily blurred dialog backdrop used one sample per CSS pixel. Final glass and edge resolution, text, and the opening spring animation (260 ms, peak scale 1.094) stayed unchanged.

### Visual and functional checks

We compared element crops from two production builds in Chrome at 1440 × 900 after animations settled. The PostgreSQL preview was identical at DPR 1 and 2. The OpenAI profile was identical at DPR 1. At DPR 2, its mean absolute RGB difference was 0.028 out of 255. Only 4 of 1,890,360 pixels differed by more than 5 in any channel. This compared two static states, not every animation frame.

Back and forward navigation worked. During 20 pointer moves, the Filters button behind the profile made 0 copies to its output canvas instead of 18. After the profile closed, copies returned to 18–19.

## Results after the initial optimizations

Nine complete runs covered three modes, three runs per mode, and 14 scenarios per run. Each run used a separate Chrome process. Timing columns show median Chrome DevTools Protocol (CDP) `TaskDuration` in milliseconds, not response time. The last column shows median WebGL draw calls, not frames, in the optimized production build. Data: [after](comparison-after.json) and [before](comparison.json). Run `node audit/aggregate.mjs --optimized` to aggregate `after-*.json`.

| Scenario | Prod before | Prod after | Dev after | Prod CSS after | WebGL calls after |
|---|---:|---:|---:|---:|---:|
| Idle | 6 | 11 | 11 | 7 | 1 |
| Scroll catalog | 36 | 51 | 58 | 15 | 42 |
| Technology preview | 67 | 89 | 82 | 55 | 166 |
| First profile open | 107 | 76 | 89 | 35 | 24 |
| Move pointer with profile open | 27 | 32 | 29 | 12 | 105 |
| Scroll within profile | 61 | 41 | 46 | 24 | 40 |
| Close profile | 45 | 53 | 58 | 22 | 196 |
| Reopen profile | 62 | 37 | 49 | 24 | 35 |
| Sort | 53 | 69 | 67 | 23 | 164 |
| Search catalog | 144 | 150 | 257 | 109 | 200 |
| List view | 56 | 48 | 67 | 22 | 118 |
| Grid view | 39 | 42 | 58 | 21 | 77 |
| Search within filters | 90 | 66 | 86 | 40 | 11 |
| Save company | 51 | 56 | 69 | 35 | 163 |

- **First profile open:** The longest rAF intervals in production dropped from 33/33/33 to 17/17/17 ms. The new development build also recorded 17/17/17 ms. The median maximum Event Timing duration in production stayed at 40 ms. Smoother frames did not imply a faster initial click response. Draw calls fell from 253 to 24 on open and from 276 to 105 during pointer movement.
- **Other scenarios:** The production preview recorded 33/17/33 ms intervals. In every other scenario across all three modes, the longest intervals rounded to 17 ms. No tasks lasted 50 ms or longer. The results do not show faster catalog search, scrolling, or sorting. Closing the dialog took more work as deferred updates resumed. Runs took place at different times, and even idle load varied, so small differences may not persist.
- **Independent rAF check:** Without CDP or WebGL interception, we ran each saved build in three fresh Chrome processes in the order before/after/after/before/before/after. Preview intervals were 17/17/17 ms for both builds. Profile intervals were 33/33/50 ms before and 17/17/17 ms after. The preview frame drop was inconsistent; the profile improvement repeated. These runs are excluded from the main medians.
- **[Follow-up React diagnostics](probes-after.json):** After validating the counters at load, we recorded zero `Card` and `TechTile` calls on profile open, view changes, and typing `Rust` in filters. No cards detached on view changes. Searching for `OpenAI` updated one card and detached 12, as expected. Two scrolls over the first 250 px made 7 and 6 `drawDom` calls instead of 93 each, with CSS animations still enabled.

## Baseline before optimization

Each mode ran three complete passes. The first three numeric columns show median **total main-thread task time** in milliseconds (CDP `TaskDuration`), not click latency or frame duration. Compare modes within a row. Observation windows include pauses. The CSS mode used the same production build with WebGL2 unavailable; standard CSS effects, animations, and React remained active.

| Scenario | Dev | Production | Production CSS | Production window (ms) |
|---|---:|---:|---:|---:|
| Idle | 6 | 6 | 5 | 701 |
| Scroll catalog | 38 | 36 | 11 | 997 |
| Technology preview | 70 | 67 | 49 | 589 |
| First profile open | 161 | 107 | 36 | 541 |
| Move pointer with profile open | 31 | 27 | 10 | 704 |
| Scroll within profile | 75 | 61 | 20 | 981 |
| Close profile | 68 | 45 | 24 | 396 |
| Reopen profile | 84 | 62 | 26 | 526 |
| Sort menu | 66 | 53 | 21 | 599 |
| Search: Rust and four backspaces | 236 | 144 | 110 | 1170 |
| List view | 74 | 56 | 29 | 561 |
| Grid view | 62 | 39 | 28 | 562 |
| Filter field: Rust and four backspaces | 236 | 90 | 63 | 1132 |
| Save company | 64 | 51 | 32 | 521 |

- **First profile open:** The longest production rAF intervals were 33/33/33 ms versus 17/17/17 ms in CSS mode. Reopening recorded 17/17/17 ms in both modes. Median maximum interaction duration on first open was 40 ms versus 32 ms (Event Timing, 8 ms granularity). The difference in main-thread work does not equal the difference in latency.
- **Other scenarios:** The three main production runs showed no consistent frame drops elsewhere. A preliminary pass showed isolated spikes on hover and search. One of three development runs recorded pauses of 100–183 ms and a 196 ms task, with no clear cause. Production recorded no tasks of 50 ms or longer across these 14 scenarios. Idle produced one WebGL draw call in 700 ms. With a profile open, 32 pointer moves produced a median of 276 calls over roughly 704 ms. A draw call is not a frame.
- **Local FCP:** 104 ms in production, 156 ms in development, and 108 ms in CSS mode. Initial JS chunks, including the SDK, totaled about 746 kB uncompressed and 259 kB gzipped. The test did not simulate real user network conditions.

### Isolating the dialog panel

Three additional `prod-panel` runs disabled the output canvas’s 2D context only on `.glass-window`. We verified that the panel lacked `data-glass-ready` while the rest of the glass stayed active. On first open, the longest rAF intervals were 33/33/17 ms and median main-thread time was 100 ms. Disabling only the panel did not reliably eliminate the stutter.

This series had higher load even at idle, so small timing differences are not comparable. The panel alone did not account for the engine’s cost. Other candidates included background control updates, backdrop capture, and the engine’s first pass on open. Raw runs: [1](panel-1.json), [2](panel-2.json), [3](panel-3.json).

## Development diagnostics before optimization

Playwright intercepted Vite responses to add temporary counters without editing the source files. The counters measured function calls, not necessarily DOM changes. Data: [probes.json](probes.json).

1. Opening a profile called `Card` 13 more times and `TechTile` 65 more times. Typing four letters in the Filters search field triggered 52 `Card` and 260 `TechTile` calls behind the dialog even though the company list did not change. This suggested keeping the query local to the dialog and passing stable props to the grid. The 65 triggers were not 65 active glass panels.
2. Every grid/list switch detached all 13 cards. Removing the layout from the container key in the diagnostic tab reduced that count to zero. React still called the card functions, but the DOM remained intact and the entrance animation of up to 410 ms did not replay. Focus and preview state still needed verification.
3. Scrolling the first 250 px back and forth over 48 rAF callbacks produced 93/93 `drawDom` calls. Removing the completed entrance animation reduced that to 8/6 without reducing total main-thread time. This showed a change in snapshot frequency, not a timing improvement. The `animationName` check in `dom-snapshot` needed to account for completed animations.
4. Excluding the panel’s own scroll from one handler reduced `drawDom` calls only from 62/66 to 56/60. There was no confirmed timing benefit to justify disabling backdrop checks broadly.

## Reproduce the measurements

Run from `frontend/` with Google Chrome, dependencies and the API serving the current catalog on port 8080. Build with `npm run build`. For the dev checks, start `npm run dev -- --host 127.0.0.1 --port 5178 --strictPort` in another terminal. The commands below run the desktop scenarios and React counters, not the separate mobile and scaling experiments. Use one mode and `REPS=1` per invocation for a fresh Chrome process:

```sh
out=$(mktemp -d) || exit 1
for i in 1 2 3; do
  for mode in prod prod-css; do
    REPS=1 OUT="$out/$mode-$i" node audit/bench.mjs "$mode" || exit 1
  done
  APP_URL=http://127.0.0.1:5178/ REPS=1 OUT="$out/dev-$i" node audit/bench.mjs dev || exit 1
done
APP_URL=http://127.0.0.1:5178/ OUT="$out/probes" node audit/probes.mjs
```

Production modes start a temporary Vite preview of `dist` or `BENCH_DIST=/path/to/saved/dist`. Alternatively, supply `APP_URL` for an existing server with its own API. Dev modes require `APP_URL`. `OUT` is optional; relative paths resolve under `audit/`, and existing JSON files are never overwritten. The load sample ends before interaction. `catalogReady` marks a React link in a non-busy catalog, not time to first input. A missing event sample is not a zero-millisecond interaction.

[comparison.json](comparison.json) contains nine complete baseline runs. Chrome closed during the third mode of the original series. Only the completed production and development runs from that process were retained. The other seven runs used separate processes. [aggregate.mjs](aggregate.mjs) combines those runs and excludes preliminary, partial, and verification passes from the medians.

Development measurements include development-build overhead. To evaluate 120 Hz rendering or a specific device, record a Performance trace in a regular browser tab on the target display.
