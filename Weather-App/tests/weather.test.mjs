import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, it } from 'node:test';

const appDir = path.resolve(import.meta.dirname, '..');
const html = fs.readFileSync(path.join(appDir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(appDir, 'style.css'), 'utf8');
const scriptSource = fs.readFileSync(path.join(appDir, 'script.js'), 'utf8');

function createMockElement(id = '') {
  const listeners = new Map();
  const classes = new Set();
  const attrs = new Map();
  return {
    id,
    value: '',
    textContent: '',
    innerHTML: '',
    src: '',
    alt: '',
    width: 0,
    height: 0,
    hidden: false,
    disabled: false,
    className: '',
    children: [],
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c);
          else classes.add(c);
        } else if (force) {
          classes.add(c);
        } else {
          classes.delete(c);
        }
      },
      contains: (c) => classes.has(c),
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k),
    addEventListener: (type, fn) => {
      const list = listeners.get(type) || [];
      list.push(fn);
      listeners.set(type, list);
    },
    appendChild: function appendChild(child) {
      this.children.push(child);
      return child;
    },
    append: function append(...items) {
      this.children.push(...items);
    },
    focus: () => {},
  };
}

function loadAppContext({ storageSeed = {}, fetchMock } = {}) {
  const storage = new Map(Object.entries(storageSeed));
  const elements = new Map();

  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, createMockElement(id));
    return elements.get(id);
  };

  const sandbox = {
    URLSearchParams,
    Intl,
    Date,
    Math,
    Number,
    String,
    Array,
    Set,
    Object,
    JSON,
    Boolean,
    Error,
    AbortController,
    setTimeout,
    clearTimeout,
    window: {
      matchMedia: () => ({ matches: false }),
      setTimeout,
      clearTimeout,
    },
    navigator: {},
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
    },
    document: {
      documentElement: createMockElement('html'),
      getElementById: (id) => getEl(id),
      createElement: (tag) => createMockElement(tag),
    },
    fetch:
      fetchMock ||
      (async () => ({
        ok: true,
        json: async () => ({
          timezone: 'Europe/London',
          current: {
            temperature_2m: 15.2,
            relative_humidity_2m: 72,
            apparent_temperature: 14.5,
            is_day: 1,
            precipitation: 0.4,
            weather_code: 2,
            wind_speed_10m: 18.4,
          },
          daily: {
            time: ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'],
            weather_code: [2, 61, 0, 3, 80],
            temperature_2m_max: [16, 12, 14, 11, 13],
            temperature_2m_min: [9, 7, 6, 5, 8],
            sunrise: ['2026-12-27T08:05'],
            sunset: ['2026-12-27T15:58'],
          },
        }),
      })),
  };

  // Avoid running live initApp() side effects twice; append exports for inspection
  const instrumented = `${scriptSource.replace(/\ninitApp\(\);\s*$/, '\n')}\n;globalThis.__weatherTest = {
    state, WEATHER_CODES, getWeatherInfo, celsiusToFahrenheit, formatTemperature,
    formatWindSpeed, formatTimeFromIso, formatForecastDay, createCityKey,
    formatCityLabel, normalizeCityQuery, sanitizeCityList, applyUnit, applyTheme,
    getInitialTheme, renderWeather, renderFavorites, renderRecentSearches
  };`;

  vm.createContext(sandbox);
  vm.runInContext(instrumented, sandbox, { filename: 'script.js' });
  return { ...sandbox.__weatherTest, elements, storage };
}

describe('Weather-App HTML, CSS & SVG asset integrity', () => {
  const iconsDir = path.join(appDir, 'assets', 'icons');
  const requiredIcons = [
    'clear-day.svg',
    'clear-night.svg',
    'cloudy.svg',
    'drizzle.svg',
    'fog.svg',
    'partly-cloudy-day.svg',
    'partly-cloudy-night.svg',
    'rain.svg',
    'showers.svg',
    'showers-night.svg',
    'snow.svg',
    'thunderstorm.svg',
  ];

  it('contains all 12 valid SVG weather icons', () => {
    for (const file of requiredIcons) {
      const fullPath = path.join(iconsDir, file);
      assert.ok(fs.existsSync(fullPath), `Missing icon: ${file}`);
      const content = fs.readFileSync(fullPath, 'utf8');
      assert.ok(content.includes('<svg'), `Invalid SVG markup: ${file}`);
      assert.ok(content.includes('</svg>'), `Unclosed SVG tag: ${file}`);
    }
  });

  it('references only existing SVG icon files in WEATHER_CODES', () => {
    const { WEATHER_CODES } = loadAppContext();
    for (const [code, info] of Object.entries(WEATHER_CODES)) {
      assert.ok(
        fs.existsSync(path.join(iconsDir, info.dayIcon)),
        `Missing dayIcon for code ${code}: ${info.dayIcon}`
      );
      assert.ok(
        fs.existsSync(path.join(iconsDir, info.nightIcon)),
        `Missing nightIcon for code ${code}: ${info.nightIcon}`
      );
    }
  });

  it('includes every DOM element ID queried by script.js', () => {
    const queriedIds = [...scriptSource.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]);
    assert.ok(queriedIds.length > 0);
    for (const id of new Set(queriedIds)) {
      assert.ok(html.includes(`id="${id}"`), `Missing id="${id}" in index.html`);
    }
  });

  it('keeps CSS braces balanced', () => {
    const open = (css.match(/\{/g) || []).length;
    const close = (css.match(/\}/g) || []).length;
    assert.equal(open, close, `Unbalanced CSS braces: {=${open}, }=${close}`);
  });
});

