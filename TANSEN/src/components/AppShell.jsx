import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Compass,
  Library,
  ListMusic,
  History,
  Settings,
  Info,
  AudioLines,
  CloudSun,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getMoodMeta } from '../data/moodData.js';
import { getWeatherCategoryMeta } from '../utils/weatherMapper.js';
import DynamicWeatherBackdrop from './DynamicWeatherBackdrop.jsx';
import MusicEmbed from './MusicEmbed.jsx';
import MiniPlayer from './MiniPlayer.jsx';
import PlaylistPickerModal from './PlaylistPickerModal.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', shortLabel: 'Home', icon: Home },
  { to: '/discover', label: 'Discover Music', shortLabel: 'Discover', icon: Compass },
  { to: '/library', label: 'Music Library', shortLabel: 'Library', icon: Library },
  { to: '/playlists', label: 'My Playlists', shortLabel: 'Playlists', icon: ListMusic },
  { to: '/history', label: 'Listening History', shortLabel: 'History', icon: History },
];

const SECONDARY_ITEMS = [
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'About TANSEN', icon: Info },
];

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/discover': 'Discover Music',
  '/library': 'Music Library',
  '/playlists': 'My Playlists',
  '/history': 'Listening History & Analytics',
  '/settings': 'Settings',
  '/about': 'About TANSEN',
};

export default function AppShell({ children }) {
  const location = useLocation();
  const { weather, activeWeatherCategory, selectedMood, favourites, playlists, preferences } = useApp();

  const moodMeta = getMoodMeta(selectedMood);
  const weatherMeta = getWeatherCategoryMeta(activeWeatherCategory);
  const currentTitle = PAGE_TITLES[location.pathname] || 'TANSEN';

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <DynamicWeatherBackdrop />

      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Primary navigation">
        <NavLink to="/" className="brand-lockup">
          <div className="brand-mark">
            <AudioLines size={22} color="#e0e7ff" />
          </div>
          <div className="brand-text">
            <strong>TANSEN</strong>
            <span>Feel the Weather.</span>
          </div>
        </NavLink>

        <nav className="sidebar-nav">
          <span className="nav-section-label">Explore</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/library' && favourites.length > 0
                ? favourites.length
                : item.to === '/playlists' && playlists.length > 0
                ? playlists.length
                : null;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {badge !== null && <span className="nav-badge">{badge}</span>}
              </NavLink>
            );
          })}

          <span className="nav-section-label" style={{ marginTop: 12 }}>
            System
          </span>
          {SECONDARY_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-title">
            <CloudSun size={14} style={{ color: 'var(--accent-secondary)' }} />
            Active Atmosphere
          </div>
          <div className="sidebar-footer-meta">
            <strong>{weatherMeta.label}</strong>
            <span>{weather ? `${weather.temperature}°C` : '—'}</span>
          </div>
          <div className="sidebar-footer-sub">
            {preferences.savedLocation?.name || 'Demo Mode'} · Mood: {moodMeta.label}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <NavLink to="/" className="mobile-brand">
              <div className="brand-mark" style={{ width: 32, height: 32, borderRadius: 10 }}>
                <AudioLines size={17} color="#e0e7ff" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '0.07em' }}>
                TANSEN
              </span>
            </NavLink>
            <h1 className="page-heading-compact topbar-desktop-title">{currentTitle}</h1>
          </div>

          <div className="topbar-right">
            <span className="chip chip-accent topbar-hide-xs">
              {weatherMeta.label} · {weather ? `${weather.temperature}°C` : 'Demo'}
            </span>
            <span className="chip" style={{ borderColor: `${moodMeta.color}55`, color: moodMeta.color }}>
              {moodMeta.label}
            </span>
            <NavLink to="/settings" className="btn-icon" aria-label="Open Settings" title="Settings">
              <Settings size={18} />
            </NavLink>
            <NavLink to="/about" className="btn-icon" aria-label="About TANSEN" title="About TANSEN">
              <Info size={18} />
            </NavLink>
          </div>
        </header>

        <main id="main-content" className="page-content">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <div className="mobile-nav-inner">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.shortLabel}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Single Persistent Player Host + Mini Player + Playlist Modal */}
      <MusicEmbed />
      <MiniPlayer />
      <PlaylistPickerModal />
    </div>
  );
}
