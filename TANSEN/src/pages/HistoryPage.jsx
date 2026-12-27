import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { History, Play, Trash2, BarChart3, Info, Radio } from 'lucide-react';
import { findTrackById } from '../data/musicCatalog.js';
import { AMBIENT_SOUNDS } from '../data/ambientCatalog.js';
import { getProviderMeta } from '../services/musicProviderService.js';
import { useApp } from '../context/AppContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { EmptyState } from '../components/StateBlocks.jsx';

const PIE_COLORS = ['#818cf8', '#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#fb923c'];

function aggregateCounts(items, keyFn) {
  const map = new Map();
  items.forEach((item) => {
    const key = keyFn(item);
    if (!key) return;
    map.set(key, (map.get(key) || 0) + 1);
  });
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export default function HistoryPage() {
  useDocumentTitle('Listening History');
  const { history, favourites, clearHistory } = useApp();
  const { playTrack } = usePlayer();
  const [filterEvent, setFilterEvent] = useState('all'); // all | selected | played
  const [confirmClear, setConfirmClear] = useState(false);

  const selectedEvents = useMemo(() => history.filter((h) => h.eventType === 'selected'), [history]);
  const playedEvents = useMemo(() => history.filter((h) => h.eventType === 'played'), [history]);

  const moodChartData = useMemo(
    () => aggregateCounts(selectedEvents, (h) => (h.mood ? h.mood.charAt(0).toUpperCase() + h.mood.slice(1) : null)),
    [selectedEvents]
  );

  const weatherChartData = useMemo(
    () =>
      aggregateCounts(selectedEvents, (h) =>
        h.weatherCategory ? h.weatherCategory.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : null
      ),
    [selectedEvents]
  );

  const platformChartData = useMemo(
    () => aggregateCounts(selectedEvents, (h) => getProviderMeta(h.platform).label),
    [selectedEvents]
  );

  const visibleHistory = useMemo(() => {
    if (filterEvent === 'all') return history;
    return history.filter((h) => h.eventType === filterEvent);
  }, [history, filterEvent]);

  const handleReplay = (entry) => {
    const track = findTrackById(entry.trackId) || AMBIENT_SOUNDS.find((s) => s.id === entry.trackId);
    if (track) playTrack(track);
  };

  return (
    <div className="stack-lg">
      <div className="row-between">
        <div>
          <h2 className="section-title" style={{ fontSize: '1.6rem' }}>
            <History size={24} style={{ color: 'var(--accent-secondary)' }} />
            Listening History &amp; Analytics
          </h2>
          <p className="section-subtitle">
            Transparent tracking distinguishing user track selections from verified provider playback events.
          </p>
        </div>
        {history.length > 0 && (
          <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmClear(true)}>
            <Trash2 size={14} /> Clear History
          </button>
        )}
      </div>

      {/* Transparency banner */}
      <div
        className="row"
        style={{
          padding: '12px 16px',
          borderRadius: 14,
          background: 'rgba(56,189,248,0.08)',
          border: '1px solid rgba(56,189,248,0.24)',
          fontSize: '0.82rem',
          color: '#cbd5e1',
          alignItems: 'flex-start',
        }}
      >
        <Info size={16} style={{ color: 'var(--accent-secondary)', flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>Honest Analytics:</strong> Listening duration in minutes is intentionally omitted because Spotify
          embeds do not expose playback timers. “Selections” count tracks you loaded; “Verified Plays” count only
          authentic <code>PLAYING</code> events emitted by YouTube or SoundCloud APIs.
        </span>
      </div>

      {/* Summary Stats */}
      <div className="weather-stats-grid" style={{ marginTop: 0 }}>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Total Selections</div>
          <div className="stat-tile-value" style={{ fontSize: '1.6rem' }}>
            {selectedEvents.length}
          </div>
        </div>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Verified Plays (YT/SC)</div>
          <div className="stat-tile-value" style={{ fontSize: '1.6rem', color: 'var(--color-success)' }}>
            {playedEvents.length}
          </div>
        </div>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Favourites Saved</div>
          <div className="stat-tile-value" style={{ fontSize: '1.6rem' }}>
            {favourites.length}
          </div>
        </div>
        <div className="glass-card glass-card-tight">
          <div className="stat-tile-label">Top Platform</div>
          <div className="stat-tile-value" style={{ fontSize: '1.2rem' }}>
            {platformChartData[0]?.name || '—'}
          </div>
        </div>
      </div>

      {/* Charts */}
      {selectedEvents.length > 0 && (
        <div className="analytics-grid">
          <section className="glass-card stack-sm">
            <h3 className="row text-sm" style={{ fontWeight: 700 }}>
              <BarChart3 size={16} color="var(--accent-primary)" /> Most Selected Moods
            </h3>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moodChartData} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                    contentStyle={{
                      background: '#0d1528',
                      border: '1px solid rgba(148,163,184,0.28)',
                      borderRadius: 10,
                      color: '#f1f5f9',
                    }}
                  />
                  <Bar dataKey="count" fill="#818cf8" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-card stack-sm">
            <h3 className="row text-sm" style={{ fontWeight: 700 }}>
              <BarChart3 size={16} color="var(--accent-secondary)" /> Weather Categories Explored
            </h3>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weatherChartData} margin={{ top: 8, right: 12, left: -18, bottom: 4 }}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }}
                    contentStyle={{
                      background: '#0d1528',
                      border: '1px solid rgba(148,163,184,0.28)',
                      borderRadius: 10,
                      color: '#f1f5f9',
                    }}
                  />
                  <Bar dataKey="count" fill="#38bdf8" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-card stack-sm">
            <h3 className="row text-sm" style={{ fontWeight: 700 }}>
              <Radio size={16} color="var(--color-success)" /> Most Visited Platforms
            </h3>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformChartData}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={44}
                    paddingAngle={4}
                    isAnimationActive={false}
                    label={({ name, percent }) => `${name} ${Math.round(percent * 100)}%`}
                  >
                    {platformChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: '#0d1528',
                      border: '1px solid rgba(148,163,184,0.28)',
                      borderRadius: 10,
                      color: '#f1f5f9',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="glass-card stack-sm">
            <h3 className="text-sm" style={{ fontWeight: 700 }}>
              Most Selected Tracks
            </h3>
            <div className="stack-sm">
              {aggregateCounts(selectedEvents, (h) => h.title)
                .slice(0, 5)
                .map((row, idx) => (
                  <div key={row.name} className="history-row" style={{ padding: '10px 12px' }}>
                    <div className="row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
                      <span className="chip chip-accent" style={{ minWidth: 28, justifyContent: 'center' }}>
                        #{idx + 1}
                      </span>
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: '0.88rem',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {row.name}
                      </span>
                    </div>
                    <span className="text-xs text-secondary">{row.count} selections</span>
                  </div>
                ))}
            </div>
          </section>
        </div>
      )}

      {/* Activity Feed */}
      <section className="glass-card stack-md">
        <div className="row-between">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Activity</h3>
          <div className="row" style={{ gap: 6 }}>
            {[
              ['all', `All (${history.length})`],
              ['selected', `Selected (${selectedEvents.length})`],
              ['played', `Played (${playedEvents.length})`],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`pill-btn ${filterEvent === id ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                onClick={() => setFilterEvent(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={History}
            title="No listening activity yet"
            message="Once you select songs or play tracks on YouTube, Spotify, or SoundCloud, your analytics will appear here."
          />
        ) : visibleHistory.length === 0 ? (
          <p className="text-sm text-secondary" style={{ padding: '12px 0' }}>
            No entries match the selected filter yet.
          </p>
        ) : (
          <div className="stack-sm">
            {visibleHistory.map((item) => {
              const provider = getProviderMeta(item.platform);
              const dateLabel = new Date(item.timestamp).toLocaleString([], {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              });
              return (
                <div key={item.id} className="history-row">
                  <div style={{ minWidth: 0, flex: '1 1 220px' }}>
                    <div className="row" style={{ gap: 8 }}>
                      <strong style={{ fontSize: '0.92rem' }}>{item.title}</strong>
                      <span className={`chip ${item.eventType === 'played' ? 'chip-success' : ''}`}>
                        {item.eventType === 'played' ? 'Verified Play' : 'Selected'}
                      </span>
                    </div>
                    <div className="text-xs text-secondary" style={{ marginTop: 2 }}>
                      {item.artist} · {provider.label} · {dateLabel}
                      {item.mood ? ` · ${item.mood}` : ''}
                      {item.weatherCategory ? ` · ${item.weatherCategory.replace('_', ' ')}` : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleReplay(item)}
                  >
                    <Play size={13} /> Open
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        open={confirmClear}
        title="Clear all history?"
        message="This removes your recorded track selections, verified play events, and analytics charts from this browser."
        confirmLabel="Clear History"
        danger
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          clearHistory();
          setConfirmClear(false);
        }}
      />
    </div>
  );
}
