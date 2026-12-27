/**
 * Safe LocalStorage wrapper with JSON parsing guards and quota protection.
 */

export const STORAGE_KEYS = {
  favourites: 'tansen_favourites_v1',
  playlists: 'tansen_playlists_v1',
  history: 'tansen_history_v1',
  preferences: 'tansen_preferences_v1',
  weatherCache: 'tansen_weather_cache_v1',
};

export const DEFAULT_PREFERENCES = {
  preferredMood: 'relax',
  savedLocation: null, // { name, country, latitude, longitude, timezone, source }
  weatherThemeOverride: 'auto',
  uiTheme: 'navy', // 'navy' | 'midnight' | 'dusk'
  motionPreference: 'system', // 'system' | 'full' | 'reduced'
  demoPreset: 'rainy',
};

export function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
