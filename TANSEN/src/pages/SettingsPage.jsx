import { useRef, useState } from 'react';
import { Settings, Download, Upload, Trash2, MapPin, AlertTriangle } from 'lucide-react';
import { MOODS } from '../data/moodData.js';
import { WEATHER_CATEGORIES } from '../utils/weatherMapper.js';
import { validateImportPayload } from '../utils/validation.js';
import { useApp } from '../context/AppContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import ConfirmModal from '../components/ConfirmModal.jsx';

export default function SettingsPage() {
  useDocumentTitle('Settings');
  const { notify } = useToast();
  const {
    preferences,
    updatePreferences,
    favourites,
    playlists,
    history,
    clearHistory,
    clearFavourites,
    clearPlaylists,
    buildExportPayload,
    importUserData,
    useDemoWeather,
  } = useApp();

  const fileInputRef = useRef(null);
  const [confirmAction, setConfirmAction] = useState(null); // 'history' | 'favourites' | 'playlists' | 'location'
  const [importError, setImportError] = useState(null);

  const handleExport = () => {
    const payload = buildExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tansen-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Exported TANSEN backup JSON.', 'success');
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError(null);
    if (file.size > 2 * 1024 * 1024) {
      setImportError('Backup file exceeds the 2 MB safety limit.');
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = validateImportPayload(parsed);
      if (!result.valid) {
        setImportError(result.error);
        notify(result.error, 'error', 5000);
        return;
      }
      importUserData(result.data);
    } catch {
      const msg = 'Could not read that file. Please choose a valid JSON backup.';
      setImportError(msg);
      notify(msg, 'error');
    }
  };

  const confirmConfig = {
    history: {
      title: 'Clear listening history?',
      message: `This will permanently erase ${history.length} recorded history entries.`,
      label: 'Clear History',
      run: clearHistory,
    },
    favourites: {
      title: 'Clear all favourites?',
      message: `This will remove ${favourites.length} saved favourite tracks from your library.`,
      label: 'Clear Favourites',
      run: clearFavourites,
    },
    playlists: {
      title: 'Clear all playlists?',
      message: `This will permanently delete all ${playlists.length} custom playlists.`,
      label: 'Clear Playlists',
      run: clearPlaylists,
    },
    location: {
      title: 'Clear saved location?',
      message: 'TANSEN will remove your saved city and switch back to explicit Demo Atmosphere mode.',
      label: 'Clear Location',
      run: () => {
        updatePreferences({ savedLocation: null });
        useDemoWeather(preferences.demoPreset || 'rainy');
      },
    },
  };

  const activeConfirm = confirmAction ? confirmConfig[confirmAction] : null;

  return (
    <div className="stack-lg">
      <div>
        <h2 className="section-title" style={{ fontSize: '1.6rem' }}>
          <Settings size={24} style={{ color: 'var(--accent-primary)' }} />
          Settings &amp; Data
        </h2>
        <p className="section-subtitle">
          Customize your atmosphere preferences, motion accessibility, and local backups.
        </p>
      </div>

      {/* Preferences */}
      <section className="glass-card stack-sm" aria-label="Experience preferences">
        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: 4 }}>Preferences</h3>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Preferred Mood</div>
            <div className="text-xs text-secondary">Default mood used by the recommendation engine.</div>
          </div>
          <select
            className="select"
            style={{ width: 190 }}
            value={preferences.preferredMood}
            onChange={(e) => updatePreferences({ preferredMood: e.target.value })}
            aria-label="Preferred mood"
          >
            {MOODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Dynamic Weather Theme</div>
            <div className="text-xs text-secondary">
              Automatically match the active sky or pin a specific atmospheric effect.
            </div>
          </div>
          <select
            className="select"
            style={{ width: 190 }}
            value={preferences.weatherThemeOverride || 'auto'}
            onChange={(e) => updatePreferences({ weatherThemeOverride: e.target.value })}
            aria-label="Dynamic weather theme"
          >
            <option value="auto">Auto (Match Weather)</option>
            {Object.values(WEATHER_CATEGORIES).map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Interface Tone</div>
            <div className="text-xs text-secondary">Adjust the base dark surface palette.</div>
          </div>
          <select
            className="select"
            style={{ width: 190 }}
            value={preferences.uiTheme || 'navy'}
            onChange={(e) => updatePreferences({ uiTheme: e.target.value })}
            aria-label="Interface tone"
          >
            <option value="navy">Deep Navy (Default)</option>
            <option value="midnight">Midnight Charcoal</option>
            <option value="dusk">Violet Dusk</option>
          </select>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Motion &amp; Weather Particles</div>
            <div className="text-xs text-secondary">
              Honors your OS reduced-motion setting by default.
            </div>
          </div>
          <select
            className="select"
            style={{ width: 190 }}
            value={preferences.motionPreference || 'system'}
            onChange={(e) => updatePreferences({ motionPreference: e.target.value })}
            aria-label="Motion preference"
          >
            <option value="system">System Default</option>
            <option value="full">Full Atmosphere</option>
            <option value="reduced">Reduced Motion</option>
          </select>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Saved Location</div>
            <div className="text-xs text-secondary">
              {preferences.savedLocation ? (
                <span className="row" style={{ gap: 5, marginTop: 2 }}>
                  <MapPin size={12} /> {preferences.savedLocation.name}
                  {preferences.savedLocation.country ? `, ${preferences.savedLocation.country}` : ''} (
                  {preferences.savedLocation.latitude.toFixed(2)}, {preferences.savedLocation.longitude.toFixed(2)})
                </span>
              ) : (
                'No saved location (currently using Demo Atmosphere).'
              )}
            </div>
          </div>
          {preferences.savedLocation && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setConfirmAction('location')}>
              Clear Location
            </button>
          )}
        </div>
      </section>

      {/* Export / Import */}
      <section className="glass-card stack-md" aria-label="Backup and restore local data">
        <div>
          <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>Export &amp; Import Local Data</h3>
          <p className="text-xs text-secondary" style={{ marginTop: 3 }}>
            Your favourites, playlists, preferences, and history live purely in browser LocalStorage. Imported JSON is
            schema-validated before applying.
          </p>
        </div>

        <div className="row">
          <button type="button" className="btn btn-primary btn-sm" onClick={handleExport}>
            <Download size={15} /> Export Backup JSON
          </button>

          <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
            <Upload size={15} /> Import Backup JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            style={{ display: 'none' }}
            aria-label="Import TANSEN JSON backup file"
          />
        </div>

        {importError && (
          <div
            className="row"
            role="alert"
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'rgba(248,113,113,0.1)',
              border: '1px solid rgba(248,113,113,0.3)',
              color: '#fca5a5',
              fontSize: '0.82rem',
            }}
          >
            <AlertTriangle size={15} /> {importError}
          </div>
        )}
      </section>

      {/* Destructive Clears */}
      <section className="glass-card stack-sm" aria-label="Clear stored data">
        <h3 style={{ fontSize: '1.08rem', fontWeight: 700, color: '#fca5a5' }}>Danger Zone</h3>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Clear Listening History</div>
            <div className="text-xs text-secondary">{history.length} entries currently stored.</div>
          </div>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={history.length === 0}
            onClick={() => setConfirmAction('history')}
          >
            <Trash2 size={14} /> Clear
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Clear Favourites</div>
            <div className="text-xs text-secondary">{favourites.length} saved tracks.</div>
          </div>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={favourites.length === 0}
            onClick={() => setConfirmAction('favourites')}
          >
            <Trash2 size={14} /> Clear
          </button>
        </div>

        <div className="setting-row">
          <div>
            <div style={{ fontWeight: 600 }}>Clear All Playlists</div>
            <div className="text-xs text-secondary">{playlists.length} custom playlists.</div>
          </div>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            disabled={playlists.length === 0}
            onClick={() => setConfirmAction('playlists')}
          >
            <Trash2 size={14} /> Clear
          </button>
        </div>
      </section>

      <ConfirmModal
        open={Boolean(activeConfirm)}
        title={activeConfirm?.title || ''}
        message={activeConfirm?.message || ''}
        confirmLabel={activeConfirm?.label || 'Confirm'}
        danger
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          activeConfirm?.run?.();
          setConfirmAction(null);
        }}
      />
    </div>
  );
}
