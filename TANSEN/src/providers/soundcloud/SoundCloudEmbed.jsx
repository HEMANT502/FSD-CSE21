import { useEffect, useRef, useState } from 'react';
import { ExternalLink, AlertTriangle, Info } from 'lucide-react';
import { buildSoundCloudEmbedUrl, isTrustedProviderUrl } from '../../utils/embedUrlBuilder.js';
import { loadSoundCloudWidgetApi } from './soundcloudApiLoader.js';

export default function SoundCloudEmbed({
  track,
  sessionId,
  onStateChange,
  registerController,
  unregisterController,
}) {
  const iframeRef = useRef(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [apiConnected, setApiConnected] = useState(false);

  const isValid = isTrustedProviderUrl(track?.contentId, 'soundcloud');
  const embedUrl = isValid ? buildSoundCloudEmbedUrl(track.contentId) : null;

  useEffect(() => {
    if (!embedUrl || !iframeRef.current) {
      setErrorMsg('Invalid or untrusted SoundCloud URL.');
      onStateChange?.('error', 'Invalid or untrusted SoundCloud URL.');
      return undefined;
    }

    let cancelled = false;
    let widget = null;
    let localController = null;
    setErrorMsg(null);
    onStateChange?.('loading');

    loadSoundCloudWidgetApi()
      .then((SC) => {
        if (cancelled || !iframeRef.current) return;
        widget = SC.Widget(iframeRef.current);

        widget.bind(SC.Widget.Events.READY, () => {
          if (cancelled) return;
          setApiConnected(true);
          onStateChange?.('ready');
          localController = {
            play: () => widget.play?.(),
            pause: () => widget.pause?.(),
            stop: () => widget.pause?.(),
          };
          registerController?.(localController);
        });
        widget.bind(SC.Widget.Events.PLAY, () => {
          if (!cancelled) onStateChange?.('playing');
        });
        widget.bind(SC.Widget.Events.PAUSE, () => {
          if (!cancelled) onStateChange?.('paused');
        });
        widget.bind(SC.Widget.Events.FINISH, () => {
          if (!cancelled) onStateChange?.('ended');
        });
        widget.bind(SC.Widget.Events.ERROR, () => {
          if (!cancelled) {
            const msg = 'SoundCloud could not stream this track (it may be private, removed, or restricted).';
            setErrorMsg(msg);
            onStateChange?.('error', msg);
          }
        });
      })
      .catch(() => {
        // Iframe still works natively even if external api.js is blocked
        if (!cancelled) {
          onStateChange?.('external_only');
        }
      });

    return () => {
      cancelled = true;
      unregisterController?.(localController);
      if (widget && window.SC?.Widget?.Events) {
        try {
          Object.values(window.SC.Widget.Events).forEach((evt) => widget.unbind(evt));
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, [embedUrl, sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!embedUrl || errorMsg) {
    return (
      <div className="state-box" style={{ minHeight: 180 }}>
        <div className="state-box-icon" style={{ color: 'var(--color-danger)' }}>
          <AlertTriangle size={22} />
        </div>
        <h4>SoundCloud Track Unavailable</h4>
        <p className="text-sm text-secondary">{errorMsg || 'Invalid SoundCloud URL.'}</p>
        {isValid && (
          <a href={track.contentId} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Open on SoundCloud <ExternalLink size={14} />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="stack-sm">
      <div className="embed-shell" style={{ background: '#0e1320' }}>
        <iframe
          ref={iframeRef}
          title={`SoundCloud player for ${track.title}`}
          src={embedUrl}
          width="100%"
          height="220"
          allow="autoplay"
          loading="lazy"
          style={{ border: 0, display: 'block' }}
        />
      </div>
      {!apiConnected && (
        <div
          className="row"
          style={{
            fontSize: '0.78rem',
            color: 'var(--text-secondary)',
            background: 'rgba(255,106,0,0.08)',
            border: '1px solid rgba(255,106,0,0.22)',
            borderRadius: 10,
            padding: '8px 12px',
          }}
        >
          <Info size={14} style={{ color: '#ffaa6e', flexShrink: 0 }} />
          <span>Use the SoundCloud widget’s native controls to start playback.</span>
        </div>
      )}
    </div>
  );
}
