import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Compass, RotateCcw } from 'lucide-react';
import { MUSIC_CATALOG, VERIFIED_MUSIC_CATALOG } from '../data/musicCatalog.js';
import { MOODS } from '../data/moodData.js';
import { WEATHER_CATEGORIES } from '../utils/weatherMapper.js';
import { scoreTrack } from '../utils/recommendationEngine.js';
import { useApp } from '../context/AppContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import TrackCard from '../components/TrackCard.jsx';
import { EmptyState } from '../components/StateBlocks.jsx';

export default function DiscoverPage() {
  useDocumentTitle('Discover Music');
  const { activeWeatherCategory, selectedMood, timeInfo } = useApp();

  const [query, setQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState('all');
  const [weatherFilter, setWeatherFilter] = useState('all');
  const [platformFilter, setPlatformFilter] = useState('all');
  const [showUnconfigured, setShowUnconfigured] = useState(false);

  const scoredResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const targetWeather = weatherFilter === 'all' ? activeWeatherCategory : weatherFilter;
    const targetMood = moodFilter === 'all' ? selectedMood : moodFilter;

    return MUSIC_CATALOG.filter((track) => {
      if (!showUnconfigured && track.availabilityStatus === 'needs_config') return false;
      if (platformFilter !== 'all' && track.platform !== platformFilter) return false;
      if (moodFilter !== 'all' && !(track.moodTags || []).includes(moodFilter)) return false;
      if (weatherFilter !== 'all' && !(track.weatherTags || []).includes(weatherFilter)) return false;
      if (q) {
        const haystack = `${track.title} ${track.artist} ${track.genre} ${track.description || ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    })
      .map((track) =>
        scoreTrack(track, {
          weatherCategory: targetWeather,
          mood: targetMood,
          timeBucket: timeInfo.bucket,
        })
      )
      .sort((a, b) => {
        const aVer = a.track.availabilityStatus === 'verified' ? 1 : 0;
        const bVer = b.track.availabilityStatus === 'verified' ? 1 : 0;
        if (bVer !== aVer) return bVer - aVer;
        return b.score - a.score;
      });
  }, [query, moodFilter, weatherFilter, platformFilter, showUnconfigured, activeWeatherCategory, selectedMood, timeInfo.bucket]);

  const resetFilters = () => {
    setQuery('');
    setMoodFilter('all');
    setWeatherFilter('all');
    setPlatformFilter('all');
    setShowUnconfigured(false);
  };

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h2 className="section-title" style={{ fontSize: '1.6rem' }}>
            <Compass size={24} style={{ color: 'var(--accent-secondary)' }} />
            Discover Music
          </h2>
          <p className="section-subtitle">
            {VERIFIED_MUSIC_CATALOG.length} verified playable embeds across YouTube, Spotify &amp; SoundCloud (
            {MUSIC_CATALOG.length} total catalog schema slots).
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
          <RotateCcw size={14} /> Reset Filters
        </button>
      </div>

      {/* Search & Multi-Facet Filter Bar */}
      <section className="glass-card stack-md" aria-label="Search and filter music">
        <div className="filter-bar">
          <div className="input-with-icon">
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search title, artist, or genre…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search music catalog"
            />
          </div>

          <select
            className="select"
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value)}
            aria-label="Filter by mood"
          >
            <option value="all">All Moods</option>
            {MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                Mood: {m.label}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={weatherFilter}
            onChange={(e) => setWeatherFilter(e.target.value)}
            aria-label="Filter by weather"
          >
            <option value="all">All Weather</option>
            {Object.values(WEATHER_CATEGORIES).map((w) => (
              <option key={w.id} value={w.id}>
                Weather: {w.label}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            aria-label="Filter by platform"
          >
            <option value="all">All Platforms</option>
            <option value="youtube">YouTube</option>
            <option value="spotify">Spotify</option>
            <option value="soundcloud">SoundCloud</option>
          </select>
        </div>

        <div className="row-between">
          <span className="text-xs text-secondary">
            Showing <strong style={{ color: 'var(--text-primary)' }}>{scoredResults.length}</strong> entries ranked
            by weather, mood &amp; {timeInfo.meta.label.toLowerCase()} affinity.
          </span>

          <label className="row text-xs text-secondary" style={{ cursor: 'pointer', gap: 7 }}>
            <input
              type="checkbox"
              checked={showUnconfigured}
              onChange={(e) => setShowUnconfigured(e.target.checked)}
            />
            <SlidersHorizontal size={13} />
            Show unconfigured expansion slots ({MUSIC_CATALOG.length - VERIFIED_MUSIC_CATALOG.length})
          </label>
        </div>
      </section>

      {scoredResults.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching tracks found"
          message="Try clearing your search query or widening the mood, weather, or platform filters."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={resetFilters}>
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="track-grid">
          {scoredResults.map((rec) => (
            <TrackCard key={rec.track.id} track={rec.track} score={rec.score} reason={rec.reason} />
          ))}
        </div>
      )}
    </div>
  );
}
