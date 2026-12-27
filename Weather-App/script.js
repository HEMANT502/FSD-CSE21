/* =========================================================
   Weather Application - Vanilla JavaScript (ES6+)
   APIs: Open-Meteo Geocoding API & Open-Meteo Weather API
   ========================================================= */

'use strict';

// API Endpoints (free, no API key required)
const GEOCODING_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

// LocalStorage Keys
const STORAGE_KEYS = {
  theme: 'weatherApp_theme',
  unit: 'weatherApp_unit',
  favorites: 'weatherApp_favorites',
  recent: 'weatherApp_recent',
};

const MAX_RECENT_SEARCHES = 5;
const MAX_QUERY_LENGTH = 100;
const REQUEST_TIMEOUT_MS = 10000;
const THEME_COLORS = {
  light: '#f8fafc',
  dark: '#0f172a',
};

// Application State
const state = {
  unit: 'C', // 'C' or 'F'
  theme: 'light', // 'light' or 'dark'
  currentCity: null,
  weatherData: null,
  favorites: [],
  recentSearches: [],
  activeRequestId: 0,
  activeController: null,
  inFlightKey: null,
  lastUpdatedAt: null,
  isLocating: false,
};

// DOM Elements
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchClearBtn = document.getElementById('search-clear-btn');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const unitCBtn = document.getElementById('unit-c');
const unitFBtn = document.getElementById('unit-f');
const themeToggleBtn = document.getElementById('theme-toggle');
const themeColorMeta = document.getElementById('theme-color-meta');

const loadingEl = document.getElementById('loading');
const errorBox = document.getElementById('error-box');
const errorMessageEl = document.getElementById('error-message');
const errorDismissBtn = document.getElementById('error-dismiss-btn');
const statusAnnouncerEl = document.getElementById('status-announcer');
const weatherContainer = document.getElementById('weather-container');

const cityNameEl = document.getElementById('city-name');
const localTimeEl = document.getElementById('local-time');
const lastUpdatedEl = document.getElementById('last-updated');
const refreshBtn = document.getElementById('refresh-btn');
const favoriteBtn = document.getElementById('favorite-btn');
const favoriteBtnText = document.getElementById('favorite-btn-text');
const weatherIconEl = document.getElementById('weather-icon');
const temperatureEl = document.getElementById('temperature');
const weatherDescriptionEl = document.getElementById('weather-description');
const feelsLikeEl = document.getElementById('feels-like');

const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('wind-speed');
const precipitationEl = document.getElementById('precipitation');
const sunriseEl = document.getElementById('sunrise');
const sunsetEl = document.getElementById('sunset');

const forecastListEl = document.getElementById('forecast-list');
const favoritesListEl = document.getElementById('favorites-list');
const recentListEl = document.getElementById('recent-list');
const clearRecentBtn = document.getElementById('clear-recent-btn');

