# TANSEN — Manual Browser QA Checklist (`E2E-01` to `E2E-13`)

**Target URL:** `http://localhost:5173/`  
**Purpose:** Manual verification of the 13 interactive browser checks blocked by Chrome remote debugging (`DevToolsActivePort` ENOENT).  
**Important:** Do **not** mark any item `PASS` until you actually execute it in a real browser and observe the expected result.

### Pre-Test Setup
1. Confirm the dev server is running at `http://localhost:5173/` (if stopped, run `npm run dev` in `FSD-CSE21/TANSEN`).
2. Open Google Chrome (or Firefox/Safari/Edge) and open **DevTools** (`Cmd+Option+I` on macOS, `F12` on Windows) on the **Console** and **Network** tabs.
3. Optional clean-state note: if you want to verify fresh-start behavior, test in an Incognito/Private window (so existing LocalStorage data is preserved).

---

## E2E-01 — Initial Dashboard Render, Console & Network Check
- **Exact Page to Open:** `http://localhost:5173/#/`
- **Exact User Action:** Load the page fresh and wait ~3 seconds. Check the DevTools **Console** tab and **Network** tab.
- **Expected Result:**
  - TANSEN sidebar/header branding, weather hero card (`Demo Mode (Not Live)` if no saved location), 6 mood cards, Daily Weather Mix, Top Matches Right Now, and Ambient Soundscapes all render cleanly.
  - Zero red JavaScript/React console errors.
  - All local JS/CSS assets and `favicon.svg` return HTTP `200`/`304` (only optional external font/embed requests if offline should be noted).
- **How to Identify Failure:** Blank screen, React error boundary/crash, broken layout, missing icons, or uncaught errors in Console / `404` or `500` on local assets.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-02 — Navigate & Verify All 7 Application Pages
- **Exact Pages to Open:**
  1. `http://localhost:5173/#/` (Dashboard)
  2. `http://localhost:5173/#/discover` (Discover Music)
  3. `http://localhost:5173/#/library` (Music Library)
  4. `http://localhost:5173/#/playlists` (My Playlists)
  5. `http://localhost:5173/#/history` (Listening History)
  6. `http://localhost:5173/#/settings` (Settings)
  7. `http://localhost:5173/#/about` (About TANSEN)
- **Exact User Action:** Click each link in the left sidebar (and also test refreshing directly on `/#/discover` and `/#/settings`).
- **Expected Result:**
  - Every page renders its unique heading, content, and active sidebar highlight.
  - Direct refresh keeps you on the same route (thanks to `HashRouter`) with no 404.
  - Zero console errors across all 7 pages.
- **How to Identify Failure:** Wrong page renders, stuck active highlight, blank screen, console error, or 404 on reload.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-03 — Live Weather Loading & Manual City Search
- **Exact Page to Open:** `http://localhost:5173/#/`
- **Exact User Action:**
  1. Click the quick city button **Mumbai**. Observe the weather card update.
  2. Type `Tokyo` in the **Search city** input, wait ~0.5s for the debounced dropdown, and click **Tokyo, Japan**.
  3. (Optional) Test **Use My Location** and verify the browser asks for permission (test Deny to confirm friendly warning banner appears instead of a crash).
  4. Click a Demo Atmosphere preset (e.g. **Sunny**) and verify the badge switches back to `Demo Mode (Not Live)` and the location label reads `Demo Atmosphere` (not `Tokyo`).
- **Expected Result:**
  - Quick city and search select fetch real data from Open-Meteo; badge changes to `Live Open-Meteo`, and temperature, feels-like, humidity, wind, and local time populate.
  - Denied geolocation or offline state displays a friendly warning without crashing.
  - Demo Atmosphere mode clearly distinguishes itself from live weather.
- **How to Identify Failure:** City dropdown stays empty when online, badge falsely says `Live Open-Meteo` on demo presets, saved city stays visible during demo mode, or unhandled network error crashes the UI.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-04 — Mood Selection & Recommendation Engine Updates
- **Exact Page to Open:** `http://localhost:5173/#/`
- **Exact User Action:**
  1. Note the top track title, match `%`, and recommendation reason sentence under **Daily Weather Mix**.
  2. Click **Energetic**, then **Focus**, then **Relax**.
  3. Click **Refresh Mix** button on Daily Weather Mix.
- **Expected Result:**
  - Selected mood card shows the `Active` pill and glowing accent border.
  - Track ordering, `% Match` scores, and reason strings (e.g. *"Recommended because it's ... and you selected Focus"*) recalculate immediately.
  - `Refresh Mix` rotates variety cleanly without duplicate track cards.
  - Reloading the page retains the last selected mood.
- **How to Identify Failure:** Scores/reasons do not change on mood click, duplicate tracks appear in the same section, or mood resets unexpectedly on refresh.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-05 — YouTube Official Embed Playback & Error Fallback
- **Exact Page to Open:** `http://localhost:5173/#/discover`
- **Exact User Action:**
  1. Filter platform dropdown to **YouTube**.
  2. Click **Play** on *Beethoven – Moonlight Sonata (Full)* (or *lofi hip hop radio*).
  3. Observe the player modal status badge, then press Play inside the official YouTube iframe and pause/close it.
  4. Also click **Minimize** button to confirm the bottom `MiniPlayer` bar appears; if API connected, test the MiniPlayer Pause/Play toggle.
