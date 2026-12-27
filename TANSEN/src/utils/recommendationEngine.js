/**
 * TANSEN Smart Recommendation Engine
 * Weighted scoring model:
 *   Weather match: 40%
 *   Mood match:    40%
 *   Time match:    20%
 */

import { getWeatherCategoryMeta } from './weatherMapper.js';
import { getTimeBucketMeta } from './timeMapper.js';

export const SCORE_WEIGHTS = {
  weather: 40,
  mood: 40,
  time: 20,
};

const WEATHER_LABELS = {
  rainy: 'rainy',
  sunny: 'sunny',
  cloudy: 'cloudy',
  thunderstorm: 'stormy',
  cold: 'cold',
  clear_night: 'clear night',
};

const MOOD_LABELS = {
  happy: 'Happy',
  sad: 'Sad',
  romantic: 'Romantic',
  relax: 'Relax',
  focus: 'Focus',
  energetic: 'Energetic',
};

const MOOD_GENRE_AFFINITY = {
  happy: ['happy', 'pop', 'feel-good', 'upbeat', 'sunny', 'positive'],
  sad: ['sad', 'acoustic', 'soft', 'piano', 'melancholic', 'indie'],
  romantic: ['romantic', 'jazz', 'acoustic', 'r&b', 'bossa nova', 'pop'],
  relax: ['relaxing', 'chill', 'lo-fi', 'ambient', 'piano', 'cozy', 'nature'],
  focus: ['focus', 'lo-fi', 'instrumental', 'deep ambient', 'piano', 'study'],
  energetic: ['energetic', 'workout', 'hip-hop', 'electronic', 'pop', 'synthwave', 'upbeat'],
};

function normalizeTags(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
}

function genreOverlapScore(genreText, targetKeywords) {
  if (!genreText || !targetKeywords?.length) return 0;
  const lower = genreText.toLowerCase();
  const hits = targetKeywords.filter((kw) => lower.includes(kw.toLowerCase()));
  return hits.length > 0 ? Math.min(1, 0.55 + (hits.length - 1) * 0.2) : 0;
}

function buildReason({ weatherMatched, moodMatched, timeMatched, weatherCategory, mood, timeBucket, isFallback }) {
  const weatherWord = WEATHER_LABELS[weatherCategory] || weatherCategory;
  const moodLabel = MOOD_LABELS[mood] || mood;
  const timeWord = timeBucket || 'now';

  if (isFallback) {
    return `Curated fallback pick while you explore ${moodLabel} vibes for a ${weatherWord} ${timeWord}.`;
  }

  if (weatherMatched && moodMatched && timeMatched) {
    return `Top match: ideal for ${weatherWord} weather, your ${moodLabel} mood, and ${timeWord} hours.`;
  }
  if (weatherMatched && moodMatched) {
    return `Recommended because it's ${weatherWord} outside and you selected ${moodLabel}.`;
  }
  if (weatherMatched && timeMatched) {
    return `Recommended for ${weatherWord} skies and your ${timeWord} listening window.`;
  }
  if (moodMatched && timeMatched) {
    return `Matches your ${moodLabel} mood and fits ${timeWord} energy.`;
  }
  if (weatherMatched) {
    return `Fits the current ${weatherWord} atmosphere.`;
  }
  if (moodMatched) {
    return `Matches your selected ${moodLabel} mood.`;
  }
  if (timeMatched) {
    return `Well suited for ${timeWord} listening.`;
  }
  return `Versatile ${moodLabel}-friendly selection from the TANSEN library.`;
}

