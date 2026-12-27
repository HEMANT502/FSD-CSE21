# TANSEN — Bug Report

**Last Updated:** 2026-12-27

---

## Fixed Bugs (Found & Resolved — Retested)

| Bug ID | Severity | Area | Description | Fix Applied | Retest Evidence |
| --- | --- | --- | --- | --- | --- |
| **BUG-01** | High | Responsive UI (`PlaylistsPage.jsx`) | Inline `gridTemplateColumns` overrode `.grid-2` mobile stacking, squeezing columns on `390px`/`768px`. | Replaced with `.playlists-layout` CSS class collapsing below `860px`. | **PASS** — `E2E-13` & `e2e-13-mobile-playlists.png` |
| **BUG-02** | Medium | Responsive UI (`SettingsPage.jsx`) | `.setting-row` lacked mobile stacking for fixed-width `<select>` controls. | Added `@media (max-width: 600px)` vertical stacking & `width: 100%` select. | **PASS** — `E2E-13` & `e2e-13-mobile-settings.png` |
| **BUG-03** | Medium | Provider Loaders (`soundcloudApiLoader.js`, `youtubeApiLoader.js`) | Failed `<script>` nodes persisted in DOM and SoundCloud lacked `error` listener on tag reuse. | Added `error` listener reuse handling and removed failed `<script>` tags in `onerror`. | **PASS** — `E2E-05`, `E2E-07`, `npm run build` |
| **BUG-04** | High | Catalog Data (`musicCatalog.js`) | `yt-halidon-rainy-piano` (`5y-Gk-h_OrA`) returned HTTP `404` on live YouTube oEmbed. | Replaced with 4 live oEmbed-verified tracks (`77ZozI0rw7w`, `4Tr0otuiQuU`, `9E6b3swbnWg`, `mPZkdNFkNps`). | **PASS** — live oEmbed `38/38` HTTP `200` |
| **BUG-05** | Low | Code Hygiene (`YouTubeEmbed.jsx`) | Used `containerRef.current.innerHTML = ''` to reset player container. | Replaced with `containerRef.current.replaceChildren()`. | **PASS** — `SEC-01` scan `0` matches |
| **BUG-06** | Medium | State Safety (`PlayerContext.jsx`) | `reportProviderState` closed over `sessionId` state instead of a ref. | Switched guard to `sessionIdRef.current`. | **PASS** — `E2E-05`–`E2E-08` |
| **BUG-07** | Low | UX Clarity (`WeatherWidget.jsx`) | Switching from live city to Demo Atmosphere left city name beside `Demo Mode`. | Displays `Demo Atmosphere` when `weather.source === 'demo'`. | **PASS** — `E2E-03` |
| **BUG-08** | High | Mobile Visual (`layout.css`) | On `390px` mobile width, `.chip` (`display: inline-flex`) overrode `.topbar-hide-xs`, causing weather chip to overlap `TANSEN` brand title. | Raised specificity (`.topbar .topbar-hide-xs`) and extended breakpoint to `600px`. | **PASS** — visually verified in `e2e-13-mobile-dashboard.png` & `e2e-13-mobile-settings.png` |
| **BUG-09** | Medium | Analytics Polish (`HistoryPage.jsx`) | Recharts `<BarChart>` default hover cursor rendered bright grey box behind dark bars; `<Pie>` animation appeared mid-sweep on initial render. | Added translucent `cursor` fill and `isAnimationActive={false}` for crisp instant rendering. | **PASS** — visually verified in `e2e-10-history-analytics.png` |
| **BUG-10** | Medium | React Console Warning (`AppContext.jsx`) | `toggleFavourite` called `notify(...)` inside `setFavourites` updater (`ToastProvider` updated during `AppProvider` render). Also hardened `addTrackToPlaylist`. | Moved `notify(...)` outside state updaters. | **PASS** — zero React warnings in `E2E` re-run |
| **BUG-11** | Low | Console 404 (`musicCatalog.js`) | `yt-lofi-girl-study` thumbnail `i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg` returned HTTP `404`. | Set `thumbnail: null` (graceful gradient card art fallback). | **PASS** — zero `404` errors in `E2E` re-run |
| **BUG-12** | High | Dev Server (`vite.config.js`, `.browserslistrc`) | `[plugin:vite:react-babel] EPERM: operation not permitted, stat '../package.json'` when Browserslist walked upward into the parent folder. | Added project-local `.browserslistrc` and pinned `root` + `babel.browserslistConfigFile` in `vite.config.js`. | **PASS** — 26/26 JSX modules returned HTTP `200`, `viteOverlay=0` |

---

## Remaining Low-Severity Notes & External Limitations

| ID | Type | Severity | Description | Impact / Mitigation |
| --- | --- | --- | --- | --- |
| **POL-01** | Minor UX Polish | Low | Sidebar footer (`AppShell.jsx`) still shows `savedLocation.name` (e.g., `Tokyo`) while in Demo Atmosphere mode (main weather hero correctly says `Demo Atmosphere`). | Cosmetic only; can be tightened in a future minor update. |
| **LIM-01** | Third-Party Timing | Low | In headless Chrome, YouTube's external player iframe mounted (`count=1`) cleanly, though `onReady` did not finish within the 1.5s screenshot window. | Real interactive browsers load normally; loading state & `Open on YouTube` fallback are shown honestly. |
| **LIM-02** | Third-Party Policy | Info | Spotify embeds limit logged-out users to ~30s previews & omit duration timers; YouTube owners may restrict embedding (`101`/`150`). | Clearly explained in player UI, `AboutPage`, and `README.md`. No fake controls. |
| **LIM-03** | Third-Party Console Noise | Info | External Spotify/SoundCloud/YouTube iframes emit browser `Permissions policy violation` (`encrypted-media`/`unload`) notices and occasional transient CDN `503` responses. | Originate inside third-party iframe origins; zero impact on TANSEN app stability (`pageErrors=0`). |
| **LIM-04** | Catalog Scope | Low | 22 of 60 catalog slots are explicitly marked `needs_config` (empty `contentId`, disabled button). | Avoids fabricated IDs; toggleable in Discover Music for contributors. |
| **LIM-05** | Maintenance Notice | Info | `recharts@2.15.4` prints deprecation notice (`3.11.3` latest). **`npm audit --json` confirms Recharts has `0` security vulnerabilities.** | Pinned on `2.15.4` to avoid unverified major breaking changes. |
| **SEC-ADV-01** | Dependency Advisory | Moderate / High (Low SPA exposure) | `npm audit --json` shows both advisories belong to `react-router`/`react-router-dom@6.28.2` (`GHSA-wrjc-x8rr-h8h6`, `GHSA-337j-9hxr-rhxg`, `GHSA-7m2v-44vx-v55w`, `GHSA-x8j4-g9rr-8j87`). | SSR & `redirect()` paths are unused in this client-side static `HashRouter` SPA. Plan major upgrade to `react-router-dom@7.18.8` separately after release. |
