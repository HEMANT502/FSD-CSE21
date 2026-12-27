/**
 * Input validation & sanitization for user playlists and imported JSON backups.
 */

const VALID_MOODS = new Set(['happy', 'sad', 'romantic', 'relax', 'focus', 'energetic']);
const VALID_THEMES = new Set(['auto', 'rainy', 'sunny', 'cloudy', 'thunderstorm', 'cold', 'clear_night']);
const VALID_UI_THEMES = new Set(['navy', 'midnight', 'dusk']);
const VALID_MOTION = new Set(['system', 'full', 'reduced']);

export function sanitizeText(value, maxLen = 80) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLen);
}

export function validateImportPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Backup file must contain a JSON object.' };
  }

  const sanitized = {};

  if (raw.favourites !== undefined) {
    if (!Array.isArray(raw.favourites)) {
      return { valid: false, error: '"favourites" must be an array of track IDs.' };
    }
    sanitized.favourites = [
      ...new Set(
        raw.favourites
          .filter((id) => typeof id === 'string')
          .map((id) => sanitizeText(id, 80))
          .filter(Boolean)
      ),
    ].slice(0, 500);
  }

  if (raw.playlists !== undefined) {
    if (!Array.isArray(raw.playlists)) {
      return { valid: false, error: '"playlists" must be an array.' };
    }
    const cleanPlaylists = [];
    for (const pl of raw.playlists.slice(0, 100)) {
      if (!pl || typeof pl !== 'object' || Array.isArray(pl)) {
        return { valid: false, error: 'Each playlist entry must be an object.' };
      }
      const name = sanitizeText(pl.name, 60);
      if (!name) continue;
      const trackIds = Array.isArray(pl.trackIds)
        ? [...new Set(pl.trackIds.filter((id) => typeof id === 'string').map((id) => sanitizeText(id, 80)).filter(Boolean))].slice(0, 300)
        : [];
      cleanPlaylists.push({
        id: sanitizeText(pl.id, 64) || `pl-${Date.now()}-${cleanPlaylists.length}`,
        name,
        description: sanitizeText(pl.description || '', 160),
        trackIds,
        createdAt: typeof pl.createdAt === 'string' ? pl.createdAt : new Date().toISOString(),
        updatedAt: typeof pl.updatedAt === 'string' ? pl.updatedAt : new Date().toISOString(),
      });
    }
    sanitized.playlists = cleanPlaylists;
  }

  if (raw.history !== undefined) {
    if (!Array.isArray(raw.history)) {
      return { valid: false, error: '"history" must be an array.' };
    }
    sanitized.history = raw.history
      .slice(0, 200)
      .filter((item) => item && typeof item === 'object' && typeof item.trackId === 'string')
      .map((item) => ({
        id: sanitizeText(item.id, 64) || `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        trackId: sanitizeText(item.trackId, 80),
        title: sanitizeText(item.title || 'Unknown Track', 120),
        artist: sanitizeText(item.artist || 'Unknown Artist', 80),
        platform: ['youtube', 'spotify', 'soundcloud'].includes(item.platform) ? item.platform : 'youtube',
        eventType: item.eventType === 'played' ? 'played' : 'selected',
        mood: VALID_MOODS.has(item.mood) ? item.mood : null,
        weatherCategory: typeof item.weatherCategory === 'string' ? sanitizeText(item.weatherCategory, 32) : null,
        timestamp: typeof item.timestamp === 'string' ? item.timestamp : new Date().toISOString(),
      }));
  }

  if (raw.preferences !== undefined) {
    if (!raw.preferences || typeof raw.preferences !== 'object' || Array.isArray(raw.preferences)) {
      return { valid: false, error: '"preferences" must be an object.' };
    }
    const prefs = {};
    if (VALID_MOODS.has(raw.preferences.preferredMood)) prefs.preferredMood = raw.preferences.preferredMood;
    if (VALID_THEMES.has(raw.preferences.weatherThemeOverride)) {
      prefs.weatherThemeOverride = raw.preferences.weatherThemeOverride;
    }
    if (VALID_UI_THEMES.has(raw.preferences.uiTheme)) prefs.uiTheme = raw.preferences.uiTheme;
    if (VALID_MOTION.has(raw.preferences.motionPreference)) prefs.motionPreference = raw.preferences.motionPreference;
    if (raw.preferences.savedLocation && typeof raw.preferences.savedLocation === 'object') {
      const loc = raw.preferences.savedLocation;
      if (Number.isFinite(Number(loc.latitude)) && Number.isFinite(Number(loc.longitude))) {
        prefs.savedLocation = {
          name: sanitizeText(loc.name || 'Saved Location', 80),
          country: sanitizeText(loc.country || '', 60),
          latitude: Math.max(-90, Math.min(90, Number(loc.latitude))),
          longitude: Math.max(-180, Math.min(180, Number(loc.longitude))),
          timezone: sanitizeText(loc.timezone || '', 64) || null,
          source: loc.source === 'geolocation' ? 'geolocation' : 'manual',
        };
      }
    }
    sanitized.preferences = prefs;
  }

  if (Object.keys(sanitized).length === 0) {
    return { valid: false, error: 'Backup JSON did not contain any recognized TANSEN data fields.' };
  }

  return { valid: true, data: sanitized };
}
