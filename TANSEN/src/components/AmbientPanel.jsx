import { CloudRain, CloudLightning, Waves, Trees, Flame, Play, ExternalLink } from 'lucide-react';
import { AMBIENT_SOUNDS } from '../data/ambientCatalog.js';
import { usePlayer } from '../context/PlayerContext.jsx';
import { buildExternalUrl } from '../utils/embedUrlBuilder.js';

const ICON_MAP = { CloudRain, CloudLightning, Waves, Trees, Flame };

export default function AmbientPanel() {
  const { activeTrack, playTrack } = usePlayer();

  return (
    <section aria-label="Ambient soundscapes">
      <div className="section-header">
        <div>
          <h2 className="section-title">
            <Waves size={20} style={{ color: 'var(--accent-secondary)' }} />
            Ambient Soundscapes
          </h2>
          <p className="section-subtitle">
            Verified public YouTube soundscapes — streamed legally via official embeds. Zero local audio downloads.
          </p>
        </div>
      </div>

      <div className="ambient-grid">
        {AMBIENT_SOUNDS.map((sound) => {
          const Icon = ICON_MAP[sound.icon] || Waves;
          const active = activeTrack?.id === sound.id;
          const externalUrl = buildExternalUrl(sound);
          return (
            <div key={sound.id} className={`ambient-card ${active ? 'active' : ''}`}>
              <div className="row-between">
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    display: 'grid',
                    placeItems: 'center',
                    background: `${sound.color}22`,
                    color: sound.color,
                  }}
                >
                  <Icon size={20} />
                </div>
                <span className="chip">{sound.category}</span>
              </div>

              <div>
                <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{sound.title}</div>
                <div className="text-xs text-muted">{sound.artist}</div>
              </div>

              <div className="row" style={{ marginTop: 'auto', justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() =>
                    playTrack(sound, { reason: `${sound.category} soundscape · ${sound.description}` })
                  }
                >
                  <Play size={13} /> {active ? 'Active' : 'Listen'}
                </button>
                {externalUrl && (
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-icon"
                    style={{ width: 30, height: 30 }}
                    aria-label={`Open ${sound.title} on YouTube`}
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
