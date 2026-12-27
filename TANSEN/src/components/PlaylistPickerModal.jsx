import { useEffect, useState } from 'react';
import { ListPlus, Plus, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function PlaylistPickerModal() {
  const {
    playlistModalTrack,
    setPlaylistModalTrack,
    playlists,
    createPlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
  } = useApp();

  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (!playlistModalTrack) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPlaylistModalTrack(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playlistModalTrack, setPlaylistModalTrack]);

  if (!playlistModalTrack) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    const created = createPlaylist(newName);
    if (created) {
      addTrackToPlaylist(created.id, playlistModalTrack.id);
      setNewName('');
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="playlist-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setPlaylistModalTrack(null);
      }}
    >
      <div className="modal-panel stack-md" style={{ maxWidth: 460 }}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <div>
            <h3 id="playlist-picker-title" style={{ fontSize: '1.15rem' }}>
              Save to Playlist
            </h3>
            <p className="text-xs text-secondary" style={{ marginTop: 3 }}>
              {playlistModalTrack.title} · {playlistModalTrack.artist}
            </p>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setPlaylistModalTrack(null)}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleCreate} className="row" style={{ flexWrap: 'nowrap' }}>
          <input
            type="text"
            className="input"
            placeholder="New playlist name…"
            value={newName}
            maxLength={60}
            onChange={(e) => setNewName(e.target.value)}
            aria-label="New playlist name"
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={!newName.trim()}>
            <Plus size={15} /> Create
          </button>
        </form>

        <div className="divider" />

        {playlists.length === 0 ? (
          <p className="text-sm text-secondary" style={{ textAlign: 'center', padding: '12px 0' }}>
            No playlists yet. Create your first one above!
          </p>
        ) : (
          <div className="stack-sm" style={{ maxHeight: 260, overflowY: 'auto' }}>
            {playlists.map((pl) => {
              const included = pl.trackIds.includes(playlistModalTrack.id);
              return (
                <button
                  key={pl.id}
                  type="button"
                  className="history-row"
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    borderColor: included ? 'var(--border-accent)' : undefined,
                    background: included ? 'rgba(129,140,248,0.12)' : undefined,
                  }}
                  onClick={() =>
                    included
                      ? removeTrackFromPlaylist(pl.id, playlistModalTrack.id)
                      : addTrackToPlaylist(pl.id, playlistModalTrack.id)
                  }
                >
                  <div className="row">
                    <ListPlus size={16} style={{ color: included ? 'var(--accent-secondary)' : 'var(--text-muted)' }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{pl.name}</div>
                      <div className="text-xs text-muted">{pl.trackIds.length} tracks</div>
                    </div>
                  </div>
                  <span className={`chip ${included ? 'chip-accent' : ''}`}>
                    {included ? (
                      <>
                        <Check size={12} /> Added
                      </>
                    ) : (
                      'Add'
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