// WMO Weather Code Mapping (Open-Meteo documentation)
const WEATHER_CODES = {
  0: { label: 'Clear sky', dayIcon: 'clear-day.svg', nightIcon: 'clear-night.svg' },
  1: { label: 'Mainly clear', dayIcon: 'clear-day.svg', nightIcon: 'clear-night.svg' },
  2: { label: 'Partly cloudy', dayIcon: 'partly-cloudy-day.svg', nightIcon: 'partly-cloudy-night.svg' },
  3: { label: 'Overcast', dayIcon: 'cloudy.svg', nightIcon: 'cloudy.svg' },
  45: { label: 'Fog', dayIcon: 'fog.svg', nightIcon: 'fog.svg' },
  48: { label: 'Depositing rime fog', dayIcon: 'fog.svg', nightIcon: 'fog.svg' },
  51: { label: 'Light drizzle', dayIcon: 'drizzle.svg', nightIcon: 'drizzle.svg' },
  53: { label: 'Moderate drizzle', dayIcon: 'drizzle.svg', nightIcon: 'drizzle.svg' },
  55: { label: 'Dense drizzle', dayIcon: 'drizzle.svg', nightIcon: 'drizzle.svg' },
  56: { label: 'Freezing drizzle', dayIcon: 'drizzle.svg', nightIcon: 'drizzle.svg' },
  57: { label: 'Dense freezing drizzle', dayIcon: 'drizzle.svg', nightIcon: 'drizzle.svg' },
  61: { label: 'Slight rain', dayIcon: 'rain.svg', nightIcon: 'rain.svg' },
  63: { label: 'Moderate rain', dayIcon: 'rain.svg', nightIcon: 'rain.svg' },
  65: { label: 'Heavy rain', dayIcon: 'rain.svg', nightIcon: 'rain.svg' },
  66: { label: 'Freezing rain', dayIcon: 'rain.svg', nightIcon: 'rain.svg' },
  67: { label: 'Heavy freezing rain', dayIcon: 'rain.svg', nightIcon: 'rain.svg' },
  71: { label: 'Slight snow', dayIcon: 'snow.svg', nightIcon: 'snow.svg' },
  73: { label: 'Moderate snow', dayIcon: 'snow.svg', nightIcon: 'snow.svg' },
  75: { label: 'Heavy snow', dayIcon: 'snow.svg', nightIcon: 'snow.svg' },
  77: { label: 'Snow grains', dayIcon: 'snow.svg', nightIcon: 'snow.svg' },
  80: { label: 'Slight rain showers', dayIcon: 'showers.svg', nightIcon: 'showers-night.svg' },
  81: { label: 'Moderate rain showers', dayIcon: 'showers.svg', nightIcon: 'showers-night.svg' },
  82: { label: 'Violent rain showers', dayIcon: 'rain.svg', nightIcon: 'rain.svg' },
  85: { label: 'Slight snow showers', dayIcon: 'snow.svg', nightIcon: 'snow.svg' },
  86: { label: 'Heavy snow showers', dayIcon: 'snow.svg', nightIcon: 'snow.svg' },
  95: { label: 'Thunderstorm', dayIcon: 'thunderstorm.svg', nightIcon: 'thunderstorm.svg' },
  96: { label: 'Thunderstorm with hail', dayIcon: 'thunderstorm.svg', nightIcon: 'thunderstorm.svg' },
  99: { label: 'Thunderstorm with heavy hail', dayIcon: 'thunderstorm.svg', nightIcon: 'thunderstorm.svg' },
};

/**
 * Returns weather label and icon path based on WMO weather code and day/night flag.
 */
const getWeatherInfo = (code, isDay = 1) => {
  const info = WEATHER_CODES[code] || {
    label: 'Unknown weather',
    dayIcon: 'cloudy.svg',
    nightIcon: 'cloudy.svg',
  };
  const iconFile = isDay === 0 ? info.nightIcon : info.dayIcon;
  return {
    label: info.label,
    iconPath: `assets/icons/${iconFile}`,
  };
};

/**
 * Safe LocalStorage helpers.
 */
const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Ignore storage errors (e.g., private browsing quota restrictions)
  }
};

const isValidCityRecord = (item) =>
  Boolean(
    item &&
      typeof item === 'object' &&
      typeof item.name === 'string' &&
      item.name.trim().length > 0 &&
      typeof item.latitude === 'number' &&
      Number.isFinite(item.latitude) &&
      typeof item.longitude === 'number' &&
      Number.isFinite(item.longitude)
  );

const sanitizeCityList = (rawList, maxItems = Infinity) => {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  const clean = [];

  for (const item of rawList) {
    if (!isValidCityRecord(item)) continue;
    const id = createCityKey(item.latitude, item.longitude);
    if (seen.has(id)) continue;
    seen.add(id);
    clean.push({
      id,
      name: item.name.trim(),
      country: typeof item.country === 'string' ? item.country.trim() : '',
      region: typeof item.region === 'string' ? item.region.trim() : '',
      latitude: item.latitude,
      longitude: item.longitude,
    });
    if (clean.length >= maxItems) break;
  }

  return clean;
};

/**
 * Conversion and formatting helpers.
 */
const celsiusToFahrenheit = (celsius) => (celsius * 9) / 5 + 32;

const formatTemperature = (celsius, includeUnit = true) => {
  if (typeof celsius !== 'number' || !Number.isFinite(celsius)) return '—';
  const value = state.unit === 'F' ? celsiusToFahrenheit(celsius) : celsius;
  const rounded = Math.round(value);
  return includeUnit ? `${rounded}°${state.unit}` : `${rounded}°`;
};

const formatWindSpeed = (kmh) => {
  if (typeof kmh !== 'number' || !Number.isFinite(kmh) || kmh < 0) return '—';
  if (state.unit === 'F') {
    return `${(kmh * 0.621371).toFixed(1)} mph`;
  }
  return `${kmh.toFixed(1)} km/h`;
};

