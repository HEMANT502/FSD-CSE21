/**
 * Open-Meteo Geocoding & Browser Geolocation services.
 * Zero API keys required. Explicit user action triggers geolocation permission.
 */

const GEOCODING_ENDPOINT = 'https://geocoding-api.open-meteo.com/v1/search';

export const POPULAR_FALLBACK_CITIES = [
  { name: 'Mumbai', country: 'India', admin1: 'Maharashtra', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata' },
  { name: 'New Delhi', country: 'India', admin1: 'Delhi', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata' },
  { name: 'Bengaluru', country: 'India', admin1: 'Karnataka', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata' },
  { name: 'London', country: 'United Kingdom', admin1: 'England', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  { name: 'Tokyo', country: 'Japan', admin1: 'Tokyo', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo' },
  { name: 'New York', country: 'United States', admin1: 'New York', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' },
];

export async function searchCities(query, { signal, count = 6 } = {}) {
  const trimmed = String(query || '').trim();
  if (trimmed.length < 2) {
    return { results: [], error: null };
  }

  const params = new URLSearchParams({
    name: trimmed,
    count: String(count),
    language: 'en',
    format: 'json',
  });

  try {
    const response = await fetch(`${GEOCODING_ENDPOINT}?${params.toString()}`, { signal });
    if (!response.ok) {
      return {
        results: [],
        error: `City search returned HTTP ${response.status}. Please try again shortly.`,
      };
    }

    const data = await response.json();
    if (!data || !Array.isArray(data.results)) {
      return { results: [], error: null };
    }

    const results = data.results
      .filter((item) => Number.isFinite(Number(item.latitude)) && Number.isFinite(Number(item.longitude)))
      .map((item) => ({
        id: `${item.id || `${item.latitude}-${item.longitude}`}`,
        name: item.name,
        admin1: item.admin1 || '',
        country: item.country || '',
        latitude: Number(item.latitude),
        longitude: Number(item.longitude),
        timezone: item.timezone || null,
        source: 'manual',
      }));

    return { results, error: null };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return { results: [], error: null, aborted: true };
    }
    return {
      results: [],
      error: 'Unable to reach Open-Meteo Geocoding API. Check your internet connection or try a quick city preset.',
    };
  }
}

export function requestBrowserLocation({ timeoutMs = 10000 } = {}) {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('UNSUPPORTED'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          name: 'Current Location',
          country: '',
          admin1: '',
          latitude: Number(position.coords.latitude.toFixed(4)),
          longitude: Number(position.coords.longitude.toFixed(4)),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
          source: 'geolocation',
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          reject(new Error('PERMISSION_DENIED'));
        } else if (error.code === error.TIMEOUT) {
          reject(new Error('TIMEOUT'));
        } else {
          reject(new Error('POSITION_UNAVAILABLE'));
        }
      },
      {
        enableHighAccuracy: false,
        timeout: timeoutMs,
        maximumAge: 5 * 60 * 1000,
      }
    );
  });
}

export function getGeolocationErrorMessage(code) {
  switch (code) {
    case 'PERMISSION_DENIED':
      return 'Location permission was denied. You can search for your city manually instead.';
    case 'TIMEOUT':
      return 'Location detection timed out. Please try again or search for a city manually.';
    case 'UNSUPPORTED':
      return 'Your browser does not support Geolocation. Please search for your city manually.';
    default:
      return 'Could not detect your position right now. Try searching for a city manually.';
  }
}
