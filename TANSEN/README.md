# TANSEN — Weather-Based Smart Music Discovery Platform

> **“Feel the Weather. Hear the Mood.”**

TANSEN is a responsive, zero-API-key music discovery web application that pairs live weather conditions, your selected mood, and local time of day with legally embedded streams from **YouTube**, **Spotify**, and **SoundCloud**.

No paid APIs, no mandatory keys, no backend database, no copyrighted audio hosting, and no fake playback controls.

---

## Key Features

- **Live Weather & Location:** Uses Open-Meteo Weather API and Open-Meteo Geocoding API with explicit user-initiated Browser Geolocation, debounced city search, 15-minute coordinate caching, and an explicitly badged **Demo Atmosphere Mode** fallback.
- **Interactive Mood Selection:** Six atmospheric moods (`Happy`, `Sad`, `Romantic`, `Relax`, `Focus`, `Energetic`) that dynamically recalculate recommendations and persist locally.
- **Smart Weighted Recommendation Engine:** Pure deterministic JavaScript scoring (`40% Weather · 40% Mood · 20% Time of Day`) with transparent recommendation reasons, deduplication, and fallback handling.
- **Daily Weather Mix:** Deterministic daily mix seeded by date, weather category, mood, and time window — with a controlled manual refresh option.
- **Unified Official Embed Player:**
  - **YouTube** — Official IFrame Player API with error fallback (embed disabled, private/removed, invalid ID) and authentic playback state events.
  - **Spotify** — Official Embed `<iframe>` supporting tracks, albums, and playlists (native controls only).
  - **SoundCloud** — Official HTML5 Widget & Widget API for public tracks.
  - **Single-Active-Player Guarantee:** Switching tracks or providers tears down the previous embed cleanly to prevent overlapping audio streams.
- **Personal Music Library:** Persistent Favourites, full Playlist CRUD (create, rename, delete, add/remove tracks), multi-facet Search & Filter (title, artist, genre, mood, weather, platform).
- **Honest Listening History & Analytics:** Recharts visualizations distinguishing user **Selections** from provider-reported **Verified Plays** (YT/SC). Never fabricates listening durations.
- **Ambient Soundscapes:** Curated public YouTube embeds for Rain, Thunder, Ocean, Forest, and Fireplace.
- **Dynamic CSS Weather Themes:** Subtle animated backdrops for Rainy, Sunny, Cloudy, Thunderstorm, Cold, and Clear Night — automatically honoring `prefers-reduced-motion` and user motion preferences.
- **Settings & Local Backup:** Theme & motion overrides, saved location management, JSON export, schema-validated JSON import, and confirmation modals before destructive clears.

---

## Screenshots

Add screenshots of your running build here after deployment:

- `Dashboard` — Weather hero, mood cards, Daily Weather Mix, ambient soundscapes
- `Discover Music` — Search & multi-facet filter bar with weighted match scores
- `Active Player` — Unified YouTube / Spotify / SoundCloud official embed dialog
- `History & Analytics` — Recharts mood, weather, and platform charts
- `Mobile View` — Bottom navigation bar & responsive cards

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | React 18 + Vite 6 (ES6+) |
| Routing | React Router v6 (`HashRouter` for static host safety) |
| Icons | Lucide React |
| Charts | Recharts |
| Styling | Modular CSS3 with custom properties, glassmorphism, & reduced-motion support |
| Weather & Geocoding | Open-Meteo APIs (free, no API key required) |
| Music Embeds | YouTube IFrame Player API, Spotify Official Embed, SoundCloud Official Widget |
| Persistence | Browser `localStorage` |

---

## Project Structure

