import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ListMusic, Plus, Pencil, Trash2, Check, X, Compass } from 'lucide-react';
import { findTrackById } from '../data/musicCatalog.js';
import { AMBIENT_SOUNDS } from '../data/ambientCatalog.js';
import { useApp } from '../context/AppContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import TrackCard from '../components/TrackCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { EmptyState } from '../components/StateBlocks.jsx';

export default function PlaylistsPage() {
  useDocumentTitle('My Playlists');
  const {
    playlists,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    removeTrackFromPlaylist,
  } = useApp();

  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const activePlaylist = playlists.find((p) => p.id === selectedId) || playlists[0] || null;
  const activeTracks = (activePlaylist?.trackIds || [])
    .map((id) => findTrackById(id) || AMBIENT_SOUNDS.find((s) => s.id === id))
    .filter(Boolean);

  const handleCreate = (e) => {
    e.preventDefault();
    const created = createPlaylist(newName, newDesc);
    if (created) {
      setSelectedId(created.id);
      setNewName('');
      setNewDesc('');
    }
  };

  const handleRenameSubmit = (playlistId) => {
    if (renamePlaylist(playlistId, editName)) {
      setEditingId(null);
      setEditName('');
    }
  };

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h2 className="section-title" style={{ fontSize: '1.6rem' }}>
            <ListMusic size={24} style={{ color: 'var(--accent-secondary)' }} />
            My Playlists
          </h2>
          <p className="section-subtitle">
            Organize tracks into weather-ready collections. Everything persists automatically in LocalStorage.
          </p>
        </div>
        <Link to="/discover" className="btn btn-secondary btn-sm">
          <Compass size={14} /> Find Tracks
        </Link>
      </div>

      {/* Create Playlist Form */}
      <form className="glass-card stack-sm" onSubmit={handleCreate} aria-label="Create a new playlist">
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Create New Playlist</h3>
        <div className="grid-2">
          <input
            type="text"
            className="input"
            placeholder="Playlist name (e.g., Monsoon Nights)"
            value={newName}
            maxLength={60}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <input
              type="text"
              className="input"
              placeholder="Short description (optional)"
              value={newDesc}
              maxLength={160}
              onChange={(e) => setNewDesc(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={!newName.trim()}>
              <Plus size={16} /> Create
            </button>
          </div>
        </div>
      </form>

      {playlists.length === 0 ? (
        <EmptyState
          icon={ListMusic}
          title="No playlists created yet"
          message="Create a playlist above, then click the + Playlist button on any track card to fill it up."
        />
      ) : (
        <div className="playlists-layout">
          {/* Playlist Sidebar List */}
          <div className="glass-card stack-sm">
            <h3 className="text-sm text-secondary" style={{ fontWeight: 600 }}>
              Your Collections ({playlists.length})
            </h3>
            {playlists.map((pl) => {
              const isSelected = activePlaylist?.id === pl.id;
              const isEditing = editingId === pl.id;

              return (
                <div
                  key={pl.id}
                  className="history-row"
                  style={{
                    borderColor: isSelected ? 'var(--border-accent)' : undefined,
                    background: isSelected ? 'rgba(129,140,248,0.14)' : undefined,
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    gap: 8,
                  }}
                >
                  {isEditing ? (
                    <div className="row" style={{ flexWrap: 'nowrap' }}>
                      <input
                        type="text"
                        className="input"
                        value={editName}
                        maxLength={60}
                        onChange={(e) => setEditName(e.target.value)}
                        aria-label="Rename playlist"
                        autoFocus
                      />
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => handleRenameSubmit(pl.id)}
                        aria-label="Save playlist name"
                      >
                        <Check size={16} color="var(--color-success)" />
                      </button>
                      <button
                        type="button"
                        className="btn-icon"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel rename"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="row-between" style={{ flexWrap: 'nowrap' }}>
                      <button
                        type="button"
                        style={{ textAlign: 'left', flex: 1, minWidth: 0 }}
                        onClick={() => setSelectedId(pl.id)}
                      >
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: '0.94rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {pl.name}
                        </div>
                        <div className="text-xs text-muted">{pl.trackIds.length} tracks</div>
                      </button>
                      <div className="row" style={{ gap: 2 }}>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ width: 30, height: 30 }}
                          onClick={() => {
                            setEditingId(pl.id);
                            setEditName(pl.name);
                          }}
                          aria-label={`Rename ${pl.name}`}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn-icon"
                          style={{ width: 30, height: 30, color: '#fca5a5' }}
                          onClick={() => setPendingDelete(pl)}
                          aria-label={`Delete ${pl.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Selected Playlist Contents */}
          <div className="stack-md">
            {activePlaylist && (
              <>
                <div className="glass-card glass-card-tight row-between">
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{activePlaylist.name}</h3>
                    <p className="text-xs text-secondary">
                      {activePlaylist.description || 'Custom TANSEN playlist'} · {activeTracks.length} tracks
                    </p>
                  </div>
                </div>

                {activeTracks.length === 0 ? (
                  <EmptyState
                    icon={ListMusic}
                    title="This playlist is empty"
                    message="Head to Discover Music and add tracks using the + Playlist icon."
                    action={
                      <Link to="/discover" className="btn btn-primary btn-sm">
                        Browse Catalog
                      </Link>
                    }
                  />
                ) : (
                  <div className="track-grid">
                    {activeTracks.map((track) => (
                      <TrackCard
                        key={`${activePlaylist.id}-${track.id}`}
                        track={track}
                        removeLabel="Remove"
                        onRemove={() => removeTrackFromPlaylist(activePlaylist.id, track.id)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete playlist?"
        message={`Are you sure you want to permanently delete "${pendingDelete?.name}"? Tracks stay in the catalog.`}
        confirmLabel="Delete Playlist"
        danger
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deletePlaylist(pendingDelete.id);
            if (selectedId === pendingDelete.id) setSelectedId(null);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
