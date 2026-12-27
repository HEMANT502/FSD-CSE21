import { AudioLines, CloudSun, Cpu, ShieldCheck, Radio, HeartHandshake } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { MUSIC_CATALOG, VERIFIED_MUSIC_CATALOG } from '../data/musicCatalog.js';

export default function AboutPage() {
  useDocumentTitle('About TANSEN');

  return (
    <div className="stack-lg">
      <section className="glass-card-hero">
        <span className="hero-eyebrow">
          <AudioLines size={13} /> About TANSEN
        </span>
        <h2 className="hero-title">Feel the Weather. Hear the Mood.</h2>
        <p className="hero-subtitle">
          TANSEN is a free, zero-API-key, weather-aware music discovery platform designed to pair your real-world
          atmosphere, selected mood, and local time of day with legally embedded streams from official music platforms.
        </p>
      </section>

      <div className="grid-2">
        <section className="glass-card stack-sm">
          <h3 className="row" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            <Cpu size={19} color="var(--accent-primary)" /> Recommendation Engine
          </h3>
          <p className="text-sm text-secondary">
            Every card is scored deterministically in pure JavaScript — no paid AI APIs or black-box tracking:
          </p>
          <ul className="text-sm text-secondary stack-sm" style={{ paddingLeft: 18, margin: '6px 0 0' }}>
            <li>
              <strong style={{ color: 'var(--text-primary)' }}>40% Weather Match:</strong> Rainy, Sunny, Cloudy,
              Thunderstorm, Cold, or Clear Night.
            </li>
            <li>
              <strong style={{ color: 'var(--text-primary)' }}>40% Mood Match:</strong> Happy, Sad, Romantic, Relax,
              Focus, or Energetic.
            </li>
            <li>
              <strong style={{ color: 'var(--text-primary)' }}>20% Time of Day:</strong> Morning, Afternoon, Evening,
              or Night.
            </li>
          </ul>
          <p className="text-xs text-muted" style={{ marginTop: 6 }}>
            Catalog holds {VERIFIED_MUSIC_CATALOG.length} verified playable entries and{' '}
            {MUSIC_CATALOG.length - VERIFIED_MUSIC_CATALOG.length} explicitly flagged expansion slots.
          </p>
        </section>

        <section className="glass-card stack-sm">
          <h3 className="row" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            <CloudSun size={19} color="var(--accent-secondary)" /> Free Weather &amp; Privacy
          </h3>
          <p className="text-sm text-secondary">
            Live weather and city lookup are powered by the free Open-Meteo Weather and Geocoding APIs. Browser
            geolocation is requested only when you click “Use My Location”.
          </p>
          <p className="text-sm text-secondary">
            No accounts, no backend database, and no tracking cookies from TANSEN. Your favourites, playlists,
            preferences, and history remain strictly in your browser’s <code>localStorage</code>.
          </p>
        </section>

        <section className="glass-card stack-sm">
          <h3 className="row" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            <Radio size={19} color="var(--color-success)" /> Official Embed Architecture
          </h3>
          <p className="text-sm text-secondary">
            TANSEN never hosts, downloads, scrapes, or redistributes copyrighted music. Only one embedded player is
            mounted at a time to prevent overlapping audio:
          </p>
          <ul className="text-sm text-secondary stack-sm" style={{ paddingLeft: 18, margin: '6px 0 0' }}>
            <li>
              <strong style={{ color: '#ff8a8c' }}>YouTube:</strong> Official IFrame Player API with error fallback
              and authentic playback state events.
            </li>
            <li>
              <strong style={{ color: '#6ef09c' }}>Spotify:</strong> Official Embed iframe (native controls; preview
              lengths depend on your Spotify session).
            </li>
            <li>
              <strong style={{ color: '#ffaa6e' }}>SoundCloud:</strong> Official HTML5 Widget &amp; Widget API for
              public tracks.
            </li>
          </ul>
        </section>

        <section className="glass-card stack-sm">
          <h3 className="row" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            <ShieldCheck size={19} color="#fbbf24" /> Tech Stack &amp; Attribution
          </h3>
          <p className="text-sm text-secondary">
            Built with React, Vite, React Router, Lucide React icons, Recharts analytics, and bespoke CSS3
            glassmorphism themes.
          </p>
          <p className="text-sm text-secondary row" style={{ gap: 6, marginTop: 6 }}>
            <HeartHandshake size={16} color="var(--accent-secondary)" />
            Named in tribute to <strong>Mian Tansen</strong>, legendary classical musician celebrated for evoking
            rain, seasons, and moods through melody.
          </p>
          <p className="text-xs text-muted" style={{ marginTop: 4 }}>
            Weather data by Open-Meteo.com · Playback provided directly by YouTube, Spotify, and SoundCloud.
          </p>
        </section>
      </div>
    </div>
  );
}
