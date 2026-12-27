# Weather Application

A simple, clean, and responsive Weather Application built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. It displays real-time weather details and a 5-day forecast using the free **Open-Meteo** APIs—no API keys, login, or backend required.

## Project Objectives

- Build a beginner-to-intermediate frontend project with clean, readable code that is easy to understand and explain.
- Fetch and display real-time weather data and a 5-day forecast from free public APIs.
- Practice asynchronous JavaScript (`async/await`, `fetch`, `try/catch/finally`, `AbortController`), DOM manipulation, `localStorage`, and responsive CSS layouts.
- Handle edge cases gracefully (empty input, invalid city names, network errors, timeouts, duplicate requests, and stale API responses).

## Features

- Search weather by city name with whitespace normalization, length validation, quick clear button, and `Escape` key support.
- Current location weather using the Browser Geolocation API with race-condition guards and explicit denied/unavailable/timeout errors.
- Current weather card showing:
  - City name, optional state/region, and country
  - Local date and time (in the city's timezone) plus last-updated timestamp and IANA timezone
  - Manual **Refresh** button to re-fetch live data cleanly
  - Dynamic day/night weather icon based on WMO weather codes and `is_day`
  - Current temperature and feels-like temperature
  - Weather condition description
- Weather details cards:
  - Humidity (`%`)
  - Wind speed (`km/h` or `mph`)
  - Precipitation (`mm`)
  - Sunrise and Sunset times
- 5-day weather forecast with day name, date, weather icon, condition label, maximum/minimum temperatures, and accessible card summaries.
- Temperature unit toggle (`°C` / `°F`) saved in `localStorage`.
- Dark mode and Light mode toggle with system `prefers-color-scheme` fallback, dynamic `theme-color` meta sync, and `localStorage` persistence.
- Save and remove **Favorite Cities** using validated `localStorage` persistence (active city highlighted).
- View and clear **Recent Searches** (up to 5 unique cities) using validated `localStorage` persistence.
- Loading spinner, dismissible error banner, and clear messages for empty/short queries, unknown cities, API errors, timeouts, and offline failures.
- Request cancellation and sequence checks so older API responses or delayed geolocation callbacks cannot overwrite newer searches.
- Accessibility features: skip link, `role="search"`, live screen reader announcements (`#status-announcer`), `aria-current="true"` on active chips, `prefers-reduced-motion` support, and comfortable coarse-pointer touch targets.
- Safe DOM rendering using `textContent` and `createElement` to prevent unsafe HTML injection.
- Fully responsive design for desktop, laptop, tablet, and mobile devices.

## Technologies Used

- **HTML5** (semantic markup and accessibility attributes)
- **CSS3** (CSS custom properties, Flexbox, Grid, media queries)
- **Vanilla JavaScript (ES6+)** (`const`/`let`, arrow functions, `async/await`, Fetch API, `AbortController`, DOM APIs, `Intl.DateTimeFormat`, `localStorage`)
- **Browser Geolocation API**
- **Custom SVG Weather Icons** (stored locally in `assets/icons/`)

## APIs Used

Both APIs are provided for free by [Open-Meteo](https://open-meteo.com/en/docs) and require no API key or authentication:

1. **Open-Meteo Geocoding API** — converts a city name into latitude and longitude:
   ```
   https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json
   ```
2. **Open-Meteo Weather Forecast API** — fetches current weather and a 5-day daily forecast:
   ```
   https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=5
   ```

## Folder Structure

```text
FSD-CSE21/Weather-App/
├── index.html
├── style.css
├── script.js
├── README.md
├── tests/
│   └── weather.test.mjs
└── assets/
    └── icons/
        ├── clear-day.svg
        ├── clear-night.svg
        ├── cloudy.svg
        ├── drizzle.svg
        ├── fog.svg
        ├── partly-cloudy-day.svg
        ├── partly-cloudy-night.svg
        ├── rain.svg
        ├── showers.svg
        ├── showers-night.svg
        ├── snow.svg
        └── thunderstorm.svg
```

## How to Run the Project

1. **Open directly in a browser**
   - Double-click `index.html` or open it with any modern browser (Chrome, Firefox, Edge, Safari).

2. **Or run with a local server (recommended)**
   - **VS Code:** Install the *Live Server* extension, right-click `index.html`, and click *Open with Live Server*.
   - **Python:** Run the following command inside the project folder:
     ```bash
     python3 -m http.server 8000
     ```
     Then open `http://localhost:8000` in your browser.

   *(Note: Some browsers restrict the Geolocation API to `https://` or `http://localhost`.)*

## Local Verification & Testing

Run the syntax check and automated verification suite (requires Node.js 20+, no extra dependencies):

```bash
cd Weather-App
node --check script.js
node --test tests/weather.test.mjs
```

The test suite verifies:
- All 12 SVG icons exist and contain valid `<svg>` markup.
- Every icon referenced in `WEATHER_CODES` exists on disk.
- Every `document.getElementById(...)` call in `script.js` matches an element in `index.html`.
- CSS braces are balanced.
- Unit conversion, weather code day/night mapping, time/date formatting guards, query normalization, city label formatting, `localStorage` sanitization, and null-safe DOM rendering.

## Troubleshooting

- **Geolocation blocked:** Open the app via `http://localhost:8000` or HTTPS instead of a `file://` URL, or search by city name manually.
- **No weather loaded:** Confirm internet connectivity and verify Open-Meteo endpoints are reachable.
- **Stale preferences:** Clear site `localStorage` entries prefixed with `weatherApp_` in browser DevTools to reset saved defaults.

## How the Application Works

1. On startup, `initApp()` restores the saved theme, temperature unit, favorite cities, and recent searches from `localStorage`. It then loads the most recent city, first favorite city, or **London** by default.
2. When a user searches for a city:
   - Empty input is rejected with an inline error message.
   - A new `AbortController` and request ID cancel any previous in-flight request so stale responses never overwrite newer results.
   - `geocodeCity()` calls the Open-Meteo Geocoding API to get coordinates.
   - `fetchWeatherData()` calls the Open-Meteo Weather API with `timezone=auto` and `forecast_days=5`.
3. `getWeatherInfo()` maps the WMO `weather_code` and `is_day` value to a readable description and matching SVG icon from `assets/icons/`.
4. `renderWeather()` updates the DOM safely using `textContent` and `createElement`.
5. Clicking **My Location** uses `navigator.geolocation.getCurrentPosition()` and fetches weather for those coordinates.
6. Toggling `°C`/`°F` converts temperatures and wind speeds immediately in memory without making another API request.

## Screenshots

Add screenshots of your running application here:

- **Light Mode (Desktop):** `assets/screenshots/desktop-light.png` *(placeholder — add your screenshot)*
- **Dark Mode (Desktop):** `assets/screenshots/desktop-dark.png` *(placeholder — add your screenshot)*
- **Mobile View:** `assets/screenshots/mobile.png` *(placeholder — add your screenshot)*

## Deployment Instructions (GitHub Pages)

- **Option A — Inside `FSD-CSE21` repository:**
  1. Push your commits on `main` to GitHub.
  2. Open repository **Settings → Pages**.
  3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, then click **Save**.
  4. Once deployed, access the app at `https://<username>.github.io/FSD-CSE21/Weather-App/`.

- **Option B — Standalone repository:**
  1. Push the contents of `Weather-App/` to a dedicated public repository.
  2. Enable **GitHub Pages** from the **`main`** branch **`/ (root)`** folder.
  3. Open the published HTTPS URL (which also enables browser geolocation).

## Limitations

- Geolocation displays coordinates rather than a street/city name because Open-Meteo does not provide a reverse-geocoding endpoint and no third-party APIs are used.
- When a search matches multiple cities with the same name (e.g., Springfield), the app selects the top result returned by Open-Meteo (`count=1`).
- An active internet connection is required to fetch live weather data (offline response caching is not enabled to keep the implementation simple).
