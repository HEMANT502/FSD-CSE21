import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, Sparkles, Compass, Disc3, ArrowRight } from 'lucide-react';
import { MUSIC_CATALOG } from '../data/musicCatalog.js';
import { getMoodMeta } from '../data/moodData.js';
import { getWeatherCategoryMeta } from '../utils/weatherMapper.js';
import { getDailyWeatherMix, getRecommendations } from '../utils/recommendationEngine.js';
import { useApp } from '../context/AppContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import WeatherWidget from '../components/WeatherWidget.jsx';
import MoodSelector from '../components/MoodSelector.jsx';
import TrackCard from '../components/TrackCard.jsx';
import AmbientPanel from '../components/AmbientPanel.jsx';

export default function HomePage() {
  useDocumentTitle('Dashboard');
  const { activeWeatherCategory, selectedMood, timeInfo, mixRefreshNonce, refreshDailyMix } = useApp();

  const moodMeta = getMoodMeta(selectedMood);
  const weatherMeta = getWeatherCategoryMeta(activeWeatherCategory);

  const dailyMix = useMemo(
    () =>
      getDailyWeatherMix(MUSIC_CATALOG, {
        weatherCategory: activeWeatherCategory,
        mood: selectedMood,
        timeBucket: timeInfo.bucket,
        refreshNonce: mixRefreshNonce,
        size: 6,
      }),
    [activeWeatherCategory, selectedMood, timeInfo.bucket, mixRefreshNonce]
  );

  const topPicks = useMemo(
    () =>
      getRecommendations(MUSIC_CATALOG, {
        weatherCategory: activeWeatherCategory,
        mood: selectedMood,
        timeBucket: timeInfo.bucket,
        limit: 9,
      }),
    [activeWeatherCategory, selectedMood, timeInfo.bucket]
  );

  return (
    <div className="stack-lg">
      {/* Greeting & Brand Header */}
      <div className="row-between" style={{ alignItems: 'flex-end' }}>
        <div>
          <span className="hero-eyebrow">
            <Sparkles size={13} /> Feel the Weather. Hear the Mood.
          </span>
          <h2 className="hero-title">
            {timeInfo.meta.greeting}. Tune into {weatherMeta.label.toLowerCase()} vibes.
          </h2>
          <p className="hero-subtitle">
            Curating legal embeds from YouTube, Spotify, and SoundCloud using a transparent 40% weather · 40% mood ·
            20% time-of-day scoring model.
          </p>
        </div>
        <Link to="/discover" className="btn btn-secondary">
          <Compass size={16} /> Explore Full Catalog
        </Link>
      </div>

      {/* Weather Hero + Location Controls */}
      <WeatherWidget />

      {/* Mood Selector */}
      <section aria-label="Mood selector">
        <div className="section-header">
          <div>
            <h2 className="section-title">How are you feeling right now?</h2>
            <p className="section-subtitle">
              Selected mood: <strong style={{ color: moodMeta.color }}>{moodMeta.label}</strong> — recommendations
              recalculate instantly.
            </p>
          </div>
        </div>
        <MoodSelector />
      </section>

      {/* Daily Weather Mix */}
      <section aria-label="Daily Weather Mix">
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <Disc3 size={20} style={{ color: 'var(--accent-primary)' }} />
              Daily Weather Mix
            </h2>
            <p className="section-subtitle">
              Deterministic mix for today’s {weatherMeta.label.toLowerCase()} sky, {moodMeta.label} mood, and{' '}
              {timeInfo.meta.label.toLowerCase()} hours.
            </p>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={refreshDailyMix}>
            <RefreshCw size={14} /> Refresh Mix
          </button>
        </div>

        <div className="track-grid">
          {dailyMix.map((rec) => (
            <TrackCard key={rec.track.id} track={rec.track} score={rec.score} reason={rec.reason} />
          ))}
        </div>
      </section>

      {/* Top Ranked Recommendations */}
      <section aria-label="Recommended for this moment">
        <div className="section-header">
          <div>
            <h2 className="section-title">Top Matches Right Now</h2>
            <p className="section-subtitle">
              Highest-scoring verified entries across YouTube, Spotify &amp; SoundCloud.
            </p>
          </div>
          <Link to="/discover" className="btn btn-ghost btn-sm">
            View all <ArrowRight size={14} />
          </Link>
        </div>

        <div className="track-grid">
          {topPicks.slice(0, 6).map((rec) => (
            <TrackCard key={`top-${rec.track.id}`} track={rec.track} score={rec.score} reason={rec.reason} />
          ))}
        </div>
      </section>

      {/* Ambient Soundscapes */}
      <AmbientPanel />
    </div>
  );
}