```text
TANSEN/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/       AppShell, DynamicWeatherBackdrop, WeatherWidget, MoodSelector,
│   │                     TrackCard, MusicEmbed, MiniPlayer, AmbientPanel, ConfirmModal,
│   │                     PlaylistPickerModal, StateBlocks
│   ├── context/          AppContext, PlayerContext, ToastContext
│   ├── data/             musicCatalog.js (60 slots: 38 verified + 22 needs_config),
│   │                     moodData.js, ambientCatalog.js
│   ├── hooks/            useDebounce, useDocumentTitle, useReducedMotion
│   ├── pages/            HomePage, DiscoverPage, LibraryPage, PlaylistsPage,
│   │                     HistoryPage, SettingsPage, AboutPage
│   ├── providers/
│   │   ├── youtube/      youtubeApiLoader.js, YouTubeEmbed.jsx
│   │   ├── spotify/      SpotifyEmbed.jsx
│   │   └── soundcloud/   soundcloudApiLoader.js, SoundCloudEmbed.jsx
│   ├── services/         weatherService, locationService, musicProviderService, storageService
│   ├── styles/           tokens.css, base.css, weather-themes.css, layout.css, components.css
│   ├── utils/            recommendationEngine, weatherMapper, timeMapper, embedUrlBuilder, validation
│   ├── App.jsx
│   └── main.jsx
├── tests/
│   └── core.test.js      Node test suite for engine, mappers, URL validation, catalog integrity
├── DEVELOPMENT_PLAN.md
├── TECHNICAL_DECISIONS.md
├── vite.config.js
└── package.json
```

---

## Recommendation Algorithm

Each track is evaluated deterministically against the active context:

$$\text{Score} = \text{Weather}(40) + \text{Mood}(40) + \text{Time}(20)$$

- **Weather Match (40 pts):** Direct tag match against `rainy`, `sunny`, `cloudy`, `thunderstorm`, `cold`, or `clear_night` (with partial genre keyword fallback).
- **Mood Match (40 pts):** Primary mood tag (`40 pts`), secondary mood tag (`34 pts`), or genre affinity fallback.
- **Time Match (20 pts):** Matches `morning` (05–11h), `afternoon` (12–16h), `evening` (17–20h), or `night` (21–04h).
- Verified playable tracks receive tie-breaker priority over `needs_config` expansion entries.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Run unit tests
npm test

# 3. Start local dev server
npm run dev

# 4. Build for production
npm run build

# 5. Preview production build
npm run preview
```

---

## Expanding the Music Catalog

Open `src/data/musicCatalog.js`. It includes **38 verified official embeds** across YouTube, Spotify, and SoundCloud (live-checked via official oEmbed endpoints) plus **22 expansion blueprint slots** marked `availabilityStatus: 'needs_config'`.

To enable an expansion slot:
1. Replace `contentId: ''` with a verified official YouTube video ID, Spotify `track/...` / `album/...` / `playlist/...` URI, or trusted `https://soundcloud.com/...` public track URL.
2. Change `availabilityStatus` from `'needs_config'` to `'verified'`.
3. Run `npm test` to validate URL safety and uniqueness.

---

## Deployment (Free Static Hosting)

### GitHub Pages
TANSEN uses `HashRouter` and relative `base: './'` in `vite.config.js` so refreshes work out of the box on subpath deployments.

```bash
VITE_BASE_PATH=/TANSEN/ npm run build
```
Publish the contents of `dist/` via GitHub Actions or the `gh-pages` branch.

### Vercel / Netlify
- **Build command:** `npm run build`
- **Output directory:** `dist`
- No environment variables or API keys required.

---

## Known Limitations

- **External Playback Control:** Third-party embeds govern playback availability.
  - *Spotify:* Logged-out browsers typically hear 30-second previews; full playback requires an active Spotify session. Basic Spotify iframes do not expose playback duration timers.
  - *YouTube:* Uploaders can disable embedding (error codes `101`/`150`); regional restrictions apply. TANSEN surfaces an immediate external link when embedding is blocked.
  - *SoundCloud:* Private or Go+ tracks cannot stream in embedded widgets.
- **Offline Weather:** Requires internet to fetch live Open-Meteo data. When offline or denied location access, TANSEN explicitly displays Demo Atmosphere Mode instead of inventing live weather.

---

## Credits & Attribution

- Weather & geocoding data provided by [Open-Meteo](https://open-meteo.com/).
- Music playback delivered legally by official [YouTube](https://www.youtube.com/), [Spotify](https://open.spotify.com/), and [SoundCloud](https://soundcloud.com/) embed players.
- Named in tribute to **Mian Tansen**, legendary classical musician celebrated for evoking seasons, rain, and emotions through melody.
