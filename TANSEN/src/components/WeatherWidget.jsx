import { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  Navigation,
  Search,
  RefreshCw,
  Droplets,
  Wind,
  Thermometer,
  Clock,
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  Snowflake,
  MoonStar,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { POPULAR_FALLBACK_CITIES, searchCities } from '../services/locationService.js';
import { WEATHER_CATEGORIES, getWeatherCategoryMeta } from '../utils/weatherMapper.js';

const WEATHER_ICONS = {
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  Snowflake,
  MoonStar,
};

export default function WeatherWidget() {
  const {
    preferences,
    weather,
    weatherLoading,
    weatherError,
    locating,
    activeWeatherCategory,
    timeInfo,
    selectLocation,
    detectCurrentLocation,
    useDemoWeather,
    refreshWeather,
  } = useApp();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searchError, setSearchError] = useState(null);
  const [searching, setSearching] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchWrapRef = useRef(null);

  const debouncedQuery = useDebounce(query, 400);
  const catMeta = getWeatherCategoryMeta(activeWeatherCategory);
  const WeatherIcon = WEATHER_ICONS[catMeta.icon] || Cloud;

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      setSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    setSearching(true);
    setSearchError(null);

    searchCities(trimmed, { signal: controller.signal }).then(({ results: list, error, aborted }) => {
      if (aborted) return;
      setSearching(false);
      if (error) {
        setSearchError(error);
        setResults([]);
      } else {
        setResults(list);
      }
      setDropdownOpen(true);
    });

    return () => controller.abort();
  }, [debouncedQuery]);

  // Close city dropdown when clicking outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleChooseCity = (city) => {
    setQuery('');
    setResults([]);
    setDropdownOpen(false);
    selectLocation(city);
  };

  const isDemo = !weather || weather.source === 'demo';
  const locationLabel =
    !isDemo && preferences.savedLocation
      ? `${preferences.savedLocation.name}${preferences.savedLocation.country ? `, ${preferences.savedLocation.country}` : ''}`
      : 'Demo Atmosphere';

  return (
    <div className="dashboard-top-grid">
      {/* Primary Weather Atmosphere Card */}
      <section className="glass-card-hero" aria-label="Current weather conditions">
        <div className="row-between" style={{ alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ marginBottom: 10 }}>
              <span className={`chip ${isDemo ? 'chip-warning' : 'chip-success'}`}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: isDemo ? 'var(--color-warning)' : 'var(--color-success)',
                  }}
                />
                {isDemo ? 'Demo Mode (Not Live)' : weather?.fromCache ? 'Live · Cached' : 'Live Open-Meteo'}
              </span>
              <span className="chip chip-accent">
                <Clock size={12} /> {timeInfo.meta.label} · {timeInfo.formatted}
              </span>
            </div>

            <div className="row" style={{ gap: 16, alignItems: 'center' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 20,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--accent-secondary)',
                  flexShrink: 0,
                }}
              >
                <WeatherIcon size={32} />
              </div>

              <div>
                {weatherLoading && !weather ? (
                  <div className="skeleton" style={{ width: 120, height: 48 }} />
                ) : (
                  <div className="weather-temp-big">{weather ? `${weather.temperature}°C` : '--'}</div>
                )}
                <div className="row" style={{ gap: 8, marginTop: 4 }}>
                  <span style={{ fontWeight: 600 }}>{weather?.conditionLabel || catMeta.label}</span>
                  <span className="text-muted">·</span>
                  <span className="text-sm text-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} /> {locationLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn-icon"
            onClick={refreshWeather}
            disabled={weatherLoading}
            title="Refresh weather"
            aria-label="Refresh weather"
          >
            <RefreshCw size={17} className={weatherLoading ? 'spin-icon' : ''} />
          </button>
        </div>

        <p className="text-sm text-secondary" style={{ marginTop: 12 }}>
          {catMeta.description}
        </p>

        <div className="weather-stats-grid">
          <div className="stat-tile">
            <div className="stat-tile-label">
              <Thermometer size={13} /> Feels Like
            </div>
            <div className="stat-tile-value">
              {weather?.apparentTemperature != null ? `${weather.apparentTemperature}°C` : '—'}
            </div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-label">
              <Droplets size={13} /> Humidity
            </div>
            <div className="stat-tile-value">{weather?.humidity != null ? `${weather.humidity}%` : '—'}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-label">
              <Wind size={13} /> Wind
            </div>
            <div className="stat-tile-value">{weather?.windSpeed != null ? `${weather.windSpeed} km/h` : '—'}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-tile-label">
              <Sparkles size={13} /> Theme Key
            </div>
            <div className="stat-tile-value" style={{ fontSize: '0.98rem' }}>
              {catMeta.label}
            </div>
          </div>
        </div>

        {weatherError && (
          <div
            className="row"
            style={{
              marginTop: 14,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(251,191,36,0.1)',
              border: '1px solid rgba(251,191,36,0.3)',
              fontSize: '0.8rem',
              color: '#fde68a',
            }}
          >
            <AlertTriangle size={15} style={{ flexShrink: 0 }} />
            <span>{weatherError}</span>
          </div>
        )}
      </section>

      {/* Location Search & Demo Fallback Card */}
      <section className="glass-card stack-md" aria-label="Location and atmosphere controls">
        <div>
          <h2 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Location & Sky Control</h2>
          <p className="text-xs text-secondary" style={{ marginTop: 3 }}>
            Powered by free Open-Meteo Geocoding & Weather APIs. No API key needed.
          </p>
        </div>

        <div ref={searchWrapRef} style={{ position: 'relative' }}>
          <div className="input-with-icon">
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search city (e.g., Mumbai, London, Tokyo)…"
              value={query}
              onFocus={() => {
                if (results.length > 0 || searchError) setDropdownOpen(true);
              }}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search for a city"
            />
          </div>

          {dropdownOpen && (query.trim().length >= 2 || searchError) && (
            <div className="search-dropdown" role="listbox" aria-label="City search results">
              {searching && (
                <div className="search-dropdown-item text-xs text-secondary">Searching Open-Meteo…</div>
              )}
              {!searching && searchError && (
                <div className="search-dropdown-item text-xs" style={{ color: '#fde68a' }}>
                  {searchError}
                </div>
              )}
              {!searching && !searchError && results.length === 0 && (
                <div className="search-dropdown-item text-xs text-secondary">
                  No matching cities found for “{query.trim()}”.
                </div>
              )}
              {!searching &&
                results.map((city) => (
                  <button
                    key={city.id}
                    type="button"
                    className="search-dropdown-item"
                    onClick={() => handleChooseCity(city)}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{city.name}</div>
                      <div className="text-xs text-muted">
                        {[city.admin1, city.country].filter(Boolean).join(', ')}
                      </div>
                    </div>
                    <span className="text-xs text-muted">
                      {city.latitude.toFixed(1)}, {city.longitude.toFixed(1)}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={detectCurrentLocation}
          disabled={locating}
        >
          <Navigation size={15} />
          {locating ? 'Requesting permission…' : 'Use My Location'}
        </button>

        <div className="stack-sm">
          <span className="text-xs text-muted">Quick Cities</span>
          <div className="row" style={{ gap: 6 }}>
            {POPULAR_FALLBACK_CITIES.map((city) => (
              <button
                key={city.name}
                type="button"
                className="pill-btn"
                style={{ padding: '5px 10px', fontSize: '0.77rem' }}
                onClick={() => handleChooseCity(city)}
              >
                {city.name}
              </button>
            ))}
          </div>
        </div>

        <div className="divider" />

        <div className="stack-sm">
          <span className="text-xs text-muted">Demo Atmosphere Presets (Explicit Fallback Mode)</span>
          <div className="row" style={{ gap: 6 }}>
            {Object.values(WEATHER_CATEGORIES).map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`pill-btn ${isDemo && activeWeatherCategory === cat.id ? 'active' : ''}`}
                style={{ padding: '5px 10px', fontSize: '0.76rem' }}
                onClick={() => useDemoWeather(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
