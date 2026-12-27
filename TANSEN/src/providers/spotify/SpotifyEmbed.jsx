import { useEffect } from 'react';
import { ExternalLink, AlertTriangle, Info } from 'lucide-react';
import { buildSpotifyEmbedUrl, buildSpotifyOpenUrl, parseSpotifyContent } from '../../utils/embedUrlBuilder.js';

export default function SpotifyEmbed({ track, onStateChange }) {
  const embedUrl = buildSpotifyEmbedUrl(track?.contentId);
  const openUrl = buildSpotifyOpenUrl(track?.contentId);
  const parsed = parseSpotifyContent(track?.contentId);

  useEffect(() => {
    if (!embedUrl) {
      onStateChange?.('error', 'Invalid Spotify track, album, or playlist URL.');
    } else {
      onStateChange?.('external_only');
    }
  }, [embedUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!embedUrl) {
    return (
      <div className="state-box" style={{ minHeight: 180 }}>
        <div className="state-box-icon" style={{ color: 'var(--color-danger)' }}>
          <AlertTriangle size={22} />
        </div>
        <h4>Invalid Spotify Embed Configuration</h4>
        <p className="text-sm text-secondary">
          Provide a valid `open.spotify.com` track, album, or playlist URL.
        </p>
        {openUrl && (
          <a href={openUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
            Open on Spotify <ExternalLink size={14} />
          </a>
        )}
      </div>
    );
  }

  const height = parsed?.type === 'track' ? 152 : 352;

  return (
    <div className="stack-sm">
      <div className="embed-shell" style={{ background: '#121212' }}>
        <iframe
          key={embedUrl}
          title={`Spotify player for ${track.title}`}
          src={embedUrl}
          width="100%"
          height={height}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          style={{ border: 0, display: 'block', borderRadius: 12 }}
        />
      </div>
      <div
        className="row"
        style={{
          fontSize: '0.78rem',
          color: 'var(--text-secondary)',
          background: 'rgba(30,215,96,0.07)',
          border: '1px solid rgba(30,215,96,0.2)',
          borderRadius: 10,
          padding: '8px 12px',
          alignItems: 'flex-start',
        }}
      >
        <Info size={14} style={{ color: '#6ef09c', flexShrink: 0, marginTop: 2 }} />
        <span>
          Controlled natively inside the official Spotify embed. Logged-out browsers typically play 30-second
          previews; full playback requires an active Spotify session.
        </span>
      </div>
    </div>
  );
}
