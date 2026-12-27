import { ExternalLink, Heart, Maximize2, Pause, Play, X, Music2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { buildExternalUrl } from '../utils/embedUrlBuilder.js';
import { getProviderMeta } from '../services/musicProviderService.js';

export default function MiniPlayer() {
  const { isFavourite, toggleFavourite } = useApp();
  const {
    activeTrack,
    isPlayerModalOpen,
    setIsPlayerModalOpen,
    playbackState,
    canControlActive,
    invokePlay,
    invokePause,
    stopPlayer,
  } = usePlayer();

  if (!activeTrack || isPlayerModalOpen) return null;

  const provider = getProviderMeta(activeTrack.platform);
  const externalUrl = buildExternalUrl(activeTrack);
  const fav = isFavourite(activeTrack.id);

  const statusText =
    playbackState === 'playing'
      ? `Playing · ${provider.label}`
      : playbackState === 'paused'
      ? `Paused · ${provider.label}`
      : playbackState === 'external_only'
      ? `Open player for ${provider.label} controls`
      : playbackState === 'error'
      ? `Unavailable · Open on ${provider.label}`
      : `${provider.label} · ${activeTrack.artist}`;

  return (
    <aside className="mini-player" aria-label="Active music session">
      <div className="mini-player-meta">
        <button
          type="button"
          className="mini-player-thumb"
          onClick={() => setIsPlayerModalOpen(true)}
          aria-label="Open embedded player"
        >
          <Music2 size={20} />
        </button>
        <div className="mini-player-text">
          <div className="mini-player-title">{activeTrack.title}</div>
          <div className="mini-player-sub">{statusText}</div>
        </div>
      </div>

      <div className="mini-player-controls">
        {/* Only expose Play/Pause when the external provider API genuinely supports programmatic control */}
        {canControlActive && (
          <button
            type="button"
            className="btn-icon"
            onClick={playbackState === 'playing' ? invokePause : invokePlay}
            aria-label={playbackState === 'playing' ? 'Pause playback' : 'Resume playback'}
            title={playbackState === 'playing' ? 'Pause' : 'Play'}
          >
            {playbackState === 'playing' ? <Pause size={18} /> : <Play size={18} />}
          </button>
        )}

        <button
          type="button"
          className={`btn-icon ${fav ? 'active' : ''}`}
          onClick={() => toggleFavourite(activeTrack)}
          aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
          title="Favourite"
        >
          <Heart size={17} fill={fav ? '#fb7185' : 'none'} />
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setIsPlayerModalOpen(true)}
          aria-label="Expand embedded player"
        >
          <Maximize2 size={14} />
          <span className="topbar-hide-xs">Player</span>
        </button>

        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-icon topbar-hide-xs"
            aria-label={`Open on ${provider.label}`}
            title={`Open on ${provider.label}`}
          >
            <ExternalLink size={16} />
          </a>
        )}

        <button
          type="button"
          className="btn-icon"
          onClick={stopPlayer}
          aria-label="Close and stop player"
          title="Stop & close"
        >
          <X size={17} />
        </button>
      </div>
    </aside>
  );
}
