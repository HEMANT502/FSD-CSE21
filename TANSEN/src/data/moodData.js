export const MOODS = [
  {
    id: 'happy',
    label: 'Happy',
    tagline: 'Upbeat, bright & feel-good',
    color: '#fbbf24',
    icon: 'Smile',
    genres: ['Pop', 'Happy', 'Feel-Good', 'Indie'],
  },
  {
    id: 'sad',
    label: 'Sad',
    tagline: 'Reflective, soft & poetic',
    color: '#60a5fa',
    icon: 'CloudDrizzle',
    genres: ['Acoustic', 'Piano', 'Melancholic', 'Indie'],
  },
  {
    id: 'romantic',
    label: 'Romantic',
    tagline: 'Warm, tender & intimate',
    color: '#f472b6',
    icon: 'Heart',
    genres: ['R&B', 'Jazz', 'Pop', 'Acoustic'],
  },
  {
    id: 'relax',
    label: 'Relax',
    tagline: 'Calm, airy & unhurried',
    color: '#34d399',
    icon: 'Feather',
    genres: ['Lo-fi', 'Ambient', 'Relaxing', 'Piano'],
  },
  {
    id: 'focus',
    label: 'Focus',
    tagline: 'Steady, minimal & deep',
    color: '#818cf8',
    icon: 'Brain',
    genres: ['Lo-fi', 'Instrumental', 'Deep Ambient', 'Study'],
  },
  {
    id: 'energetic',
    label: 'Energetic',
    tagline: 'Driven, bold & electric',
    color: '#fb923c',
    icon: 'Zap',
    genres: ['Electronic', 'Workout', 'Pop', 'Synthwave'],
  },
];

export function getMoodMeta(moodId) {
  return MOODS.find((m) => m.id === moodId) || MOODS[3];
}
