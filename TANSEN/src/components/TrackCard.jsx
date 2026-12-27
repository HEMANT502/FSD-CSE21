import { ExternalLink, Heart, ListPlus, Play, Settings2, Radio, Waves } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { getProviderMeta } from '../services/musicProviderService.js';
import { buildExternalUrl } from '../utils/embedUrlBuilder.js';

const PLATFORM_GRADIENTS = {
  youtube: 'linear-gradient(135deg, rgba(127,29,29,0.58), rgba(30,41,59,0.92), rgba(67,56,202,0.45))',
  spotify: 'linear-gradient(135deg, rgba(20,83,45,0.65), rgba(15,23,42,0.94), rgba(56,189,248,0.28))',
  soundcloud: 'linear-gradient(135deg, rgba(124,45,18,0.62), rgba(15,23,42,0.92), rgba(129,140,248,0.34))',
};

export default function TrackCard({ track, score, reason, onRemove, removeLabel = 'Remove' }) {
  const { isFavourite, toggleFavourite, setPlaylistModalTrack } = useApp();
  const { activeTrack, playTrack } = usePlayer();

  const provider = getProviderMeta(track.platform);
  const externalUrl = buildExternalUrl(track);
  const fav = isFavourite(track.id);
  const isPlaying = activeTrack?.id === track.id;
  const needsConfig = track.availabilityStatus === 'needs_config';

  return (
    <article className={`track-card ${isPlaying ? 'is-playing' : ''}`}>
      <div
        className="track-art"
        style={{ background: PLATFORM_GRADIENTS[track.platform] || PLATFORM_GRADIENTS.youtube }}
      >
        {track.thumbnail && (
          <img
            src={track.thumbnail}
            alt=""
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}
        <div className="track-art-overlay" />

        <span className={`chip ${provider.chipClass}`}>
          {isPlaying ? <Waves size={12} /> : <Radio size={12} />}
          {provider.label}
        </span>

        {needsConfig ? (
          <span className="chip chip-warning">
            <Settings2 size={12} /> Needs Config
          </span>
        ) : typeof score === 'number' ? (
          <span className="track-score-pill" title="Weighted match: 40% Weather, 40% Mood, 20% Time">
            {score}% Match
          </span>
        ) : (
          <span className="chip">{track.contentType}</span>
        )}
      </div>

      <div>
        <h3 className="track-title">{track.title}</h3>
        <p className="track-artist">
          {track.artist} · <span className="text-muted">{track.genre}</span>
        </p>
      </div>

      {reason && <p className="track-reason">{reason}</p>}

      {!reason && track.description && (
        <p className="text-xs text-secondary" style={{ lineHeight: 1.45 }}>
          {track.description}
        </p>
      )}

      <div className="track-tags">
        {(track.moodTags || []).slice(0, 2).map((m) => (
          <span key={m} className="chip" style={{ textTransform: 'capitalize' }}>
            {m}
          </span>
        ))}
        {(track.weatherTags || []).slice(0, 2).map((w) => (
          <span key={w} className="chip" style={{ textTransform: 'capitalize' }}>
            {w.replace('_', ' ')}
          </span>
        ))}
      </div>

      <div className="track-actions">
        <button
          type="button"
          className={`btn btn-sm ${needsConfig ? 'btn-secondary' : 'btn-primary'}`}
          disabled={needsConfig}
          onClick={() => playTrack(track, { reason })}
          title={needsConfig ? 'Add a verified embed ID/URL in musicCatalog.js to enable' : `Load ${track.title}`}
        >
          <Play size={14} />
          {needsConfig ? 'Unconfigured' : isPlaying ? 'Open Player' : 'Play'}
        </button>

        <div className="row" style={{ gap: 2 }}>
          <button
            type="button"
            className={`btn-icon ${fav ? 'active' : ''}`}
            onClick={() => toggleFavourite(track)}
            aria-label={fav ? `Remove ${track.title} from favourites` : `Save ${track.title} to favourites`}
            title={fav ? 'Remove favourite' : 'Add favourite'}
          >
            <Heart size={16} fill={fav ? '#fb7185' : 'none'} />
          </button>

          <button
            type="button"
            className="btn-icon"
            onClick={() => setPlaylistModalTrack(track)}
            aria-label={`Add ${track.title} to a playlist`}
            title="Add to playlist"
          >
            <ListPlus size={16} />
          </button>

          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-icon"
              aria-label={`Open ${track.title} on ${provider.label}`}
              title={`Open on ${provider.label}`}
            >
              <ExternalLink size={15} />
            </a>
          )}

          {onRemove && (
            <button
              type="button"
              className="btn btn-danger btn-sm"
              style={{ padding: '5px 9px', marginLeft: 4 }}
              onClick={onRemove}
            >
              {removeLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
