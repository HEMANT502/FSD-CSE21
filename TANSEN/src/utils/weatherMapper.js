/**
 * Maps Open-Meteo WMO weather codes and ambient conditions into normalized
 * TANSEN weather categories used for themes and music recommendations.
 */

export const WEATHER_CATEGORIES = {
  rainy: {
    id: 'rainy',
    label: 'Rainy',
    theme: 'rainy',
    description: 'Soft drops and moody skies call for warm, soothing sounds.',
    genres: ['Lo-fi', 'Ambient', 'Relaxing', 'Rain Ambience'],
    icon: 'CloudRain',
  },
  sunny: {
    id: 'sunny',
    label: 'Sunny',
    theme: 'sunny',
    description: 'Bright skies pair naturally with upbeat, uplifting grooves.',
    genres: ['Happy', 'Pop', 'Energetic', 'Feel-Good'],
    icon: 'Sun',
  },
  cloudy: {
    id: 'cloudy',
    label: 'Cloudy',
    theme: 'cloudy',
    description: 'Overcast calm invites melodic indie and mellow acoustics.',
    genres: ['Indie', 'Calm', 'Melodious', 'Acoustic'],
    icon: 'Cloud',
  },
  thunderstorm: {
    id: 'thunderstorm',
    label: 'Thunderstorm',
    theme: 'thunderstorm',
    description: 'Electric skies match deep ambient layers and cinematic instrumentals.',
    genres: ['Deep Ambient', 'Instrumental', 'Synthwave', 'Soundscape'],
    icon: 'CloudLightning',
  },
  cold: {
    id: 'cold',
    label: 'Cold',
    theme: 'cold',
    description: 'Crisp chilly air feels right with cozy acoustic and soft piano.',
    genres: ['Acoustic', 'Soft', 'Cozy', 'Piano'],
    icon: 'Snowflake',
  },
  clear_night: {
    id: 'clear_night',
    label: 'Clear Night',
    theme: 'clear_night',
    description: 'Starlit stillness welcomes chill lo-fi and gentle instrumentals.',
    genres: ['Chill', 'Lo-fi', 'Instrumental', 'Ambient'],
    icon: 'MoonStar',
  },
};

export const DEMO_WEATHER_PRESETS = {
  rainy: {
    temperature: 19,
    apparentTemperature: 18,
    humidity: 86,
    windSpeed: 14,
    weatherCode: 63,
    conditionLabel: 'Moderate Rain',
    isDay: 1,
  },
  sunny: {
    temperature: 29,
    apparentTemperature: 31,
    humidity: 44,
    windSpeed: 9,
    weatherCode: 0,
    conditionLabel: 'Clear Sky',
    isDay: 1,
  },
  cloudy: {
    temperature: 21,
    apparentTemperature: 20,
    humidity: 67,
    windSpeed: 12,
    weatherCode: 3,
    conditionLabel: 'Overcast',
    isDay: 1,
  },
  thunderstorm: {
    temperature: 20,
    apparentTemperature: 19,
    humidity: 91,
    windSpeed: 28,
    weatherCode: 95,
    conditionLabel: 'Thunderstorm',
    isDay: 0,
  },
  cold: {
    temperature: 7,
    apparentTemperature: 4,
    humidity: 72,
    windSpeed: 18,
    weatherCode: 73,
    conditionLabel: 'Light Snowfall',
    isDay: 1,
  },
  clear_night: {
    temperature: 16,
    apparentTemperature: 15,
    humidity: 58,
    windSpeed: 7,
    weatherCode: 0,
    conditionLabel: 'Clear Night',
    isDay: 0,
  },
};

const WMO_LABELS = {
  0: 'Clear Sky',
  1: 'Mainly Clear',
  2: 'Partly Cloudy',
  3: 'Overcast',
  45: 'Foggy',
  48: 'Rime Fog',
  51: 'Light Drizzle',
  53: 'Moderate Drizzle',
  55: 'Dense Drizzle',
  56: 'Freezing Drizzle',
  57: 'Heavy Freezing Drizzle',
  61: 'Slight Rain',
  63: 'Moderate Rain',
  65: 'Heavy Rain',
  66: 'Freezing Rain',
  67: 'Heavy Freezing Rain',
  71: 'Light Snow',
  73: 'Moderate Snow',
  75: 'Heavy Snow',
  77: 'Snow Grains',
  80: 'Light Showers',
  81: 'Moderate Showers',
  82: 'Violent Showers',
  85: 'Snow Showers',
  86: 'Heavy Snow Showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm w/ Hail',
  99: 'Severe Thunderstorm',
};

export function getWmoConditionLabel(code, isDay = 1) {
  if (code === 0 || code === 1) {
    return isDay ? (code === 0 ? 'Clear Sky' : 'Mainly Clear') : 'Clear Night';
  }
  return WMO_LABELS[code] || 'Changing Skies';
}

/**
 * Determines the TANSEN weather category from WMO code, temperature (°C), and isDay flag.
 */
export function mapWeatherToCategory({ weatherCode, temperature, isDay = 1 }) {
  const code = Number(weatherCode);
  const temp = Number(temperature);

  if ([95, 96, 99].includes(code)) {
    return 'thunderstorm';
  }

  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return 'rainy';
  }

  if ([56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code)) {
    return 'cold';
  }

  if (Number.isFinite(temp) && temp <= 12) {
    return 'cold';
  }

  if ([2, 3, 45, 48].includes(code)) {
    return 'cloudy';
  }

  if (Number(isDay) === 0 && (code === 0 || code === 1)) {
    return 'clear_night';
  }

  return 'sunny';
}

export function getWeatherCategoryMeta(categoryId) {
  return WEATHER_CATEGORIES[categoryId] || WEATHER_CATEGORIES.cloudy;
}