export function scoreTrack(track, { weatherCategory = 'cloudy', mood = 'relax', timeBucket = 'evening' } = {}) {
  if (!track) return null;

  const weatherTags = normalizeTags(track.weatherTags);
  const moodTags = normalizeTags(track.moodTags);
  const timeTags = normalizeTags(track.timeTags);
  const genre = String(track.genre || '');
  const description = String(track.description || '');
  const combinedText = `${genre} ${description}`;

  const weatherMeta = getWeatherCategoryMeta(weatherCategory);
  const timeMeta = getTimeBucketMeta(timeBucket);
  const moodKeywords = MOOD_GENRE_AFFINITY[mood] || [];

  // 1. Weather Match (40%)
  let weatherRatio = 0;
  let weatherMatched = false;
  if (weatherTags.includes(weatherCategory)) {
    weatherRatio = 1;
    weatherMatched = true;
  } else {
    const genreRatio = genreOverlapScore(combinedText, weatherMeta.genres);
    if (genreRatio > 0) {
      weatherRatio = genreRatio * 0.65;
      weatherMatched = genreRatio >= 0.55;
    }
  }

  // 2. Mood Match (40%)
  let moodRatio = 0;
  let moodMatched = false;
  const moodIndex = moodTags.indexOf(mood);
  if (moodIndex === 0) {
    moodRatio = 1;
    moodMatched = true;
  } else if (moodIndex > 0) {
    moodRatio = 0.85;
    moodMatched = true;
  } else {
    const genreRatio = genreOverlapScore(combinedText, moodKeywords);
    if (genreRatio > 0) {
      moodRatio = genreRatio * 0.6;
      moodMatched = genreRatio >= 0.55;
    }
  }

  // 3. Time Match (20%)
  let timeRatio = 0;
  let timeMatched = false;
  if (timeTags.includes(timeBucket)) {
    timeRatio = 1;
    timeMatched = true;
  } else {
    const genreRatio = genreOverlapScore(combinedText, timeMeta.genres);
    if (genreRatio > 0) {
      timeRatio = genreRatio * 0.6;
      timeMatched = genreRatio >= 0.55;
    }
  }

  const weatherScore = Math.round(weatherRatio * SCORE_WEIGHTS.weather);
  const moodScore = Math.round(moodRatio * SCORE_WEIGHTS.mood);
  const timeScore = Math.round(timeRatio * SCORE_WEIGHTS.time);
  const totalScore = Math.min(100, weatherScore + moodScore + timeScore);

  const isFallback = totalScore < 25;

  return {
    track,
    score: totalScore,
    breakdown: {
      weather: weatherScore,
      mood: moodScore,
      time: timeScore,
    },
    matches: {
      weather: weatherMatched,
      mood: moodMatched,
      time: timeMatched,
    },
    isFallback,
    reason: buildReason({
      weatherMatched,
      moodMatched,
      timeMatched,
      weatherCategory,
      mood,
      timeBucket,
      isFallback,
    }),
  };
}

/**
 * Returns deduplicated recommendations sorted by relevance.
 * Verified playable entries are prioritized slightly on equal score ties.
 */
export function getRecommendations(
  catalog,
  {
    weatherCategory = 'cloudy',
    mood = 'relax',
    timeBucket = 'evening',
    limit = 12,
    includeUnverified = false,
    platformFilter = 'all',
  } = {}
) {
  if (!Array.isArray(catalog) || catalog.length === 0) return [];

  const seenIds = new Set();
  const seenContent = new Set();

  const filtered = catalog.filter((entry) => {
    if (!entry || !entry.id) return false;
    if (seenIds.has(entry.id)) return false;
    if (!includeUnverified && entry.availabilityStatus === 'needs_config') return false;
    if (platformFilter !== 'all' && entry.platform !== platformFilter) return false;

    const contentKey = entry.contentId ? `${entry.platform}:${entry.contentId.toLowerCase()}` : null;
    if (contentKey && entry.availabilityStatus === 'verified' && seenContent.has(contentKey)) {
      return false;
    }

    seenIds.add(entry.id);
    if (contentKey && entry.availabilityStatus === 'verified') {
      seenContent.add(contentKey);
    }
    return true;
  });

  const scored = filtered
    .map((entry) => scoreTrack(entry, { weatherCategory, mood, timeBucket }))
    .filter(Boolean)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aVerified = a.track.availabilityStatus === 'verified' ? 1 : 0;
      const bVerified = b.track.availabilityStatus === 'verified' ? 1 : 0;
      if (bVerified !== aVerified) return bVerified - aVerified;
      return a.track.title.localeCompare(b.track.title);
    });

  return limit > 0 ? scored.slice(0, limit) : scored;
}

/**
 * Deterministic string hash (FNV-1a 32-bit) for controlled Daily Weather Mix rotation.
 */
function hashString(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getDailyWeatherMix(
  catalog,
  { weatherCategory = 'cloudy', mood = 'relax', timeBucket = 'evening', refreshNonce = 0, size = 8 } = {}
) {
  const ranked = getRecommendations(catalog, {
    weatherCategory,
    mood,
    timeBucket,
    limit: 24,
    includeUnverified: false,
  });

  if (ranked.length === 0) return [];

  const today = new Date().toISOString().slice(0, 10);
  const seedBase = `${today}|${weatherCategory}|${mood}|${timeBucket}|${refreshNonce}`;

  // Group lightly by score bands so high relevance stays on top while manual refresh rotates variety
  const rotated = [...ranked].sort((a, b) => {
    const bandA = Math.floor(a.score / 15);
    const bandB = Math.floor(b.score / 15);
    if (bandB !== bandA) return bandB - bandA;
    const hA = hashString(`${seedBase}|${a.track.id}`);
    const hB = hashString(`${seedBase}|${b.track.id}`);
    return hA - hB;
  });

  return rotated.slice(0, size);
}