const formatTimeFromIso = (isoString) => {
  if (typeof isoString !== 'string' || !isoString.includes('T')) return '—';
  const timePart = isoString.split('T')[1];
  const [hourStr, minuteStr] = timePart.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return '—';
  }
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  const paddedMinute = String(minute).padStart(2, '0');
  return `${hour12}:${paddedMinute} ${period}`;
};

const formatLocalDateTime = (timezone) => {
  try {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: timezone || undefined,
    }).format(new Date());
  } catch (error) {
    return 'Local time unavailable';
  }
};

const formatForecastDay = (dateString, index) => {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return { day: `Day ${index + 1}`, date: '—' };
  }

  const parts = dateString.split('-').map(Number);
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  if (Number.isNaN(date.getTime())) {
    return { day: `Day ${index + 1}`, date: '—' };
  }

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);

  if (index === 0) return { day: 'Today', date: formattedDate };
  if (index === 1) return { day: 'Tomorrow', date: formattedDate };

  const dayName = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(date);

  return { day: dayName, date: formattedDate };
};

/**
 * Generates a unique, consistent key for a city using coordinates.
 */
const createCityKey = (latitude, longitude) =>
  `${Number(latitude).toFixed(3)}_${Number(longitude).toFixed(3)}`;

/**
 * Formats a city label cleanly with optional state/region and country.
 */
const formatCityLabel = (city, includeRegion = true) => {
  if (!city) return '—';
  const parts = [city.name];
  if (includeRegion && city.region && city.region !== city.name) {
    parts.push(city.region);
  }
  if (city.country && city.country !== city.region) {
    parts.push(city.country);
  }
  return parts.join(', ');
};

/**
 * UI State Helpers (Loading & Error display).
 */
const showLoading = (isLoading) => {
  loadingEl.hidden = !isLoading;
  searchBtn.disabled = isLoading;
  locationBtn.disabled = isLoading;
  if (refreshBtn) {
    refreshBtn.disabled = isLoading;
  }
};

const showError = (message) => {
  errorMessageEl.textContent = message;
  errorBox.hidden = false;
};

const clearError = () => {
  errorMessageEl.textContent = '';
  errorBox.hidden = true;
};

const announceStatus = (message) => {
  if (!statusAnnouncerEl) return;
  statusAnnouncerEl.textContent = '';
  // Force screen readers to re-announce identical consecutive updates
  window.setTimeout(() => {
    statusAnnouncerEl.textContent = message;
  }, 20);
};

/**
 * Fetch wrapper with timeout and AbortController support.
 */
const fetchJson = async (url, signal) => {
  const timeoutController = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    timeoutController.abort();
  }, REQUEST_TIMEOUT_MS);

  const forwardAbort = () => timeoutController.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      const abortErr = new Error('Request cancelled');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    signal.addEventListener('abort', forwardAbort, { once: true });
  }

  try {
    const response = await fetch(url, { signal: timeoutController.signal });
    if (!response.ok) {
      const httpError = new Error(`Unable to fetch weather data (HTTP ${response.status}).`);
      httpError.isHttpError = true;
      throw httpError;
    }
    return await response.json();
  } catch (error) {
    if (error.isHttpError) {
      throw error;
    }
    if (error.name === 'AbortError') {
      if (timedOut) {
        throw new Error('Request timed out. Please check your connection and try again.');
      }
      throw error;
    }
    throw new Error('Network error. Please check your internet connection.');
  } finally {
    clearTimeout(timer);
    if (signal) {
      signal.removeEventListener('abort', forwardAbort);
    }
  }
};

/**
 * Converts a city name into geographic coordinates using Open-Meteo Geocoding API.
 */
const geocodeCity = async (cityQuery, signal) => {
  const params = new URLSearchParams({
    name: cityQuery,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const data = await fetchJson(`${GEOCODING_API_URL}?${params.toString()}`, signal);

  if (!data || !Array.isArray(data.results) || data.results.length === 0) {
    throw new Error(`City "${cityQuery}" not found. Please check the spelling and try again.`);
  }

  const place = data.results[0];
  return {
    id: createCityKey(place.latitude, place.longitude),
    name: place.name,
    region: place.admin1 || '',
    country: place.country || '',
    latitude: place.latitude,
    longitude: place.longitude,
  };
};

/**
 * Fetches current weather and 5-day forecast from Open-Meteo Weather API.
 */
const fetchWeatherData = async (latitude, longitude, signal) => {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
    ].join(','),
    timezone: 'auto',
    forecast_days: '5',
  });

  const data = await fetchJson(`${WEATHER_API_URL}?${params.toString()}`, signal);

  if (!data || !data.current || !data.daily) {
    throw new Error('Incomplete weather data received from the server.');
  }

  return data;
};

