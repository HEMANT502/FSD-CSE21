# TANSEN — Technical Decisions & External Service Limitations

This document records the architectural choices made for **TANSEN** and the constraints imposed by free, zero-API-key third-party services.

---

## 1. Frontend Architecture & Styling

- **React 18/19 + Vite + JavaScript (ES6+):** Fast HMR, clean module graph, zero TypeScript build complexity, and lightweight static bundle output suitable for GitHub Pages, Vercel, or Netlify.
- **Modular Vanilla CSS3 Design System (No Tailwind):** Avoids extra build plugins and gives exact control over dark navy glassmorphism, atmospheric lighting gradients, dynamic weather particle animations (rain, snow, lightning, stars), and `@media (prefers-reduced-motion: reduce)` handling.
- **No Unnecessary Backend:** All user state (preferences, favourites, playlists, history, weather cache) lives in `localStorage`. External weather and geocoding calls go directly to Open-Meteo's CORS-enabled free endpoints.

## 2. Routing Strategy (`HashRouter`)

- **Decision:** Use `HashRouter` from `react-router-dom`.
- **Rationale:** GitHub Pages serves static files from a subpath (`/TANSEN/`) and returns `404.html` on deep-link reloads under `BrowserRouter`. `HashRouter` guarantees zero broken refreshes across GitHub Pages, local static previews, Netlify, and Vercel without server rewrites.
- **Vite Base Path:** `vite.config.js` defaults to `base: './'` and honors `VITE_BASE_PATH` for explicit subpath deployments.

## 3. Weather & Location Services (Open-Meteo)

- **Weather API:** `https://api.open-meteo.com/v1/forecast` (free, no API key required for non-commercial use). Fetches `temperature_2m`, `apparent_temperature`, `relative_humidity_2m`, `wind_speed_10m`, `weather_code`, `is_day`, and timezone metadata.
- **Geocoding API:** `https://geocoding-api.open-meteo.com/v1/search` (free, no API key). Debounced at 400ms to prevent excessive requests.
- **Caching:** Weather responses are cached in `localStorage` per rounded coordinate pair (`lat.toFixed(2), lon.toFixed(2)`) for 15 minutes (`WEATHER_CACHE_TTL_MS`).
- **Location Permission Hygiene:** Geolocation is triggered only by an explicit user action ("Use My Location"), never unexpectedly on silent load.
- **Graceful Fallback / Demo Mode:** When geolocation is denied, offline, or Open-Meteo is unreachable, TANSEN offers an explicitly badged **Demo Atmosphere Mode** (selectable weather preset for testing/browsing) so the UI never fakes live weather data.

## 4. Music Platform Integrations & Single-Player Architecture

Only official embeds and widget APIs are used. No scraping, downloading, Spotify Web API, YouTube Data API, or SoundCloud API credentials are required.

| Provider | Integration Method | Programmatic Control | Playback Events | Key Limitations |
| --- | --- | --- | --- | --- |
| **YouTube** | Official IFrame Player API (`youtube.com/iframe_api`) | Play / Pause / Mute / Load supported when embeddable | Yes (`PLAYING`, `PAUSED`, `ENDED`, `BUFFERING`, error codes `2, 5, 100, 101, 150`) | Uploaders can disable embedding (`101`/`150`). Autoplay requires user gesture. Regional restrictions apply. |
| **Spotify** | Official Embed `<iframe>` (`open.spotify.com/embed/...`) | Native iframe controls only (no fake custom play/pause) | Not reliably exposed via basic iframe embed | Free/logged-out users typically hear 30-second previews unless signed into Spotify in the same browser. Full playback cannot be guaranteed. |
| **SoundCloud** | Official HTML5 Widget (`w.soundcloud.com/player/`) + Widget API (`api.js`) | Play / Pause via `SC.Widget` when loaded | Yes (`READY`, `PLAY`, `PAUSE`, `FINISH`, `ERROR`) | Private, geo-blocked, or Go+ tracks cannot be streamed in embedded mode. |

### Single Active Player Guarantee
`PlayerContext` holds a single `activeTrack` reference. Whenever the user selects a new track (or ambient soundscape):
1. The previous provider component unmounts and invokes cleanup (`player.destroy()` for YouTube, `widget.unbind()` for SoundCloud, removing iframe from DOM for Spotify).
2. `sessionId` increments so stale async script callbacks cannot overwrite or restart playback.
3. Only one embedded player exists in the DOM at any time, preventing simultaneous overlapping audio streams.

## 5. Honest Analytics & No Fake Playback

- Selections (clicking a track to load it in the player) are recorded as `eventType: 'selected'`.
- Actual playback starts are recorded as `eventType: 'played'` **only** when YouTube (`YT.PlayerState.PLAYING`) or SoundCloud (`SC.Widget.Events.PLAY`) emits an authentic playback event.
- Spotify iframe selections are explicitly counted as **Selections / Opens**, never fabricated as completed listening duration.
- Listening duration in minutes is intentionally not invented when third-party embeds don't expose verified session durations.

## 6. Recommendation Engine

Pure deterministic scoring function (`src/utils/recommendationEngine.js`):
- **Weather Match (40%):** Matches normalized weather categories (`rainy`, `sunny`, `cloudy`, `thunderstorm`, `cold`, `clear_night`) against each entry's `weatherTags` and mapped genre affinities.
- **Mood Match (40%):** Matches primary selected mood (`happy`, `sad`, `romantic`, `relax`, `focus`, `energetic`) and secondary mood affinities.
- **Time Match (20%):** Matches local time-of-day window (`morning`, `afternoon`, `evening`, `night`) against `timeTags`.
- **Verified Priority Boost:** Tiny deterministic tie-breaker (`+2` raw points when sorting equal scores) so verified playable items appear above entries flagged `needs_config`.
- **Daily Weather Mix Seed:** Uses `YYYY-MM-DD + weatherCategory + mood + timeBucket` plus an optional user `mixRefreshNonce` for controlled deterministic rotation without erratic flickering on re-render.

## 7. Security & Privacy

- All external URLs are validated against an explicit domain allowlist (`youtube.com`, `www.youtube.com`, `www.youtube-nocookie.com`, `youtu.be`, `open.spotify.com`, `soundcloud.com`, `w.soundcloud.com`) before constructing iframe `src` or anchor `href` values.
- Zero use of `dangerouslySetInnerHTML`.
- All user data import files are schema-validated, sanitized, and length-capped before touching `localStorage`.
- Zero credentials, tokens, or secrets stored in frontend source code.
