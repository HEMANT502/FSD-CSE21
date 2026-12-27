/**
 * Validates external URLs against strict provider domain allowlists and builds
 * official embed / external link URLs for YouTube, Spotify, and SoundCloud.
 */

const ALLOWED_DOMAINS = {
  youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com'],
  spotify: ['open.spotify.com'],
  soundcloud: ['soundcloud.com', 'www.soundcloud.com', 'w.soundcloud.com'],
};

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const SPOTIFY_URI_RE = /^(track|album|playlist|episode|show)\/([a-zA-Z0-9]{15,32})$/;

export function isTrustedProviderUrl(rawUrl, platform) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    const list = ALLOWED_DOMAINS[platform] || Object.values(ALLOWED_DOMAINS).flat();
    return list.includes(host);
  } catch {
    return false;
  }
}

export function isValidYouTubeId(id) {
  return typeof id === 'string' && YOUTUBE_ID_RE.test(id.trim());
}

export function extractYouTubeId(contentIdOrUrl) {
  if (!contentIdOrUrl || typeof contentIdOrUrl !== 'string') return null;
  const trimmed = contentIdOrUrl.trim();
  if (isValidYouTubeId(trimmed)) return trimmed;

  if (!isTrustedProviderUrl(trimmed, 'youtube')) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      const candidate = parsed.pathname.slice(1).split('/')[0];
      return isValidYouTubeId(candidate) ? candidate : null;
    }
    const vParam = parsed.searchParams.get('v');
    if (isValidYouTubeId(vParam)) return vParam;

    const embedMatch = parsed.pathname.match(/^\/(embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch && isValidYouTubeId(embedMatch[2])) return embedMatch[2];
  } catch {
    return null;
  }

  return null;
}

export function parseSpotifyContent(contentIdOrUrl) {
  if (!contentIdOrUrl || typeof contentIdOrUrl !== 'string') return null;
  const trimmed = contentIdOrUrl.trim();

  const directMatch = trimmed.match(SPOTIFY_URI_RE);
  if (directMatch) {
    return { type: directMatch[1], id: directMatch[2] };
  }

  if (!isTrustedProviderUrl(trimmed, 'spotify')) return null;

  try {
    const parsed = new URL(trimmed);
    const cleanPath = parsed.pathname.replace(/^\/embed\//, '/').replace(/^\/intl-[a-z-]+\//, '/');
    const pathMatch = cleanPath.match(/^\/(track|album|playlist|episode|show)\/([a-zA-Z0-9]{15,32})/);
    if (pathMatch) {
      return { type: pathMatch[1], id: pathMatch[2] };
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYouTubeEmbedUrl(contentIdOrUrl, { autoplay = false } = {}) {
  const videoId = extractYouTubeId(contentIdOrUrl);
  if (!videoId) return null;
  const params = new URLSearchParams({
    enablejsapi: '1',
    rel: '0',
    modestbranding: '1',
    autoplay: autoplay ? '1' : '0',
  });
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export function buildYouTubeWatchUrl(contentIdOrUrl) {
  const videoId = extractYouTubeId(contentIdOrUrl);
  if (!videoId) return null;
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function buildYouTubeThumbnailUrl(contentIdOrUrl) {
  const videoId = extractYouTubeId(contentIdOrUrl);
  if (!videoId) return null;
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function buildSpotifyEmbedUrl(contentIdOrUrl) {
  const parsed = parseSpotifyContent(contentIdOrUrl);
  if (!parsed) return null;
  return `https://open.spotify.com/embed/${parsed.type}/${parsed.id}?utm_source=generator&theme=0`;
}

export function buildSpotifyOpenUrl(contentIdOrUrl) {
  const parsed = parseSpotifyContent(contentIdOrUrl);
  if (!parsed) return null;
  return `https://open.spotify.com/${parsed.type}/${parsed.id}`;
}

export function buildSoundCloudEmbedUrl(contentUrl, { autoplay = false } = {}) {
  if (!isTrustedProviderUrl(contentUrl, 'soundcloud')) return null;
  const params = new URLSearchParams({
    url: contentUrl.trim(),
    color: '#818cf8',
    auto_play: autoplay ? 'true' : 'false',
    hide_related: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    visual: 'true',
  });
  return `https://w.soundcloud.com/player/?${params.toString()}`;
}

export function buildExternalUrl(track) {
  if (!track) return null;
  if (track.externalUrl && isTrustedProviderUrl(track.externalUrl, track.platform)) {
    return track.externalUrl;
  }
  switch (track.platform) {
    case 'youtube':
      return buildYouTubeWatchUrl(track.contentId);
    case 'spotify':
      return buildSpotifyOpenUrl(track.contentId);
    case 'soundcloud':
      return isTrustedProviderUrl(track.contentId, 'soundcloud') ? track.contentId : null;
    default:
      return null;
  }
}

export function getEmbedAvailability(track) {
  if (!track) return { canEmbed: false, reason: 'No track selected.' };
  if (track.availabilityStatus === 'needs_config') {
    return {
      canEmbed: false,
      reason: 'This catalog entry requires a verified embed URL or ID before playback.',
    };
  }
  if (track.platform === 'youtube') {
    const id = extractYouTubeId(track.contentId);
    return id
      ? { canEmbed: true, videoId: id }
      : { canEmbed: false, reason: 'Invalid or missing YouTube video ID.' };
  }
  if (track.platform === 'spotify') {
    const parsed = parseSpotifyContent(track.contentId);
    return parsed
      ? { canEmbed: true, ...parsed }
      : { canEmbed: false, reason: 'Invalid or missing Spotify track, album, or playlist URL.' };
  }
  if (track.platform === 'soundcloud') {
    const valid = isTrustedProviderUrl(track.contentId, 'soundcloud');
    return valid
      ? { canEmbed: true, url: track.contentId }
      : { canEmbed: false, reason: 'Invalid or untrusted SoundCloud URL.' };
  }
  return { canEmbed: false, reason: 'Unsupported music provider.' };
}