/**
 * Cancels any pending API request and returns a fresh request token.
 */
const startNewRequest = (requestKey) => {
  if (state.activeController) {
    state.activeController.abort();
  }
  state.isLocating = false;
  state.activeRequestId += 1;
  state.activeController = new AbortController();
  state.inFlightKey = requestKey;
  return {
    requestId: state.activeRequestId,
    signal: state.activeController.signal,
  };
};

/**
 * Normalizes and validates a city query string before calling the geocoding API.
 */
const normalizeCityQuery = (rawQuery) => {
  if (typeof rawQuery !== 'string') return '';
  return rawQuery.replace(/\s+/g, ' ').trim();
};

/**
 * Loads weather for a city name (Geocoding -> Weather API).
 */
const loadWeatherByCityName = async (rawQuery) => {
  const query = normalizeCityQuery(rawQuery);

  if (!query) {
    showError('Please enter a city name to search.');
    cityInput.focus();
    return;
  }

  if (query.length < 2) {
    showError('Please enter at least 2 characters for the city name.');
    cityInput.focus();
    return;
  }

  if (query.length > MAX_QUERY_LENGTH) {
    showError(`City name must be ${MAX_QUERY_LENGTH} characters or fewer.`);
    cityInput.focus();
    return;
  }

  const requestKey = `city:${query.toLowerCase()}`;
  // Prevent duplicate in-flight requests for the same query
  if (state.inFlightKey === requestKey) {
    return;
  }

  clearError();
  showLoading(true);
  const { requestId, signal } = startNewRequest(requestKey);

  try {
    const city = await geocodeCity(query, signal);
    const weather = await fetchWeatherData(city.latitude, city.longitude, signal);

    // Ignore stale responses if a newer search started
    if (requestId !== state.activeRequestId) return;

    state.currentCity = city;
    state.weatherData = weather;
    state.lastUpdatedAt = new Date();
    addRecentSearch(city);
    renderWeather();
    renderFavorites();
    renderRecentSearches();
  } catch (error) {
    if (error.name === 'AbortError' || requestId !== state.activeRequestId) return;
    showError(error.message || 'Something went wrong while fetching weather data.');
  } finally {
    if (requestId === state.activeRequestId) {
      state.inFlightKey = null;
      showLoading(false);
    }
  }
};

/**
 * Loads weather directly from coordinates (used by Favorites, Recent, and Geolocation).
 */
const loadWeatherByCoords = async (city, saveToRecent = false, force = false) => {
  const requestKey = `coords:${createCityKey(city.latitude, city.longitude)}`;
  if (!force && state.inFlightKey === requestKey) {
    return;
  }

  clearError();
  showLoading(true);
  const { requestId, signal } = startNewRequest(requestKey);

  try {
    const weather = await fetchWeatherData(city.latitude, city.longitude, signal);

    if (requestId !== state.activeRequestId) return;

    state.currentCity = city;
    state.weatherData = weather;
    state.lastUpdatedAt = new Date();
    if (saveToRecent) {
      addRecentSearch(city);
    }
    renderWeather();
    renderFavorites();
    renderRecentSearches();
  } catch (error) {
    if (error.name === 'AbortError' || requestId !== state.activeRequestId) return;
    showError(error.message || 'Unable to load weather for this location.');
  } finally {
    if (requestId === state.activeRequestId) {
      state.inFlightKey = null;
      showLoading(false);
    }
  }
};

/**
 * Renders current weather, weather details, and 5-day forecast safely using textContent.
 */
