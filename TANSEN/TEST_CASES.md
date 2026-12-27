# TANSEN — Test Cases Matrix

**Date:** 2026-12-27  
**Browser Engine:** Isolated headless Google Chrome via `playwright-core` (ephemeral context — user's real Chrome profile & LocalStorage untouched)  
**Target URL:** `http://localhost:5173/`  
**Status Legend:** `PASS` (verified with automated/live evidence) · `PASS WITH NOTE` (verified with documented third-party/timing caveat) · `FAIL`

---

## A. Automated Unit & Integrity Tests (`npm test`)

| ID | Test Case | Status | Evidence |
| --- | --- | --- | --- |
| UT-01 | `weatherMapper` maps WMO codes & cold temp (`<=12°C`) | **PASS** | `tests/core.test.js` (`0.40ms`) |
| UT-02 | `timeMapper` maps 24h hours to `morning`, `afternoon`, `evening`, `night` | **PASS** | `tests/core.test.js` (`0.08ms`) |
| UT-03 | `embedUrlBuilder` allowlists HTTPS provider domains & rejects untrusted/HTTP/JS URLs | **PASS** | `tests/core.test.js` (`0.63ms`) |
| UT-04 | `musicCatalog` uniqueness (60 slots: 38 verified valid, 22 `needs_config` disabled) | **PASS** | `tests/core.test.js` (`0.16ms`) |
| UT-05 | `recommendationEngine` 40/40/20 weighted scoring, reasons, deduplication & deterministic Daily Mix | **PASS** | `tests/core.test.js` (`8.57ms`) |
| UT-06 | `validateImportPayload` rejects invalid shapes & sanitizes valid backup JSON | **PASS** | `tests/core.test.js` (`0.23ms`) |

## B. Live External API, Build & Security Checks

| ID | Test Case | Status | Evidence |
| --- | --- | --- | --- |
| API-01 | Open-Meteo Weather API live fetch (Mumbai) | **PASS** | HTTP `200`, live response (`26.4°C`, code `0`) |
| API-02 | Open-Meteo Geocoding API live search (`Tokyo`) | **PASS** | HTTP `200`, `Tokyo, Japan` |
| API-03 | YouTube oEmbed live check (22 verified videos/streams) | **PASS** | 22/22 HTTP `200` (dead `5y-Gk-h_OrA` replaced) |
| API-04 | Spotify oEmbed live check (14 editorial playlists) | **PASS** | 14/14 HTTP `200` exact titles |
| API-05 | SoundCloud oEmbed live check (2 public tracks) | **PASS** | 2/2 HTTP `200` exact titles |
| THM-01 | All 22 YouTube thumbnail URLs checked (`HEAD`) | **PASS** | 21/22 HTTP `200`; `yt-lofi-girl-study` 404 thumbnail set to `null` |
| BLD-01 | Production Vite build (`npm run build`) | **PASS** | Clean build (`2052` modules, `1.47s`) |
| SEC-01 | Static scan (`dangerouslySetInnerHTML`, `innerHTML`, `eval(`) | **PASS** | 0 matches across `src/` and `index.html` |

## C. Autonomous Headless Chrome E2E QA (`tests/e2e_qa.mjs`)

| ID | Test Case | Status | Evidence & Screenshot |
| --- | --- | --- | --- |
| E2E-01 | Initial Dashboard render, Vite overlay check, overflow & console | **PASS** | Rendered cleanly, `viteOverlay=0`, `overflow=false`, Demo Mode badge (`qa-screenshots/e2e-01-dashboard-desktop.png`) |
| E2E-02 | All 7 routes (`/` → `/about`) + direct HashRouter reload on `/#/discover` | **PASS** | 7/7 routes rendered cleanly; reload preserved `/#/discover` (`qa-screenshots/e2e-02-about.png`) |
| E2E-03 | Live weather (`Mumbai`), debounced city search (`Tokyo`), clean Demo fallback | **PASS** | Open-Meteo live data populated; Demo preset cleanly displayed `Demo Atmosphere` (`qa-screenshots/e2e-03-weather-live.png`) |
| E2E-04 | Mood switch (`Energetic` → `Focus`) + `Refresh Mix` deduplication | **PASS** | Scores & reasons dynamically updated; 6 unique cards |
| E2E-05 | YouTube IFrame API embed render & minimize to `MiniPlayer` | **PASS WITH NOTE** | Official YouTube iframe mounted (`count=1`), MiniPlayer visible on minimize. Note: in headless Chrome, player remained on `Loading player…` 1.5s after mount while YT external JS initialized (`qa-screenshots/e2e-05-youtube-embed.png`). |
| E2E-06 | Spotify official embed render, `Escape` minimize, no fake MiniPlayer controls | **PASS** | Official Spotify *Rainy Day* playlist fully rendered with track list & native controls; YouTube destroyed; no fake controls (`qa-screenshots/e2e-06-spotify-embed.png`) |
| E2E-07 | SoundCloud official widget render & Widget API ready event | **PASS** | *Morning Routine* widget rendered & status reached `Ready (API connected)` (`qa-screenshots/e2e-07-soundcloud-embed.png`) |
| E2E-08 | Single active player teardown (YT → SP → SC → Close) | **PASS** | Exactly 1 iframe active at a time; `Close` destroyed iframe (`count=0`) and hid `MiniPlayer` |
| E2E-09 | Favourites, Playlist CRUD, reload persistence, remove, delete cancel, `needs_config` disabled | **PASS** | 2 favs persisted, `QA Monsoon` renamed to `QA Rain Mix`, track add/remove & reload persistence OK, cancel preserved playlist, 22 unconfigured slots disabled (`qa-screenshots/e2e-09-playlists.png`) |
| E2E-10 | Listening History separation & Recharts bar/pie charts | **PASS** | `Total Selections: 3` vs `Verified Plays (YT/SC): 0`; 3 crisp Recharts SVGs with subtle dark hover cursor & instant donut labels (`qa-screenshots/e2e-10-history-analytics.png`) |
| E2E-11 | All 6 dynamic weather themes + Reduced Motion toggle | **PASS** | `rainy`, `sunny`, `cloudy`, `thunderstorm`, `cold`, `clear_night` applied; `data-motion="reduced"` verified (`qa-screenshots/e2e-11-theme-clear-night.png`) |
| E2E-12 | Settings tone switch, JSON export/import validation, clear confirmation Cancel | **PASS** | `dusk` tone applied, exported valid JSON (`2` favs), rejected invalid JSON safely, Cancel preserved history (`qa-screenshots/e2e-12-settings.png`) |
| E2E-13 | Responsive layouts (`1440`, `1280`, `768`, `390`) on 5 pages + visual topbar check | **PASS** | Zero horizontal overflow across all 20 checks; mobile topbar overlap fixed & visually verified (`qa-screenshots/e2e-13-mobile-dashboard.png`, `e2e-13-mobile-settings.png`, `e2e-13-mobile-playlists.png`, `e2e-13-tablet-dashboard.png`) |

**Summary:** `27 PASS` (14 unit/API/build/security + 13 E2E including 1 `PASS WITH NOTE`) · `0 FAIL` · `0 BLOCKED`.
