# TANSEN — Development Plan

**Tagline:** *Feel the Weather. Hear the Mood.*

This document tracks all planned features, completed milestones, pending manual verification, known limitations, and testing status. Only verified features are marked complete.

---

## Architecture Overview

```
src/
  assets/               Static local branding assets
  components/           AppShell, DynamicWeatherBackdrop, WeatherWidget, MoodSelector,
                        TrackCard, MusicEmbed, MiniPlayer, AmbientPanel, ConfirmModal,
                        PlaylistPickerModal, StateBlocks
  pages/                HomePage, DiscoverPage, LibraryPage, PlaylistsPage,
                        HistoryPage, SettingsPage, AboutPage
  services/             weatherService, locationService, musicProviderService, storageService
  providers/
    youtube/            YouTube IFrame Player API loader & component
    spotify/            Official Spotify Embed iframe component
    soundcloud/         Official SoundCloud Widget API loader & component
  hooks/                useDebounce, useDocumentTitle, useReducedMotion
  context/              AppContext, PlayerContext, ToastContext
  data/                 musicCatalog (60 slots: 38 verified + 22 needs_config), moodData, ambientCatalog
  utils/                recommendationEngine, weatherMapper, timeMapper, embedUrlBuilder, validation
  styles/               tokens, base, weather-themes, layout, components
  App.jsx               Route shell (`HashRouter`)
  main.jsx              Entry point
```

---

## Phase Roadmap

### Phase 1: Workspace Inspection, Setup & Design System
- [x] Inspect workspace (confirmed empty directory, Node v24.16.0, npm 11.13.0)
- [x] Install minimal dependencies (`react`, `react-dom`, `react-router-dom`, `lucide-react`, `recharts`, `vite`, `@vitejs/plugin-react`)
- [x] Configure Vite (`vite.config.js`) with relative/configurable `base` path for GitHub Pages
- [x] Build dark cinematic glassmorphism design system (`src/styles/`)
- [x] Implement responsive shell (desktop sidebar, top bar, mobile bottom navigation)

### Phase 2: Weather & Location Integration
- [x] Open-Meteo Weather API client with 15-min caching, timeout, and structured error handling
- [x] Open-Meteo Geocoding API manual city search with 400ms debounce
- [x] Browser Geolocation API with explicit user-initiated permission flow
- [x] Weather fallback / Demo Mode (explicitly labelled, never disguised as live weather)
- [x] Local persistence for selected/default location

### Phase 3: Music Catalog & Smart Recommendation Engine
- [x] Curated `src/data/musicCatalog.js` (38 oEmbed-verified official YouTube/Spotify/SoundCloud entries + 22 clearly flagged `needs_config` blueprint slots)
- [x] Mood data (`Happy`, `Sad`, `Romantic`, `Relax`, `Focus`, `Energetic`)
- [x] Weighted recommendation engine (40% weather, 40% mood, 20% time)
- [x] Transparent recommendation explanations & deduplication
- [x] Fallback recommendations when exact matches are scarce

### Phase 4: External Music Provider Integrations
- [x] Trusted URL validation & embed URL builders (`src/utils/embedUrlBuilder.js`)
- [x] YouTube IFrame Player API integration (`src/providers/youtube/`) with error handling (`2, 5, 100, 101, 150`) and playback state events
- [x] Official Spotify Embed integration (`src/providers/spotify/`) supporting tracks, albums & playlists
- [x] Official SoundCloud Widget integration (`src/providers/soundcloud/`) supporting public track/playlist URLs and widget events
- [x] Unified `MusicEmbed` component & single-active-player coordinator in `PlayerContext` (using `sessionIdRef` for stale-callback safety)
- [x] Persistent `MiniPlayer` bar without fake progress/play controls for non-controllable embeds

### Phase 5: Personal Music Library, Playlists, Search & History
- [x] Favourites add/remove with LocalStorage persistence
- [x] Full playlist CRUD (create, rename, delete, add/remove tracks)
- [x] Recently selected vs provider-reported played history tracking
- [x] Search by title, artist, genre + multi-facet filters (mood, weather, platform, availability status)

### Phase 6: Daily Weather Mix, Ambient Sounds, Analytics & Dynamic Themes
- [x] Deterministic Daily Weather Mix (seeded by date + weather + mood + time bucket, manual refresh option)
- [x] Curated Ambient Sounds experience (Rain, Thunder, Ocean, Forest, Fireplace) using verified external YouTube embeds
- [x] Listening Analytics dashboard with Recharts (distinctly separating selection stats from provider-reported playback events)
- [x] Dynamic CSS weather themes (Rainy, Sunny, Cloudy, Night, Thunderstorm, Cold) honoring `prefers-reduced-motion` and user motion preference

### Phase 7: Settings, Accessibility, Security & Error Handling
- [x] Settings page (preferred mood, default location, theme override, UI tone, motion preference, destructive clears with confirmation modal)
- [x] Safe JSON data export and schema-validated JSON data import
- [x] Reusable loading skeletons, empty states, error states with retry
- [x] Keyboard navigation (`Escape` closes modals, skip link, focus-visible rings, ARIA labels, semantic HTML)
- [x] Strict CSP-friendly code (no `dangerouslySetInnerHTML`, strict domain allowlists)

### Phase 8: Testing, Verification, Documentation & Deployment Prep
- [x] Unit tests (`tests/core.test.js` — 6/6 passing)
- [x] Production build verification (`npm run build` succeeds)
- [x] GitHub Pages deployment workflow (`.github/workflows/deploy.yml`)
- [x] Complete `README.md` with setup, architecture, algorithm, limitations, and deployment instructions
- [ ] Interactive live browser QA across desktop/mobile viewports (blocked: Chrome remote debugging port not enabled in this environment)

---

## Known Issues & Limitations
- Automated browser visual/live-embed QA could not attach to Chrome (`DevToolsActivePort` missing). Enable Chrome remote debugging at `chrome://inspect/#remote-debugging` or test directly in your browser at `http://localhost:5173/`.
- Third-party embeds (Spotify, YouTube, SoundCloud) enforce their own availability, DRM, cookie, preview-only, or login policies; TANSEN surfaces native controls and external links rather than faking playback.
- 22 catalog expansion slots beyond the 38 live-verified entries are explicitly marked `availabilityStatus: 'needs_config'` so contributors can expand to 60+ playable tracks cleanly without invented IDs.

---

## Testing Status
- **Unit Tests (`npm test`):** 6/6 passed
- **Live Open-Meteo API Check:** Passed (`Mumbai` weather 26.4°C, `Tokyo` geocoding)
- **Live Catalog oEmbed Verification:** 38/38 passed (dead `5y-Gk-h_OrA` replaced with verified classical & rain entries)
- **Production Build (`npm run build`):** Passed cleanly
- **Dev Server:** Running at `http://localhost:5173/`
- **Live Browser QA:** Pending manual check (or Chrome remote debugging enabled)