const renderWeather = () => {
  const city = state.currentCity;
  const data = state.weatherData;
  if (!city || !data) return;

  const { current, daily, timezone } = data;
  const currentInfo = getWeatherInfo(current.weather_code, current.is_day);

  // Current weather section
  cityNameEl.textContent = formatCityLabel(city, true);
  localTimeEl.textContent = formatLocalDateTime(timezone);
  if (lastUpdatedEl && state.lastUpdatedAt) {
    const updatedTime = new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(state.lastUpdatedAt);
    lastUpdatedEl.textContent = timezone
      ? `Updated ${updatedTime} · ${timezone}`
      : `Updated ${updatedTime}`;
    lastUpdatedEl.hidden = false;
  }
  weatherIconEl.src = currentInfo.iconPath;
  weatherIconEl.alt = currentInfo.label;
  temperatureEl.textContent = formatTemperature(current.temperature_2m, true);
  weatherDescriptionEl.textContent = currentInfo.label;
  feelsLikeEl.textContent = `Feels like ${formatTemperature(current.apparent_temperature, true)}`;

  // Weather details
  const humidity = current.relative_humidity_2m;
  humidityEl.textContent =
    typeof humidity === 'number' && Number.isFinite(humidity) ? `${Math.round(humidity)}%` : '—';
  windSpeedEl.textContent = formatWindSpeed(current.wind_speed_10m);
  const precip = current.precipitation;
  precipitationEl.textContent =
    typeof precip === 'number' && Number.isFinite(precip) ? `${precip.toFixed(1)} mm` : '0.0 mm';
  sunriseEl.textContent = formatTimeFromIso(daily.sunrise?.[0]);
  sunsetEl.textContent = formatTimeFromIso(daily.sunset?.[0]);

  // Update favorite button state
  const isFav = state.favorites.some((fav) => fav.id === city.id);
  favoriteBtn.classList.toggle('is-saved', isFav);
  favoriteBtn.setAttribute('aria-pressed', String(isFav));
  favoriteBtn.setAttribute('aria-label', isFav ? 'Remove from favorites' : 'Add to favorites');
  favoriteBtnText.textContent = isFav ? 'Saved' : 'Save';

  // 5-day forecast cards
  forecastListEl.innerHTML = '';
  const dailyTimes = Array.isArray(daily.time) ? daily.time : [];
  const daysToShow = Math.min(5, dailyTimes.length);

  for (let i = 0; i < daysToShow; i += 1) {
    const info = getWeatherInfo(daily.weather_code?.[i], 1);
    const { day, date } = formatForecastDay(dailyTimes[i], i);

    const card = document.createElement('article');
    card.className = 'card forecast-card';
    card.setAttribute('role', 'listitem');
    const maxText = formatTemperature(daily.temperature_2m_max?.[i], false);
    const minText = formatTemperature(daily.temperature_2m_min?.[i], false);
    card.setAttribute(
      'aria-label',
      `${day}, ${date}: ${info.label}, high ${maxText}, low ${minText}`
    );

    const dayEl = document.createElement('p');
    dayEl.className = 'forecast-day';
    dayEl.textContent = day;

    const dateEl = document.createElement('p');
    dateEl.className = 'forecast-date';
    dateEl.textContent = date;

    const iconEl = document.createElement('img');
    iconEl.className = 'forecast-icon';
    iconEl.src = info.iconPath;
    iconEl.alt = info.label;
    iconEl.width = 44;
    iconEl.height = 44;

    const conditionEl = document.createElement('p');
    conditionEl.className = 'forecast-condition';
    conditionEl.textContent = info.label;

    const tempsEl = document.createElement('div');
    tempsEl.className = 'forecast-temps';

    const maxEl = document.createElement('span');
    maxEl.className = 'forecast-max';
    maxEl.textContent = maxText;

    const minEl = document.createElement('span');
    minEl.className = 'forecast-min';
    minEl.textContent = minText;

    tempsEl.append(maxEl, minEl);
    card.append(dayEl, dateEl, iconEl, conditionEl, tempsEl);
    forecastListEl.appendChild(card);
  }

  weatherContainer.hidden = false;
};

/**
 * Favorites management (LocalStorage).
 */
const toggleFavoriteCity = () => {
  const city = state.currentCity;
  if (!city) return;

  const exists = state.favorites.some((fav) => fav.id === city.id);
  if (exists) {
    state.favorites = state.favorites.filter((fav) => fav.id !== city.id);
    announceStatus(`Removed ${city.name} from favorites.`);
  } else {
    state.favorites = [city, ...state.favorites];
    announceStatus(`Saved ${city.name} to favorites.`);
  }

  writeStorage(STORAGE_KEYS.favorites, state.favorites);
  renderWeather();
  renderFavorites();
};

