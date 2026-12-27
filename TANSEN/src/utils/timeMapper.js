/**
 * Maps local hour (0-23) to TANSEN time-of-day buckets and musical characteristics.
 */

export const TIME_BUCKETS = {
  morning: {
    id: 'morning',
    label: 'Morning',
    greeting: 'Good morning',
    range: '05:00 – 11:59',
    genres: ['Fresh', 'Energetic', 'Positive', 'Acoustic'],
    description: 'Bright, positive textures to ease you into the day.',
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    greeting: 'Good afternoon',
    range: '12:00 – 16:59',
    genres: ['Upbeat', 'Pop', 'Focus', 'Lo-fi'],
    description: 'Steady rhythm and upbeat clarity for peak momentum.',
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    greeting: 'Good evening',
    range: '17:00 – 20:59',
    genres: ['Chill', 'Acoustic', 'Relaxing', 'Jazz'],
    description: 'Golden-hour warmth with laid-back grooves and acoustics.',
  },
  night: {
    id: 'night',
    label: 'Night',
    greeting: 'Good night',
    range: '21:00 – 04:59',
    genres: ['Lo-fi', 'Ambient', 'Soft Instrumental', 'Sleep'],
    description: 'Calm, atmospheric instrumentals crafted for late hours.',
  },
};

export function mapHourToTimeBucket(hour) {
  const h = Number(hour);
  if (!Number.isFinite(h)) return 'evening';
  const normalized = ((Math.floor(h) % 24) + 24) % 24;
  if (normalized >= 5 && normalized < 12) return 'morning';
  if (normalized >= 12 && normalized < 17) return 'afternoon';
  if (normalized >= 17 && normalized < 21) return 'evening';
  return 'night';
}

export function getLocalTimeInfo(date = new Date(), timezone = null) {
  try {
    if (timezone) {
      const hourStr = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        hour12: false,
        timeZone: timezone,
      }).format(date);
      const parsedHour = Number(hourStr) % 24;
      const formatted = new Intl.DateTimeFormat('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        weekday: 'short',
        timeZone: timezone,
      }).format(date);
      const bucket = mapHourToTimeBucket(parsedHour);
      return {
        hour: parsedHour,
        bucket,
        formatted,
        meta: TIME_BUCKETS[bucket],
      };
    }
  } catch {
    // Fall back gracefully to browser local time if timezone string is invalid
  }

  const hour = date.getHours();
  const bucket = mapHourToTimeBucket(hour);
  const formatted = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    weekday: 'short',
  }).format(date);

  return {
    hour,
    bucket,
    formatted,
    meta: TIME_BUCKETS[bucket],
  };
}

export function getTimeBucketMeta(bucketId) {
  return TIME_BUCKETS[bucketId] || TIME_BUCKETS.evening;
}