- **Expected Result:**
  - Modal opens with official YouTube iframe, status transitions from `Loading player…` to `Ready (API connected)`, and playing inside updates status to `Playing (reported by provider)`.
  - `Open on YouTube` external link points to `https://www.youtube.com/watch?v=...`.
  - If a video has embedding disabled/region-locked, a clear fallback message + `Open on YouTube` button appears instead of a broken frame.
  - Pressing `Escape` minimizes the modal cleanly.
- **How to Identify Failure:** Infinite loading skeleton with no error/timeout, fake progress bar shown, broken iframe URL, or `Escape` key fails to minimize.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-06 — Spotify Official Embed Rendering & Native Controls
- **Exact Page to Open:** `http://localhost:5173/#/discover`
- **Exact User Action:**
  1. Filter platform dropdown to **Spotify**.
  2. Click **Play** on *Rainy Day* (Spotify Editorial playlist).
  3. Minimize the player modal and inspect the `MiniPlayer` bar.
- **Expected Result:**
  - Official Spotify embed iframe renders cleanly with playlist tracks and native Spotify controls.
  - Status badge displays `Native embed controls`, and the info note explains logged-out browsers typically hear 30-second previews.
  - When minimized, `MiniPlayer` shows `Open player for Spotify controls` and does **NOT** render fake Play/Pause or fake progress controls.
- **How to Identify Failure:** Blank/blocked iframe with no `Open on Spotify` link, fake Play/Pause buttons appearing for Spotify in MiniPlayer, or misleading "Playing" status without provider events.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-07 — SoundCloud Official Widget Rendering & Events
- **Exact Page to Open:** `http://localhost:5173/#/discover`
- **Exact User Action:**
  1. Filter platform dropdown to **SoundCloud**.
  2. Click **Play** on *Morning Routine [Lofi Study Music]*.
  3. Start playback inside the SoundCloud widget and observe status badge.
- **Expected Result:**
  - Official SoundCloud HTML5 widget renders cleanly with artwork and waveform.
  - If `w.soundcloud.com/player/api.js` connects, status updates to `Ready (API connected)` / `Playing (reported by provider)`; if blocked by an ad-blocker, native widget controls remain usable with an info banner.
  - `Open on SoundCloud` link opens the exact public track URL.
- **How to Identify Failure:** Widget fails to render, shows unhandled error, or gets stuck loading indefinitely with no fallback.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-08 — Single Active Player Teardown (No Overlapping Audio)
- **Exact Page to Open:** `http://localhost:5173/#/discover`
- **Exact User Action:**
  1. Start playing a **YouTube** track (let audio actually play).
  2. Minimize modal (audio keeps playing across navigation to `/#/`).
  3. Open a **Spotify** playlist (`Rainy Day`) and play it. Verify YouTube audio stops immediately.
  4. Open a **SoundCloud** track (`Morning Routine`) and play it. Verify Spotify stops immediately.
  5. Click **X** (Close and stop player).
- **Expected Result:**
  - In DevTools **Elements** panel, only **one** embedded player container/iframe exists in the DOM at any time.
  - Previous provider audio stops completely on switch; zero overlapping streams.
  - Clicking **X** destroys the player and hides `MiniPlayer`.
- **How to Identify Failure:** Two audio streams play simultaneously, two provider iframes coexist in the DOM, or `MiniPlayer` remains visible after clicking **X**.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-09 — Favourites, Playlist CRUD & Reload Persistence
- **Exact Pages to Open:** `http://localhost:5173/#/discover` → `/#/library` → `/#/playlists`
- **Exact User Action:**
  1. On `/#/discover`, click the **Heart** icon on 2 verified tracks.
  2. Toggle `Show unconfigured expansion slots` checkbox and confirm `Needs Config` badge + disabled `Unconfigured` button appear cleanly.
  3. Visit `/#/library` and verify both favourited tracks appear; test the favourites search box.
  4. Visit `/#/playlists`:
     - Create playlist `QA Monsoon`.
     - Click pencil icon and rename it to `QA Rain Mix`.
     - Go to `/#/discover`, click `+ Playlist` icon on a track, and add it to `QA Rain Mix`.
     - Return to `/#/playlists`, confirm the track appears inside `QA Rain Mix`, then click **Remove** to remove it.
  5. Hard-reload the browser (`Cmd+Shift+R` / `Ctrl+Shift+R`).
  6. Test deleting `QA Rain Mix` using the trash icon — first click **Cancel** (stays), then click **Delete Playlist** (removed).
