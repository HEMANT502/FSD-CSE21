import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search, Library, Compass } from 'lucide-react';
import { findTrackById } from '../data/musicCatalog.js';
import { AMBIENT_SOUNDS } from '../data/ambientCatalog.js';
import { useApp } from '../context/AppContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import TrackCard from '../components/TrackCard.jsx';
import { EmptyState } from '../components/StateBlocks.jsx';

export default function LibraryPage() {
  useDocumentTitle('Music Library');
  const { favourites, playlists, history } = useApp();
  const [query, setQuery] = useState('');
  const [platform, setPlatform] = useState('all');

  const favouriteTracks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return favourites
      .map((id) => findTrackById(id) || AMBIENT_SOUNDS.find((s) => s.id === id))
      .filter(Boolean)
      .filter((t) => (platform === 'all' ? true : t.platform === platform))
      .filter((t) => {
        if (!q) return true;
        return `${t.title} ${t.artist} ${t.genre}`.toLowerCase().includes(q);
      });
  }, [favourites, query, platform]);

  const playedEventsCount = history.filter((h) => h.eventType === 'played').length;

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h2 className="section-title" style={{ fontSize: '1.6rem' }}>
            <Library size={24} style={{ color: 'var(--accent-primary)' }} />
            Music Library
          </h2>
          <p className="section-subtitle">Your saved favourites and personal listening snapshot (stored locally).</p>
        </div>
        <Link to="/discover" className="btn btn-secondary btn-sm">
          <Compass size={14} /> Discover More
        </Link>
      </div>

      {/* Summary Strip */}
      <div className="weather-stats-grid" style={{ marginTop: 0 }}>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">
            <Heart size={13} style={{ color: '#fb7185' }} /> Saved Favourites
          </div>
          <div className="stat-tile-value" style={{ fontSize: '1.55rem' }}>
            {favourites.length}
          </div>
        </div>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Custom Playlists</div>
          <div className="stat-tile-value" style={{ fontSize: '1.55rem' }}>
            {playlists.length}
          </div>
        </div>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Track Selections</div>
          <div className="stat-tile-value" style={{ fontSize: '1.55rem' }}>
            {history.filter((h) => h.eventType === 'selected').length}
          </div>
        </div>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Verified Plays</div>
          <div className="stat-tile-value" style={{ fontSize: '1.55rem' }}>
            {playedEventsCount}
          </div>
        </div>
      </div>

      {/* Filter Favourites */}
      {favourites.length > 0 && (
        <div className="glass-card glass-card-tight row" style={{ gap: 10 }}>
          <div className="input-with-icon" style={{ flex: '1 1 240px' }}>
            <Search size={16} />
            <input
              type="search"
              className="input"
              placeholder="Search your favourites…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search favourites"
            />
          </div>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 160 }}
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            aria-label="Filter favourites by platform"
          >
            <option value="all">All Platforms</option>
            <option value="youtube">YouTube</option>
            <option value="spotify">Spotify</option>
            <option value="soundcloud">SoundCloud</option>
          </select>
        </div>
      )}

      {favourites.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourite tracks yet"
          message="Tap the heart icon on any track or ambient soundscape to keep it saved right here across refreshes."
          action={
            <Link to="/discover" className="btn btn-primary btn-sm">
              Browse Music Catalog
            </Link>
          }
        />
      ) : favouriteTracks.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching favourites"
          message="Adjust your search term or platform filter to view saved tracks."
        />
      ) : (
        <div className="track-grid">
          {favouriteTracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      )}
    </div>
  );
}
