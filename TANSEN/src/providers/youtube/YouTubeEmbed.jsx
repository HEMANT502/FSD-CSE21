import { useEffect, useRef, useState } from 'react';
import { ExternalLink, AlertTriangle } from 'lucide-react';
import { loadYouTubeIframeApi } from './youtubeApiLoader.js';
import { buildYouTubeWatchUrl, extractYouTubeId } from '../../utils/embedUrlBuilder.js';
import { getYouTubeErrorMessage } from '../../services/musicProviderService.js';

export default function YouTubeEmbed({
  track,
  sessionId,
  onStateChange,
  registerController,
  unregisterController,
}) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loading, setLoading] = useState(true);

  const videoId = extractYouTubeId(track?.contentId);
  const watchUrl = buildYouTubeWatchUrl(track?.contentId);

  useEffect(() => {
    if (!videoId) {
      const msg = 'Invalid or missing YouTube video ID.';
      setErrorMsg(msg);
      setLoading(false);
      onStateChange?.('error', msg);
      return undefined;
    }

    let cancelled = false;
    let localController = null;
    setErrorMsg(null);
    setLoading(true);
    onStateChange?.('loading');

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        // Clean container before constructing YT.Player
        containerRef.current.replaceChildren();
        const targetEl = document.createElement('div');
        containerRef.current.appendChild(targetEl);

        const player = new YT.Player(targetEl, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: () => {
              if (cancelled) return;
              setLoading(false);
              onStateChange?.('ready');
              localController = {
                play: () => player.playVideo?.(),
                pause: () => player.pauseVideo?.(),
                stop: () => player.stopVideo?.(),
              };
              registerController?.(localController);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const code = event.data;
              if (code === YT.PlayerState.PLAYING) {
                onStateChange?.('playing');
              } else if (code === YT.PlayerState.PAUSED) {
                onStateChange?.('paused');
              } else if (code === YT.PlayerState.ENDED) {
                onStateChange?.('ended');
              } else if (code === YT.PlayerState.BUFFERING) {
                onStateChange?.('loading');
              }
            },
            onError: (event) => {
              if (cancelled) return;
              const msg = getYouTubeErrorMessage(event.data);
              setErrorMsg(msg);
              setLoading(false);
              onStateChange?.('error', msg);
            },
          },
        });

        playerRef.current = player;
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err?.message || 'Unable to initialize YouTube Player API.';
        setErrorMsg(msg);
        setLoading(false);
        onStateChange?.('error', msg);
      });

    return () => {
      cancelled = true;
      unregisterController?.(localController);
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
      }
      playerRef.current = null;
    };
  }, [videoId, sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (errorMsg) {
    return (
      <div className="state-box" style={{ minHeight: 220 }}>
        <div className="state-box-icon" style={{ color: 'var(--color-danger)' }}>
          <AlertTriangle size={22} />
        </div>
        <h4 style={{ fontSize: '1rem' }}>YouTube Playback Unavailable</h4>
        <p className="text-sm text-secondary" style={{ maxWidth: 420 }}>
          {errorMsg}
        </p>
        {watchUrl && (
          <a href={watchUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Open on YouTube <ExternalLink size={14} />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="embed-shell">
      <div className="embed-aspect-16x9">
        <div ref={containerRef} aria-label={`YouTube player for ${track.title}`} />
        {loading && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              background: 'rgba(6,10,20,0.88)',
              pointerEvents: 'none',
            }}
          >
            <div className="stack-sm" style={{ alignItems: 'center' }}>
              <div className="skeleton" style={{ width: 52, height: 52, borderRadius: '50%' }} />
              <span className="text-xs text-secondary">Loading official YouTube player…</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