- **Expected Result:** All favourites, playlist names, additions, removals, and deletions work immediately with toast feedback and persist accurately across hard reloads.
- **How to Identify Failure:** Favourites or playlists disappear on reload, rename fails to save, disabled unconfigured slot opens a broken player, or delete runs without confirmation modal.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-10 — Listening History Separation & Recharts Rendering
- **Exact Page to Open:** `http://localhost:5173/#/history`
- **Exact User Action:**
  1. After performing E2E-05–E2E-07 (so you have at least 1 Spotify selection and 1 YouTube/SoundCloud play), open `/#/history`.
  2. Verify the summary stat tiles (`Total Selections` vs `Verified Plays (YT/SC)`).
  3. Inspect the 3 Recharts charts (**Most Selected Moods**, **Weather Categories Explored**, **Most Visited Platforms**) and **Most Selected Tracks**.
  4. Hover over chart bars/slices to verify tooltip visibility and readability.
  5. Click filter pills: **All**, **Selected**, **Played**.
- **Expected Result:**
  - Selections count all tracks clicked/loaded; Verified Plays count **only** genuine YT/SC `PLAYING` events (Spotify never increments Verified Plays).
  - No fake listening minutes displayed anywhere.
  - Charts render crisply inside dark cards with readable tooltips and zero Recharts warnings/errors in Console.
- **How to Identify Failure:** Blank chart boxes, collapsed `0px` height charts, unreadable dark-on-dark tooltips, Spotify falsely logged as `Verified Play`, or Console errors.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-11 — Dynamic Weather Themes & Reduced Motion
- **Exact Page to Open:** `http://localhost:5173/#/` and `http://localhost:5173/#/settings`
- **Exact User Action:**
  1. On `/#/`, click each Demo Atmosphere preset: **Rainy**, **Sunny**, **Cloudy**, **Thunderstorm**, **Cold**, **Clear Night**.
  2. Check `<html data-weather-theme="...">` in DevTools Elements panel and visual background effects.
  3. Visit `/#/settings`, switch **Motion & Weather Particles** to **Reduced Motion**, and confirm rain/snow/lightning/cloud particles disappear (`<html data-motion="reduced">`). Restore to **System Default**.
- **Expected Result:** Each weather preset smoothly updates accent colors, atmosphere glow, and CSS particles; `Reduced Motion` stops/hides particles cleanly.
- **How to Identify Failure:** Attribute does not change, contrast becomes unreadable on any theme (especially **Sunny**), or particles ignore `Reduced Motion`.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-12 — Settings, JSON Export/Import & Clear-Data Confirmations
- **Exact Page to Open:** `http://localhost:5173/#/settings`
- **Exact User Action:**
  1. Change **Interface Tone** to `Violet Dusk` and back to `Deep Navy`; confirm palette updates immediately.
  2. Click **Export Backup JSON** and confirm a `tansen-backup-YYYY-MM-DD.json` file downloads.
  3. Try importing an invalid JSON file (e.g. `{ "favourites": "bad" }`) — confirm error banner appears and existing data is **preserved**.
  4. Import the valid exported JSON file — confirm success toast appears.
  5. Click **Clear Listening History** → verify confirmation modal appears → press `Escape` or **Cancel** → confirm history count did **not** drop to `0`.
- **Expected Result:** Export downloads valid JSON; invalid import is safely rejected without wiping data; destructive clear actions always require confirmation.
- **How to Identify Failure:** Invalid import crashes app or corrupts LocalStorage, download fails, or clicking Clear deletes data without confirmation.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## E2E-13 — Responsive Layout Checks (`1440px`, `1280px`, `768px`, `390px`)
- **Exact Pages to Open:** `/#/`, `/#/discover`, `/#/playlists`, `/#/history`, `/#/settings`
- **Exact User Action:** Open DevTools Device Toolbar (`Cmd+Shift+M` / `Ctrl+Shift+M`) and test at:
  - Desktop: `1440 × 900`
  - Laptop: `1280 × 720`
  - Tablet: `768 × 1024`
  - Mobile: `390 × 844`
  In Console at each width, run: `document.documentElement.scrollWidth <= window.innerWidth`
- **Expected Result:**
  - Returns `true` (zero horizontal overflow) on every page and viewport.
  - Desktop/Laptop show left sidebar; Tablet/Mobile (`<= 820px`) hide left sidebar and display bottom mobile navigation bar cleanly.
  - **`BUG-01` retest:** On `/#/playlists` at `768px` and `390px`, playlist list stacks cleanly above playlist tracks (1 column).
  - **`BUG-02` retest:** On `/#/settings` at `390px`, preference labels and `<select>` dropdowns stack vertically at full width.
  - `MiniPlayer` sits cleanly above mobile bottom nav without blocking nav links.
- **How to Identify Failure:** `scrollWidth > innerWidth`, clipped buttons/cards, overlapping `MiniPlayer` / bottom nav, or squeezed 2-column playlists/settings on mobile.
- **Record Result:** `[ ] PASS` · `[ ] FAIL` · `[ ] BLOCKED` — Notes: `____________________`

---

## How to Report Results Back
Reply with your completed summary (e.g., `E2E-01: PASS`, `E2E-05: FAIL — [exact error/screenshot]`, `E2E-06: PASS`, etc.) and I will update `TEST_CASES.md`, `BUG_REPORT.md`, `QA_AUDIT_REPORT.md`, and `PROJECT_QUALITY_SCORE.md`, fix any real defects, and issue final release sign-off once verified.
