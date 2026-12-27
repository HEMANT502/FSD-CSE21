import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PREFERENCES,
  STORAGE_KEYS,
  readStorage,
  writeStorage,
  removeStorage,
} from '../services/storageService.js';
import { buildDemoWeather, fetchCurrentWeather } from '../services/weatherService.js';
import { getGeolocationErrorMessage, requestBrowserLocation } from '../services/locationService.js';
import { getLocalTimeInfo } from '../utils/timeMapper.js';
import { getWeatherCategoryMeta } from '../utils/weatherMapper.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { useToast } from './ToastContext.jsx';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { notify } = useToast();

  // Persisted user data
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    ...(readStorage(STORAGE_KEYS.preferences, {}) || {}),
  }));
  const [favourites, setFavourites] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.favourites, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [playlists, setPlaylists] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.playlists, []);
    return Array.isArray(stored) ? stored : [];
  });
  const [history, setHistory] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.history, []);
    return Array.isArray(stored) ? stored : [];
  });

  // Live weather state
  const [weather, setWeather] = useState(() => {
    if (preferences.savedLocation) return null;
    return buildDemoWeather(preferences.demoPreset || 'rainy');
  });
  const [weatherLoading, setWeatherLoading] = useState(Boolean(preferences.savedLocation));
  const [weatherError, setWeatherError] = useState(null);
  const [locating, setLocating] = useState(false);

  // Clock refresh every minute for accurate time-of-day mapping
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(id);
  }, []);

  // Deterministic refresh nonce for Daily Weather Mix
  const [mixRefreshNonce, setMixRefreshNonce] = useState(0);

  // Playlist picker modal state
  const [playlistModalTrack, setPlaylistModalTrack] = useState(null);

  const weatherAbortRef = useRef(null);

  // Persist to LocalStorage whenever state changes
  useEffect(() => {
    writeStorage(STORAGE_KEYS.preferences, preferences);
  }, [preferences]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.favourites, favourites);
  }, [favourites]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.playlists, playlists);
  }, [playlists]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.history, history);
  }, [history]);

  // Derived mood, weather theme, time info, motion
  const selectedMood = preferences.preferredMood || 'relax';
  const activeWeatherCategory = weather?.category || preferences.demoPreset || 'rainy';
  const effectiveTheme =
    preferences.weatherThemeOverride && preferences.weatherThemeOverride !== 'auto'
      ? preferences.weatherThemeOverride
      : activeWeatherCategory;
  const reducedMotion = useReducedMotion(preferences.motionPreference);

  const timeInfo = useMemo(
    () => getLocalTimeInfo(now, weather?.timezone || preferences.savedLocation?.timezone || null),
    [now, weather?.timezone, preferences.savedLocation?.timezone]
  );

  // Apply root data attributes for CSS dynamic weather themes & motion
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-weather-theme', effectiveTheme);
    root.setAttribute('data-ui-theme', preferences.uiTheme || 'navy');
    root.setAttribute('data-motion', reducedMotion ? 'reduced' : 'full');
  }, [effectiveTheme, preferences.uiTheme, reducedMotion]);

  const loadWeatherForLocation = useCallback(
    async (location, { forceRefresh = false, silent = false } = {}) => {
      if (!location || !Number.isFinite(Number(location.latitude)) || !Number.isFinite(Number(location.longitude))) {
        return;
      }

      if (weatherAbortRef.current) {
        weatherAbortRef.current.abort();
      }
      const controller = new AbortController();
      weatherAbortRef.current = controller;

      setWeatherLoading(true);
      setWeatherError(null);

      try {
        const data = await fetchCurrentWeather({
          latitude: location.latitude,
          longitude: location.longitude,
          forceRefresh,
          signal: controller.signal,
        });
        setWeather(data);
        if (!silent) {
          notify(
            `Weather updated for ${location.name}: ${data.temperature}°C, ${data.conditionLabel}.`,
            'success'
          );
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        const message = err?.message || 'Unable to fetch live weather.';
        setWeatherError(message);
        setWeather((prev) => prev || buildDemoWeather(preferences.demoPreset || 'rainy'));
        if (!silent) {
          notify('Live weather unavailable — showing Demo Atmosphere fallback.', 'warning', 4500);
        }
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    },
    [notify, preferences.demoPreset]
  );

  // Fetch weather automatically if user already saved a location previously
  useEffect(() => {
    if (preferences.savedLocation) {
      loadWeatherForLocation(preferences.savedLocation, { silent: true });
    }
    return () => {
      if (weatherAbortRef.current) weatherAbortRef.current.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updatePreferences = useCallback((patch) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const setMood = useCallback(
    (moodId) => {
      setPreferences((prev) => ({ ...prev, preferredMood: moodId }));
      setMixRefreshNonce(0);
    },
    []
  );

  const selectLocation = useCallback(
    async (location) => {
      if (!location) return;
      const cleanLoc = {
        name: location.name,
        admin1: location.admin1 || '',
        country: location.country || '',
        latitude: Number(location.latitude),
        longitude: Number(location.longitude),
        timezone: location.timezone || null,
        source: location.source || 'manual',
      };
      setPreferences((prev) => ({ ...prev, savedLocation: cleanLoc }));
      setMixRefreshNonce(0);
      await loadWeatherForLocation(cleanLoc, { forceRefresh: true });
    },
    [loadWeatherForLocation]
  );

  const detectCurrentLocation = useCallback(async () => {
    setLocating(true);
    setWeatherError(null);
    try {
      const location = await requestBrowserLocation();
      await selectLocation(location);
    } catch (err) {
      const msg = getGeolocationErrorMessage(err?.message);
      setWeatherError(msg);
      notify(msg, 'warning', 5000);
    } finally {
      setLocating(false);
    }
  }, [notify, selectLocation]);

  const useDemoWeather = useCallback(
    (presetId) => {
      setPreferences((prev) => ({ ...prev, demoPreset: presetId }));
      setWeather(buildDemoWeather(presetId));
      setWeatherError(null);
      setWeatherLoading(false);
      const meta = getWeatherCategoryMeta(presetId);
      notify(`Switched to Demo Atmosphere: ${meta.label}`, 'info');
    },
    [notify]
  );

  const refreshWeather = useCallback(() => {
    if (preferences.savedLocation) {
      loadWeatherForLocation(preferences.savedLocation, { forceRefresh: true });
    } else {
      setWeather(buildDemoWeather(preferences.demoPreset || 'rainy'));
      notify('Using Demo Atmosphere. Pick a city or use your location for live weather.', 'info');
    }
  }, [loadWeatherForLocation, notify, preferences.demoPreset, preferences.savedLocation]);

  // Favourites actions
  const isFavourite = useCallback((trackId) => favourites.includes(trackId), [favourites]);

  const toggleFavourite = useCallback(
    (track) => {
      if (!track || !track.id) return;
      const alreadySaved = favourites.includes(track.id);
      if (alreadySaved) {
        setFavourites((prev) => prev.filter((id) => id !== track.id));
        notify(`Removed "${track.title}" from Favourites.`, 'info');
      } else {
        setFavourites((prev) => (prev.includes(track.id) ? prev : [track.id, ...prev]));
        notify(`Saved "${track.title}" to Favourites.`, 'success');
      }
    },
    [favourites, notify]
  );

  // Playlists CRUD
  const createPlaylist = useCallback(
    (name, description = '') => {
      const trimmed = String(name || '').trim().slice(0, 60);
      if (!trimmed) return null;
      const newPlaylist = {
        id: `pl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        description: String(description || '').trim().slice(0, 160),
        trackIds: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setPlaylists((prev) => [newPlaylist, ...prev]);
      notify(`Created playlist "${trimmed}".`, 'success');
      return newPlaylist;
    },
    [notify]
  );

  const renamePlaylist = useCallback(
    (playlistId, name, description) => {
      const trimmed = String(name || '').trim().slice(0, 60);
      if (!trimmed) return false;
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id === playlistId
            ? {
                ...pl,
                name: trimmed,
                description: description !== undefined ? String(description).trim().slice(0, 160) : pl.description,
                updatedAt: new Date().toISOString(),
              }
            : pl
        )
      );
      notify(`Updated playlist "${trimmed}".`, 'success');
      return true;
    },
    [notify]
  );

  const deletePlaylist = useCallback(
    (playlistId) => {
      setPlaylists((prev) => prev.filter((pl) => pl.id !== playlistId));
      notify('Playlist deleted.', 'info');
    },
    [notify]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId, trackId) => {
      const target = playlists.find((pl) => pl.id === playlistId);
      if (!target) return;
      if (target.trackIds.includes(trackId)) {
        notify('Track is already in that playlist.', 'info');
        return;
      }
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id !== playlistId || pl.trackIds.includes(trackId)
            ? pl
            : {
                ...pl,
                trackIds: [trackId, ...pl.trackIds],
                updatedAt: new Date().toISOString(),
              }
        )
      );
      notify('Added to playlist.', 'success');
    },
    [notify, playlists]
  );

  const removeTrackFromPlaylist = useCallback(
    (playlistId, trackId) => {
      setPlaylists((prev) =>
        prev.map((pl) =>
          pl.id !== playlistId
            ? pl
            : {
                ...pl,
                trackIds: pl.trackIds.filter((id) => id !== trackId),
                updatedAt: new Date().toISOString(),
              }
        )
      );
      notify('Removed track from playlist.', 'info');
    },
    [notify]
  );

  // History logging — cleanly separates 'selected' vs authentic provider 'played' events
  const recordHistoryEvent = useCallback(
    (track, eventType = 'selected') => {
      if (!track || !track.id) return;
      const safeEvent = eventType === 'played' ? 'played' : 'selected';
      const entry = {
        id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        trackId: track.id,
        title: track.title,
        artist: track.artist,
        platform: track.platform,
        eventType: safeEvent,
        mood: selectedMood,
        weatherCategory: activeWeatherCategory,
        timestamp: new Date().toISOString(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, 200));
    },
    [activeWeatherCategory, selectedMood]
  );

  // Clear actions
  const clearHistory = useCallback(() => {
    setHistory([]);
    removeStorage(STORAGE_KEYS.history);
    notify('Listening & selection history cleared.', 'info');
  }, [notify]);

  const clearFavourites = useCallback(() => {
    setFavourites([]);
    removeStorage(STORAGE_KEYS.favourites);
    notify('All favourites cleared.', 'info');
  }, [notify]);

  const clearPlaylists = useCallback(() => {
    setPlaylists([]);
    removeStorage(STORAGE_KEYS.playlists);
    notify('All playlists cleared.', 'info');
  }, [notify]);

  // Export & Import JSON data
  const buildExportPayload = useCallback(
    () => ({
      app: 'TANSEN',
      version: 1,
      exportedAt: new Date().toISOString(),
      preferences,
      favourites,
      playlists,
      history,
    }),
    [favourites, history, playlists, preferences]
  );

  const importUserData = useCallback(
    (validatedData) => {
      if (validatedData.preferences) {
        setPreferences((prev) => ({ ...prev, ...validatedData.preferences }));
      }
      if (validatedData.favourites) setFavourites(validatedData.favourites);
      if (validatedData.playlists) setPlaylists(validatedData.playlists);
      if (validatedData.history) setHistory(validatedData.history);
      notify('Backup imported successfully.', 'success');
    },
    [notify]
  );

  const refreshDailyMix = useCallback(() => {
    setMixRefreshNonce((n) => n + 1);
    notify('Daily Weather Mix refreshed.', 'info');
  }, [notify]);

  const value = {
    preferences,
    updatePreferences,
    selectedMood,
    setMood,
    weather,
    weatherLoading,
    weatherError,
    locating,
    activeWeatherCategory,
    effectiveTheme,
    timeInfo,
    reducedMotion,
    selectLocation,
    detectCurrentLocation,
    useDemoWeather,
    refreshWeather,
    favourites,
    isFavourite,
    toggleFavourite,
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    history,
    recordHistoryEvent,
    clearHistory,
    clearFavourites,
    clearPlaylists,
    buildExportPayload,
    importUserData,
    mixRefreshNonce,
    refreshDailyMix,
    playlistModalTrack,
    setPlaylistModalTrack,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
