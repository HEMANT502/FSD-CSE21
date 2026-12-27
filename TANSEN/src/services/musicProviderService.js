/**
 * Provider metadata & capability registry so each embedded platform is treated
 * honestly without simulating controls that third-party iframes do not expose.
 */

export const PROVIDER_META = {
  youtube: {
    id: 'youtube',
    label: 'YouTube',
    shortLabel: 'YT',
    color: '#ff4d4f',
    chipClass: 'chip-youtube',
    supportsProgrammaticControl: true,
    supportsPlaybackEvents: true,
    limitationNote:
      'Uses the official YouTube IFrame Player API. Playback and embedding depend on each video owner’s settings and browser autoplay rules.',
  },
  spotify: {
    id: 'spotify',
    label: 'Spotify',
    shortLabel: 'SP',
    color: '#1ed760',
    chipClass: 'chip-spotify',
    supportsProgrammaticControl: false,
    supportsPlaybackEvents: false,
    limitationNote:
      'Uses the official Spotify Embed iframe. Use Spotify’s native controls inside the player. Visitors not signed into Spotify usually hear 30-second previews.',
  },
  soundcloud: {
    id: 'soundcloud',
    label: 'SoundCloud',
    shortLabel: 'SC',
    color: '#ff6a00',
    chipClass: 'chip-soundcloud',
    supportsProgrammaticControl: true,
    supportsPlaybackEvents: true,
    limitationNote:
      'Uses the official SoundCloud HTML5 Widget API. Private, region-locked, or SoundCloud Go+ tracks cannot be streamed in embeds.',
  },
};

export function getProviderMeta(platform) {
  return PROVIDER_META[platform] || PROVIDER_META.youtube;
}

export function getYouTubeErrorMessage(code) {
  switch (Number(code)) {
    case 2:
      return 'Invalid YouTube video ID parameter.';
    case 5:
      return 'HTML5 player error occurred while loading this YouTube video.';
    case 100:
      return 'This YouTube video was removed or marked private.';
    case 101:
    case 150:
      return 'The video owner has disabled embedded playback. You can open it directly on YouTube.';
    default:
      return 'YouTube could not play this video here. Try opening it directly on YouTube.';
  }
}