const removeFavoriteCity = (cityId) => {
  state.favorites = state.favorites.filter((fav) => fav.id !== cityId);
  writeStorage(STORAGE_KEYS.favorites, state.favorites);
  if (state.currentCity) {
    renderWeather();
  }
  renderFavorites();
};

const renderFavorites = () => {
  favoritesListEl.innerHTML = '';

  if (state.favorites.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-text';
    empty.textContent = 'No favorite cities saved yet.';
    favoritesListEl.appendChild(empty);
    return;
  }

  state.favorites.forEach((city) => {
    const isActive = Boolean(state.currentCity && state.currentCity.id === city.id);
    const chip = document.createElement('div');
    chip.className = isActive ? 'city-chip is-active' : 'city-chip';
    chip.setAttribute('role', 'listitem');

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'city-chip-btn';
    selectBtn.textContent = formatCityLabel(city, false);
    if (isActive) {
      selectBtn.setAttribute('aria-current', 'true');
    }
    selectBtn.addEventListener('click', () => {
      cityInput.value = city.name;
      updateSearchClearButton();
      loadWeatherByCoords(city, false);
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'city-chip-remove';
    removeBtn.textContent = '×';
    removeBtn.setAttribute('aria-label', `Remove ${city.name} from favorites`);
    removeBtn.addEventListener('click', () => removeFavoriteCity(city.id));

    chip.append(selectBtn, removeBtn);
    favoritesListEl.appendChild(chip);
  });
};

/**
 * Recent searches management (LocalStorage).
 */
const addRecentSearch = (city) => {
  const filtered = state.recentSearches.filter((item) => item.id !== city.id);
  state.recentSearches = [city, ...filtered].slice(0, MAX_RECENT_SEARCHES);
  writeStorage(STORAGE_KEYS.recent, state.recentSearches);
  renderRecentSearches();
};

const clearRecentSearches = () => {
  state.recentSearches = [];
  writeStorage(STORAGE_KEYS.recent, []);
  renderRecentSearches();
  announceStatus('Recent searches cleared.');
};

const renderRecentSearches = () => {
  recentListEl.innerHTML = '';
  clearRecentBtn.hidden = state.recentSearches.length === 0;

  if (state.recentSearches.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-text';
    empty.textContent = 'No recent searches yet.';
    recentListEl.appendChild(empty);
    return;
  }

  state.recentSearches.forEach((city) => {
    const isActive = Boolean(state.currentCity && state.currentCity.id === city.id);
    const chip = document.createElement('div');
    chip.className = isActive ? 'city-chip is-active' : 'city-chip';
    chip.setAttribute('role', 'listitem');

    const selectBtn = document.createElement('button');
    selectBtn.type = 'button';
    selectBtn.className = 'city-chip-btn';
    selectBtn.textContent = formatCityLabel(city, false);
    if (isActive) {
      selectBtn.setAttribute('aria-current', 'true');
    }
    selectBtn.addEventListener('click', () => {
      cityInput.value = city.name;
      updateSearchClearButton();
      loadWeatherByCoords(city, true);
    });

    chip.appendChild(selectBtn);
    recentListEl.appendChild(chip);
  });
};

/**
 * Theme & Temperature Unit Controls.
 */
const getInitialTheme = () => {
  const saved = readStorage(STORAGE_KEYS.theme, null);
  if (saved === 'dark' || saved === 'light') return saved;
  if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
};

const applyTheme = (theme, persist = true) => {
  state.theme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', THEME_COLORS[state.theme]);
  }
  themeToggleBtn.setAttribute(
    'aria-label',
    state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  );
  if (persist) {
    writeStorage(STORAGE_KEYS.theme, state.theme);
  }
};

const applyUnit = (unit) => {
  state.unit = unit === 'F' ? 'F' : 'C';
  const isCelsius = state.unit === 'C';
  unitCBtn.classList.toggle('active', isCelsius);
  unitCBtn.setAttribute('aria-pressed', String(isCelsius));
  unitFBtn.classList.toggle('active', !isCelsius);
  unitFBtn.setAttribute('aria-pressed', String(!isCelsius));
  writeStorage(STORAGE_KEYS.unit, state.unit);

  if (state.weatherData) {
    renderWeather();
    announceStatus(`Temperature unit changed to ${state.unit === 'F' ? 'Fahrenheit' : 'Celsius'}.`);
  }
};

/**
 * Gets user's current position via Browser Geolocation API.
 */
const handleCurrentLocation = () => {
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by your browser.');
    return;
  }

  if (state.isLocating) {
    return;
  }

  clearError();
  const { requestId: geoRequestId } = startNewRequest('geolocation');
  state.isLocating = true;
  showLoading(true);

  navigator.geolocation.getCurrentPosition(
    (position) => {
      state.isLocating = false;
      if (geoRequestId !== state.activeRequestId) return;

      state.inFlightKey = null;
      const { latitude, longitude } = position.coords || {};
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        showLoading(false);
        showError('Received invalid coordinates from your browser. Please search manually.');
        return;
      }
      const city = {
        id: createCityKey(latitude, longitude),
        name: 'Current Location',
        region: '',
        country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
        latitude,
        longitude,
      };
      loadWeatherByCoords(city, false, true);
    },
    (error) => {
      state.isLocating = false;
      if (geoRequestId !== state.activeRequestId) return;

      state.inFlightKey = null;
      showLoading(false);
      if (error.code === error.PERMISSION_DENIED) {
        showError('Location access was denied. Please search for a city manually.');
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        showError('Your location is currently unavailable. Please search for a city manually.');
      } else if (error.code === error.TIMEOUT) {
        showError('Location request timed out. Please try again.');
      } else {
        showError('Unable to retrieve your current location.');
      }
    },
    { timeout: 10000 }
  );
};

