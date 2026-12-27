import test from 'node:test';
import assert from 'node:assert/strict';

import { mapWeatherToCategory, getWmoConditionLabel } from '../src/utils/weatherMapper.js';
import { mapHourToTimeBucket } from '../src/utils/timeMapper.js';
import {
  extractYouTubeId,
  parseSpotifyContent,
  isTrustedProviderUrl,
  buildYouTubeEmbedUrl,
  buildSpotifyEmbedUrl,
  buildSoundCloudEmbedUrl,
  getEmbedAvailability,
} from '../src/utils/embedUrlBuilder.js';
import { scoreTrack, getRecommendations, getDailyWeatherMix } from '../src/utils/recommendationEngine.js';
import { validateImportPayload } from '../src/utils/validation.js';
import { MUSIC_CATALOG, VERIFIED_MUSIC_CATALOG } from '../src/data/musicCatalog.js';

test('weatherMapper maps WMO codes & cold temperature correctly', () => {
  assert.equal(mapWeatherToCategory({ weatherCode: 63, temperature: 20, isDay: 1 }), 'rainy');
  assert.equal(mapWeatherToCategory({ weatherCode: 95, temperature: 24, isDay: 0 }), 'thunderstorm');
  assert.equal(mapWeatherToCategory({ weatherCode: 0, temperature: 30, isDay: 1 }), 'sunny');
  assert.equal(mapWeatherToCategory({ weatherCode: 0, temperature: 19, isDay: 0 }), 'clear_night');
  assert.equal(mapWeatherToCategory({ weatherCode: 3, temperature: 21, isDay: 1 }), 'cloudy');
  assert.equal(mapWeatherToCategory({ weatherCode: 0, temperature: 6, isDay: 1 }), 'cold');
  assert.equal(getWmoConditionLabel(0, 0), 'Clear Night');
});

test('timeMapper maps 24-hour clock accurately', () => {
  assert.equal(mapHourToTimeBucket(6), 'morning');
  assert.equal(mapHourToTimeBucket(13), 'afternoon');
  assert.equal(mapHourToTimeBucket(18), 'evening');
  assert.equal(mapHourToTimeBucket(23), 'night');
  assert.equal(mapHourToTimeBucket(2), 'night');
});

test('embedUrlBuilder validates domains and extracts IDs safely', () => {
  assert.equal(extractYouTubeId('jfKfPfyJRdk'), 'jfKfPfyJRdk');
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=jfKfPfyJRdk'), 'jfKfPfyJRdk');
  assert.equal(extractYouTubeId('https://youtu.be/jfKfPfyJRdk'), 'jfKfPfyJRdk');
  assert.equal(extractYouTubeId('https://evil.example.com/watch?v=jfKfPfyJRdk'), null);

  assert.deepEqual(parseSpotifyContent('playlist/37i9dQZF1DWWQRwui0ExPn'), {
    type: 'playlist',
    id: '37i9dQZF1DWWQRwui0ExPn',
  });
  assert.equal(
    buildSpotifyEmbedUrl('https://open.spotify.com/playlist/37i9dQZF1DWWQRwui0ExPn'),
    'https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator&theme=0'
  );
  assert.equal(buildSpotifyEmbedUrl('https://evil.example.com/playlist/37i9dQZF1DWWQRwui0ExPn'), null);

  assert.equal(isTrustedProviderUrl('https://soundcloud.com/forss/flickermood', 'soundcloud'), true);
  assert.equal(isTrustedProviderUrl('http://soundcloud.com/forss/flickermood', 'soundcloud'), false);
  assert.equal(isTrustedProviderUrl('https://javascript:alert(1)', 'soundcloud'), false);
  assert.ok(buildYouTubeEmbedUrl('jfKfPfyJRdk').startsWith('https://www.youtube.com/embed/jfKfPfyJRdk'));
  assert.ok(buildSoundCloudEmbedUrl('https://soundcloud.com/forss/flickermood').startsWith('https://w.soundcloud.com/player/?'));
});

test('musicCatalog integrity: verified entries valid, unverified slots flagged', () => {
  assert.equal(MUSIC_CATALOG.length, 60);
  assert.ok(VERIFIED_MUSIC_CATALOG.length >= 30);

  const ids = new Set();
  for (const track of MUSIC_CATALOG) {
    assert.ok(!ids.has(track.id), `Duplicate ID: ${track.id}`);
    ids.add(track.id);
    if (track.availabilityStatus === 'verified') {
      const avail = getEmbedAvailability(track);
      assert.equal(avail.canEmbed, true, `Verified entry failed embed check: ${track.id}`);
    } else {
      assert.equal(track.availabilityStatus, 'needs_config');
      assert.equal(getEmbedAvailability(track).canEmbed, false);
    }
  }
});

test('recommendationEngine computes 40/40/20 weighted scores and deduplicates', () => {
  const perfect = {
    id: 'test-1',
    title: 'Perfect Rain Relax Night',
    artist: 'Test',
    platform: 'youtube',
    contentId: 'jfKfPfyJRdk',
    genre: 'Lo-fi Ambient',
    moodTags: ['relax', 'focus'],
    weatherTags: ['rainy'],
    timeTags: ['night'],
    availabilityStatus: 'verified',
  };

  const res = scoreTrack(perfect, { weatherCategory: 'rainy', mood: 'relax', timeBucket: 'night' });
  assert.equal(res.score, 100);
  assert.equal(res.breakdown.weather, 40);
  assert.equal(res.breakdown.mood, 40);
  assert.equal(res.breakdown.time, 20);
  assert.ok(res.reason.includes('rainy'));
  assert.ok(res.reason.includes('Relax'));

  const recs = getRecommendations(MUSIC_CATALOG, { weatherCategory: 'rainy', mood: 'relax', timeBucket: 'night', limit: 10 });
  assert.equal(recs.length, 10);
  assert.ok(recs[0].score >= recs[recs.length - 1].score);
  const uniqueIds = new Set(recs.map((r) => r.track.id));
  assert.equal(uniqueIds.size, recs.length);

  const mixA = getDailyWeatherMix(MUSIC_CATALOG, { weatherCategory: 'rainy', mood: 'relax', timeBucket: 'night', refreshNonce: 0, size: 6 });
  const mixB = getDailyWeatherMix(MUSIC_CATALOG, { weatherCategory: 'rainy', mood: 'relax', timeBucket: 'night', refreshNonce: 0, size: 6 });
  assert.deepEqual(
    mixA.map((x) => x.track.id),
    mixB.map((x) => x.track.id)
  );
});

test('validateImportPayload rejects invalid shapes and sanitizes valid backups', () => {
  assert.equal(validateImportPayload(null).valid, false);
  assert.equal(validateImportPayload([]).valid, false);
  assert.equal(validateImportPayload({ favourites: 'not-an-array' }).valid, false);

  const ok = validateImportPayload({
    favourites: ['yt-lofi-girl-study', 'yt-lofi-girl-study'],
    playlists: [{ id: 'p1', name: '  Monsoon Mix  ', trackIds: ['yt-lofi-girl-study'] }],
    preferences: { preferredMood: 'focus', uiTheme: 'dusk', motionPreference: 'reduced' },
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.data.favourites.length, 1);
  assert.equal(ok.data.playlists[0].name, 'Monsoon Mix');
  assert.equal(ok.data.preferences.preferredMood, 'focus');
});
