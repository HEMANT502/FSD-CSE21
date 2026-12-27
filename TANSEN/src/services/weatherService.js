/**
 * Open-Meteo Weather API Service with coordinate-keyed caching (15 min TTL)
 * and transparent Demo Mode fallback (never disguised as live weather).
 */

import { readStorage, writeStorage, STORAGE_KEYS } from './storageService.js';
import {
  DEMO_WEATHER_PRESETS,
  getWmoConditionLabel,
  mapWeatherToCategory,
} from '../utils/weatherMapper.js';

const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;

function makeCacheKey(lat, lon) {
  return `${Number(lat).toFixed(2)},${Number(lon).toFixed(2)}`;
}

function getCachedWeather(lat, lon) {
  const cache = readStorage(STORAGE_KEYS.weatherCache, {});
  const key = makeCacheKey(lat, lon);
  const entry = cache[key];
  if (!entry || !entry.fetchedAt || !entry.data) return null;
  if (Date.now() - entry.fetchedAt > WEATHER_CACHE_TTL_MS) return null;
  return entry.data;
}

function setCachedWeather(lat, lon, data) {
  const cache = readStorage(STORAGE_KEYS.weatherCache, {});
  const key = makeCacheKey(lat, lon);
  const next = {
    ...cache,
    [key]: {
      fetchedAt: Date.now(),
      data,
    },
  };
  // Keep cache bounded to 10 recent coordinates
  const entries = Object.entries(next).slice(-10);
  writeStorage(STORAGE_KEYS.weatherCache, Object.fromEntries(entries));
}

export async function fetchCurrentWeather({ latitude, longitude, forceRefresh = false, signal } = {}) {
  const lat = Number(latitude);
  const lon = Number(longitude);

  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    throw new Error('Invalid coordinates provided for weather lookup.');
  }

  if (!forceRefresh) {
    const cached = getCachedWeather(lat, lon);
    if (cached) {
      return { ...cached, fromCache: true };
    }
  }

  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m',
    timezone: 'auto',
  });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);
  const onParentAbort = () => controller.abort();
  if (signal) signal.addEventListener('abort', onParentAbort, { once: true });

  try {
    const response = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Open-Meteo returned HTTP ${response.status}`);
    }

    const json = await response.json();
    if (!json || !json.current || typeof json.current.temperature_2m !== 'number') {
      throw new Error('Weather API returned an incomplete response.');
    }

    const current = json.current;
    const isDay = Number(current.is_day ?? 1);
    const weatherCode = Number(current.weather_code ?? 0);
    const temperature = Math.round(Number(current.temperature_2m));
    const category = mapWeatherToCategory({ weatherCode, temperature, isDay });

    const weatherData = {
      temperature,
      apparentTemperature: Number.isFinite(Number(current.apparent_temperature))
        ? Math.round(Number(current.apparent_temperature))
        : temperature,
      humidity: Number.isFinite(Number(current.relative_humidity_2m))
        ? Math.round(Number(current.relative_humidity_2m))
        : null,
      windSpeed: Number.isFinite(Number(current.wind_speed_10m))
        ? Math.round(Number(current.wind_speed_10m))
        : null,
      weatherCode,
      isDay,
      conditionLabel: getWmoConditionLabel(weatherCode, isDay),
      category,
      timezone: json.timezone || null,
      observationTime: current.time || new Date().toISOString(),
      source: 'live',
      fromCache: false,
      fetchedAt: new Date().toISOString(),
    };

    setCachedWeather(lat, lon, weatherData);
    return weatherData;
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw new Error('Weather request timed out. Switching to Demo Atmosphere is available below.');
    }
    throw err instanceof Error ? err : new Error('Unable to reach Open-Meteo Weather API.');
  } finally {
    clearTimeout(timeoutId);
    if (signal) signal.removeEventListener('abort', onParentAbort);
  }
}

export function buildDemoWeather(presetId = 'rainy') {
  const safeId = DEMO_WEATHER_PRESETS[presetId] ? presetId : 'rainy';
  const preset = DEMO_WEATHER_PRESETS[safeId];
  return {
    ...preset,
    category: safeId,
    timezone: null,
    observationTime: new Date().toISOString(),
    source: 'demo',
    fromCache: false,
    fetchedAt: new Date().toISOString(),
  };
}