describe('Weather-App logic & edge-case guards', () => {
  it('maps day and night icons and handles unknown WMO codes', () => {
    const { getWeatherInfo } = loadAppContext();
    assert.equal(getWeatherInfo(0, 1).iconPath, 'assets/icons/clear-day.svg');
    assert.equal(getWeatherInfo(0, 0).iconPath, 'assets/icons/clear-night.svg');
    assert.equal(getWeatherInfo(80, 0).iconPath, 'assets/icons/showers-night.svg');
    assert.equal(getWeatherInfo(999, 1).label, 'Unknown weather');
    assert.equal(getWeatherInfo(999, 1).iconPath, 'assets/icons/cloudy.svg');
  });

  it('converts temperature and wind speed between Celsius and Fahrenheit', () => {
    const app = loadAppContext();
    assert.equal(app.celsiusToFahrenheit(0), 32);
    assert.equal(app.celsiusToFahrenheit(100), 212);

    app.state.unit = 'C';
    assert.equal(app.formatTemperature(20), '20°C');
    assert.equal(app.formatWindSpeed(10), '10.0 km/h');

    app.state.unit = 'F';
    assert.equal(app.formatTemperature(20), '68°F');
    assert.equal(app.formatWindSpeed(10), '6.2 mph');

    assert.equal(app.formatTemperature(Number.NaN), '—');
    assert.equal(app.formatTemperature(null), '—');
    assert.equal(app.formatWindSpeed(-5), '—');
  });

  it('validates ISO times and forecast dates safely', () => {
    const { formatTimeFromIso, formatForecastDay } = loadAppContext();
    assert.equal(formatTimeFromIso('2026-12-27T00:05'), '12:05 AM');
    assert.equal(formatTimeFromIso('2026-12-27T15:30'), '3:30 PM');
    assert.equal(formatTimeFromIso('2026-12-27T25:99'), '—');
    assert.equal(formatTimeFromIso(null), '—');

    assert.equal(formatForecastDay('2026-12-27', 0).day, 'Today');
    assert.equal(formatForecastDay('2026-12-28', 1).day, 'Tomorrow');
    assert.equal(formatForecastDay('bad-date', 2).day, 'Day 3');
  });

  it('normalizes queries and formats city labels with optional region', () => {
    const { normalizeCityQuery, formatCityLabel } = loadAppContext();
    assert.equal(normalizeCityQuery('  New   Delhi  '), 'New Delhi');
    assert.equal(normalizeCityQuery(null), '');

    assert.equal(
      formatCityLabel({ name: 'Springfield', region: 'Illinois', country: 'United States' }),
      'Springfield, Illinois, United States'
    );
    assert.equal(
      formatCityLabel({ name: 'Tokyo', region: 'Tokyo', country: 'Japan' }),
      'Tokyo, Japan'
    );
    assert.equal(
      formatCityLabel({ name: 'London', region: 'England', country: 'United Kingdom' }, false),
      'London, United Kingdom'
    );
  });

  it('sanitizes corrupted or duplicate localStorage city lists', () => {
    const { sanitizeCityList } = loadAppContext();
    const cleaned = sanitizeCityList(
      [
        null,
        { name: '', latitude: 10, longitude: 20 },
        { name: 'Mumbai', latitude: 'bad', longitude: 72.87 },
        { name: 'Mumbai', country: 'India', latitude: 19.076, longitude: 72.8777 },
        { name: 'Mumbai Duplicate', country: 'India', latitude: 19.076, longitude: 72.8777 },
        { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
      ],
      5
    );
    assert.equal(cleaned.length, 2);
    assert.equal(cleaned[0].name, 'Mumbai');
    assert.equal(cleaned[1].name, 'Tokyo');
    assert.equal(sanitizeCityList('not-an-array').length, 0);
  });

  it('renders current weather, details, and 5-day forecast safely with null guards', () => {
    const app = loadAppContext();
    app.state.currentCity = {
      id: '51.507_-0.128',
      name: 'London',
      region: 'England',
      country: 'United Kingdom',
      latitude: 51.5072,
      longitude: -0.1276,
    };
    app.state.lastUpdatedAt = new Date('2026-12-27T10:15:00Z');
    app.state.weatherData = {
      timezone: 'Europe/London',
      current: {
        temperature_2m: 10.4,
        relative_humidity_2m: null,
        apparent_temperature: 8.1,
        is_day: 1,
        precipitation: null,
        weather_code: 2,
        wind_speed_10m: 12.0,
      },
      daily: {
        time: ['2026-12-27', '2026-12-28'],
        weather_code: [2, 61],
        temperature_2m_max: [12, 9],
        temperature_2m_min: [6, 4],
        sunrise: ['2026-12-27T08:05'],
        sunset: ['2026-12-27T15:58'],
      },
    };

    app.renderWeather();
    assert.equal(app.elements.get('city-name').textContent, 'London, England, United Kingdom');
    assert.equal(app.elements.get('temperature').textContent, '10°C');
    assert.equal(app.elements.get('humidity').textContent, '—');
    assert.equal(app.elements.get('precipitation').textContent, '0.0 mm');
    assert.equal(app.elements.get('sunrise').textContent, '8:05 AM');
    assert.equal(app.elements.get('sunset').textContent, '3:58 PM');
    assert.equal(app.elements.get('forecast-list').children.length, 2);
    assert.equal(app.elements.get('weather-container').hidden, false);
  });
});