const updateSearchClearButton = () => {
  if (!searchClearBtn) return;
  searchClearBtn.hidden = cityInput.value.length === 0;
};

/**
 * Event Listeners & Initialization.
 */
const initApp = () => {
  // Load saved preferences and validate persisted city lists
  const hasSavedTheme = readStorage(STORAGE_KEYS.theme, null);
  const initialTheme = getInitialTheme();
  const savedUnit = readStorage(STORAGE_KEYS.unit, 'C');
  state.favorites = sanitizeCityList(readStorage(STORAGE_KEYS.favorites, []));
  state.recentSearches = sanitizeCityList(
    readStorage(STORAGE_KEYS.recent, []),
    MAX_RECENT_SEARCHES
  );

  applyTheme(initialTheme, hasSavedTheme === 'dark' || hasSavedTheme === 'light');
  applyUnit(savedUnit);
  renderFavorites();
  renderRecentSearches();

  // Form search submit
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    loadWeatherByCityName(cityInput.value);
  });

  // Search input clear toggle, Escape shortcut, and stale error reset
  cityInput.addEventListener('input', () => {
    updateSearchClearButton();
    if (!errorBox.hidden) {
      clearError();
    }
  });

  cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (cityInput.value) {
        cityInput.value = '';
        updateSearchClearButton();
      }
      clearError();
    }
  });

  if (searchClearBtn) {
    searchClearBtn.addEventListener('click', () => {
      cityInput.value = '';
      updateSearchClearButton();
      clearError();
      cityInput.focus();
    });
  }

  if (errorDismissBtn) {
    errorDismissBtn.addEventListener('click', () => {
      clearError();
      cityInput.focus();
    });
  }

  updateSearchClearButton();

  // Geolocation button
  locationBtn.addEventListener('click', handleCurrentLocation);

  // Unit toggle buttons
  unitCBtn.addEventListener('click', () => applyUnit('C'));
  unitFBtn.addEventListener('click', () => applyUnit('F'));

  // Theme toggle button
  themeToggleBtn.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark');
  });

  // Save/remove favorite city
  favoriteBtn.addEventListener('click', toggleFavoriteCity);

  // Manual refresh current weather
  if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
      if (state.currentCity) {
        loadWeatherByCoords(state.currentCity, false, true);
      }
    });
  }

  // Clear recent searches
  clearRecentBtn.addEventListener('click', clearRecentSearches);

  // Load initial city (most recent search, first favorite, or default London)
  const initialCity = state.recentSearches[0] || state.favorites[0] || {
    id: createCityKey(51.5072, -0.1276),
    name: 'London',
    country: 'United Kingdom',
    latitude: 51.5072,
    longitude: -0.1276,
  };
  loadWeatherByCoords(initialCity, false);
};

initApp();
