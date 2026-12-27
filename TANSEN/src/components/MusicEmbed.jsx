import { useEffect } from 'react';
import { ExternalLink, Heart, ListPlus, Minimize2, X, AlertTriangle, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { buildExternalUrl, getEmbedAvailability } from '../utils/embedUrlBuilder.js';
import { getProviderMeta } from '../services/musicProviderService.js';
import YouTubeEmbed from '../providers/youtube/YouTubeEmbed.jsx';
import SpotifyEmbed from '../providers/spotify/SpotifyEmbed.jsx';
import SoundCloudEmbed from '../providers/soundcloud/SoundCloudEmbed.jsx';

const STATUS_LABELS = {
  idle: 'Idle',
  loading: 'Loading player…',
  ready: 'Ready (API connected)',
  playing: 'Playing (reported by provider)',
  paused: 'Paused (reported by provider)',
  ended: 'Ended',
  error: 'Playback error',
  external_only: 'Native embed controls',
};

/**
 * Unified single-active-player host. Mounted once at the app shell so audio stays
 * active across route transitions, and unmounted/destroyed cleanly on track switches.
 */
export default function MusicEmbed() {
  const { isFavourite, toggleFavourite, setPlaylistModalTrack } = useApp();
  const {
    activeTrack,
    activeReason,
    sessionId,
    isPlayerModalOpen,
    setIsPlayerModalOpen,
    playbackState,
    stopPlayer,
    registerController,
    unregisterController,
    reportProviderState,
  } = usePlayer();

  useEffect(() => {
    if (!isPlayerModalOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsPlayerModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPlayerModalOpen, setIsPlayerModalOpen]);

  if (!activeTrack) return null;

  const provider = getProviderMeta(activeTrack.platform);
  const externalUrl = buildExternalUrl(activeTrack);
  const availability = getEmbedAvailability(activeTrack);
  const fav = isFavourite(activeTrack.id);

  const handleStateChange = (nextState, errMsg = null) => {
    reportProviderState(activeTrack, sessionId, nextState, errMsg);
  };

  // Keep player mounted in the DOM when minimized so external audio does not cut off on navigation
  return (
    <div
      className={isPlayerModalOpen ? 'modal-backdrop' : ''}
      style={
        isPlayerModalOpen
          ? undefined
          : {
              position: 'fixed',
              width: 1,
              height: 1,
              overflow: 'hidden',
              opacity: 0,
              pointerEvents: 'none',
              bottom: -2000,
              left: -2000,
            }
      }
      role={isPlayerModalOpen ? 'dialog' : undefined}
      aria-modal={isPlayerModalOpen ? 'true' : undefined}
      aria-label={isPlayerModalOpen ? `TANSEN Player: ${activeTrack.title}` : undefined}
      onClick={(e) => {
        if (isPlayerModalOpen && e.target === e.currentTarget) {
          setIsPlayerModalOpen(false);
        }
      }}
    >
      <div className="modal-panel modal-panel-wide stack-md">
        <div className="modal-header" style={{ marginBottom: 4 }}>
          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ marginBottom: 6 }}>
              <span className={`chip ${provider.chipClass}`}>
                <Radio size={12} /> {provider.label}
              </span>
              <span className="chip">{STATUS_LABELS[playbackState] || playbackState}</span>
              {activeTrack.genre && <span className="chip">{activeTrack.genre}</span>}
            </div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{activeTrack.title}</h2>
            <p className="text-sm text-secondary" style={{ marginTop: 2 }}>
              {activeTrack.artist}
            </p>
          </div>
          <div className="row" style={{ flexShrink: 0 }}>
            <button
              type="button"
              className="btn-icon"
              onClick={() => setIsPlayerModalOpen(false)}
              title="Minimize player to bar"
              aria-label="Minimize player"
            >
              <Minimize2 size={18} />
            </button>
            <button
              type="button"
              className="btn-icon"
              onClick={stopPlayer}
              title="Close and stop player"
              aria-label="Close and stop player"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {activeReason && (
          <div className="track-reason" style={{ fontSize: '0.84rem' }}>
            {activeReason}
          </div>
        )}

        {!availability.canEmbed ? (
          <div className="state-box">
            <div className="state-box-icon" style={{ color: 'var(--color-warning)' }}>
              <AlertTriangle size={22} />
            </div>
            <h4>Embed Not Configured or Unavailable</h4>
            <p className="text-sm text-secondary" style={{ maxWidth: 440 }}>
              {availability.reason}
            </p>
          </div>
        ) : activeTrack.platform === 'youtube' ? (
          <YouTubeEmbed
            key={`yt-${sessionId}`}
            track={activeTrack}
            sessionId={sessionId}
            onStateChange={handleStateChange}
            registerController={registerController}
            unregisterController={unregisterController}
          />
        ) : activeTrack.platform === 'spotify' ? (
          <SpotifyEmbed
            key={`sp-${sessionId}`}
            track={activeTrack}
            onStateChange={handleStateChange}
          />
        ) : (
          <SoundCloudEmbed
            key={`sc-${sessionId}`}
            track={activeTrack}
            sessionId={sessionId}
            onStateChange={handleStateChange}
            registerController={registerController}
            unregisterController={unregisterController}
          />
        )}

        <div className="row-between" style={{ paddingTop: 4 }}>
          <div className="row">
            <button
              type="button"
              className={`btn btn-secondary btn-sm ${fav ? 'active' : ''}`}
              onClick={() => toggleFavourite(activeTrack)}
            >
              <Heart size={15} fill={fav ? '#fb7185' : 'none'} color={fav ? '#fb7185' : 'currentColor'} />
              {fav ? 'Saved' : 'Favourite'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setPlaylistModalTrack(activeTrack)}
            >
              <ListPlus size={15} /> Add to Playlist
            </button>
          </div>

          {externalUrl && (
            <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Open on {provider.label} <ExternalLink size={14} />
            </a>
          )}
        </div>

        <p className="text-xs text-muted">{provider.limitationNote}</p>
      </div>
    </div>
  );
}
