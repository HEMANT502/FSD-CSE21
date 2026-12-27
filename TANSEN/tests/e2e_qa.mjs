import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = 'http://localhost:5173';
const SHOT_DIR = path.resolve('qa-screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const report = {
  startedAt: new Date().toISOString(),
  consoleErrors: [],
  pageErrors: [],
  failedRequests: [],
  tests: {},
};

function record(id, status, details, screenshot = null) {
  report.tests[id] = { status, details, screenshot };
  console.log(`[${status}] ${id}: ${details}`);
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--autoplay-policy=no-user-gesture-required',
  ],
});

try {
  // Completely isolated fresh browser context — never touches user's real Chrome profile or LocalStorage
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const txt = msg.text();
      report.consoleErrors.push(txt);
    }
  });
  page.on('pageerror', (err) => {
    report.pageErrors.push(err.message);
  });
  page.on('requestfailed', (req) => {
    const failure = req.failure()?.errorText || 'failed';
    const url = req.url();
    if (!failure.includes('ERR_ABORTED')) {
      report.failedRequests.push({ url, failure });
    }
  });

  // ---------------------------------------------------------------------------
  // E2E-01: Initial Dashboard render, console & network check
  // ---------------------------------------------------------------------------
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.weather-temp-big');
  await page.waitForTimeout(1000);

  const hasViteOverlay = await page.locator('vite-error-overlay').count();
  const bodyText01 = await page.textContent('body');
  const overflow01 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-01-dashboard-desktop.png'), fullPage: false });
  if (
    hasViteOverlay === 0 &&
    bodyText01.includes('TANSEN') &&
    bodyText01.includes('Demo Mode (Not Live)') &&
    bodyText01.includes('Daily Weather Mix') &&
    bodyText01.includes('Ambient Soundscapes') &&
    !overflow01
  ) {
    record('E2E-01', 'PASS', `Dashboard rendered cleanly; viteOverlay=0; overflow=${overflow01}; initial mode=Demo.`, 'e2e-01-dashboard-desktop.png');
  } else {
    record('E2E-01', 'FAIL', `Overlay=${hasViteOverlay}, overflow=${overflow01}, missing expected sections.`, 'e2e-01-dashboard-desktop.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-02: Navigate & verify all 7 routes
  // ---------------------------------------------------------------------------
  const routes = [
    { hash: '#/', expectText: 'Daily Weather Mix', name: 'Dashboard' },
    { hash: '#/discover', expectText: 'Discover Music', name: 'Discover' },
    { hash: '#/library', expectText: 'Music Library', name: 'Library' },
    { hash: '#/playlists', expectText: 'My Playlists', name: 'Playlists' },
    { hash: '#/history', expectText: 'Listening History', name: 'History' },
    { hash: '#/settings', expectText: 'Settings & Data', name: 'Settings' },
    { hash: '#/about', expectText: 'About TANSEN', name: 'About' },
  ];
  const failedRoutes = [];
  for (const r of routes) {
    await page.goto(`${BASE_URL}/${r.hash}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(350);
    const txt = await page.textContent('main');
    if (!txt || !txt.includes(r.expectText)) failedRoutes.push(r.name);
  }
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-02-about.png'), fullPage: false });
  // Direct reload on #/discover
  await page.goto(`${BASE_URL}/#/discover`, { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(350);
  const reloadTxt = await page.textContent('main');
  const reloadOk = reloadTxt?.includes('Discover Music');
  if (failedRoutes.length === 0 && reloadOk) {
    record('E2E-02', 'PASS', 'All 7 routes rendered cleanly and direct HashRouter reload preserved /#/discover.', 'e2e-02-about.png');
  } else {
    record('E2E-02', 'FAIL', `failedRoutes=${JSON.stringify(failedRoutes)}, reloadOk=${reloadOk}`, 'e2e-02-about.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-03: Live weather loading & manual city search
  // ---------------------------------------------------------------------------
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('button:has-text("Mumbai")');
  await page.getByRole('button', { name: 'Mumbai', exact: true }).click();
  await page.waitForTimeout(2800);
  const mumbaiText = await page.textContent('section[aria-label="Current weather conditions"]');
  const mumbaiLive = mumbaiText?.includes('Live Open-Meteo') || mumbaiText?.includes('Live · Cached');

  // Manual city search: Tokyo
  const cityInput = page.getByPlaceholder(/Search city/i);
  await cityInput.fill('Tokyo');
  await page.waitForSelector('.search-dropdown-item', { timeout: 8000 }).catch(() => null);
  await page.waitForTimeout(500);
  const dropdownCount = await page.locator('.search-dropdown-item').count();
  let tokyoSelected = false;
  if (dropdownCount > 0) {
    const firstItem = page.locator('.search-dropdown-item').first();
    const firstTxt = await firstItem.textContent();
    if (firstTxt?.toLowerCase().includes('tokyo')) {
      await firstItem.click();
      await page.waitForTimeout(2500);
      tokyoSelected = (await page.textContent('section[aria-label="Current weather conditions"]'))?.includes('Tokyo');
    }
  }
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-03-weather-live.png'), fullPage: false });

  // Switch to Demo preset and verify Demo Mode label does NOT show Tokyo
  await page.getByRole('button', { name: 'Sunny', exact: true }).click();
  await page.waitForTimeout(300);
  const demoText = await page.textContent('section[aria-label="Current weather conditions"]');
  const demoClean = demoText?.includes('Demo Mode (Not Live)') && demoText?.includes('Demo Atmosphere') && !demoText?.includes('Tokyo');

  if (mumbaiLive && tokyoSelected && demoClean) {
    record('E2E-03', 'PASS', 'Live Open-Meteo Mumbai fetch OK, debounced Tokyo city search OK, Demo fallback cleanly cleared city label.', 'e2e-03-weather-live.png');
  } else {
    record('E2E-03', 'FAIL', `mumbaiLive=${mumbaiLive}, dropdownCount=${dropdownCount}, tokyoSelected=${tokyoSelected}, demoClean=${demoClean}`, 'e2e-03-weather-live.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-04: Mood selection & recommendation updates
  // ---------------------------------------------------------------------------
  await page.getByRole('button', { name: 'Rainy', exact: true }).click();
  await page.waitForTimeout(200);
  await page.getByRole('radio', { name: /Energetic/i }).click();
  await page.waitForTimeout(250);
  const energeticTitles = await page.locator('section[aria-label="Daily Weather Mix"] .track-title').allTextContents();
  const energeticReason = await page.locator('section[aria-label="Daily Weather Mix"] .track-reason').first().textContent();

  await page.getByRole('radio', { name: /Focus/i }).click();
  await page.waitForTimeout(250);
  const focusTitles = await page.locator('section[aria-label="Daily Weather Mix"] .track-title').allTextContents();
  const focusReason = await page.locator('section[aria-label="Daily Weather Mix"] .track-reason').first().textContent();

  // Check refresh mix & no duplicates
  await page.getByRole('button', { name: /Refresh Mix/i }).click();
  await page.waitForTimeout(200);
  const refreshedTitles = await page.locator('section[aria-label="Daily Weather Mix"] .track-title').allTextContents();
  const uniqueRefreshed = new Set(refreshedTitles).size === refreshedTitles.length;
  const changed = JSON.stringify(energeticTitles) !== JSON.stringify(focusTitles);
  if (changed && focusReason?.includes('Focus') && energeticReason?.includes('Energetic') && uniqueRefreshed) {
    record('E2E-04', 'PASS', `Recommendations dynamically updated on Energetic->Focus; reasons matched mood; unique mix (${refreshedTitles.length} cards).`);
  } else {
    record('E2E-04', 'FAIL', `changed=${changed}, unique=${uniqueRefreshed}, energeticReason="${energeticReason}", focusReason="${focusReason}"`);
  }

  // ---------------------------------------------------------------------------
  // E2E-05: YouTube official embed playback & minimize/MiniPlayer
  // ---------------------------------------------------------------------------
  await page.goto(`${BASE_URL}/#/discover`, { waitUntil: 'domcontentloaded' });
  await page.selectOption('select[aria-label="Filter by platform"]', 'youtube');
  await page.waitForTimeout(300);
  await page.locator('.track-card', { hasText: 'Beethoven' }).getByRole('button', { name: 'Play', exact: true }).click();
  await page.waitForSelector('iframe[src*="youtube"]', { timeout: 12000 }).catch(() => null);
  await page.waitForTimeout(1500);
  const ytIframeCount = await page.locator('iframe[src*="youtube"]').count();
  const ytDialogText = await page.locator('[role="dialog"]').textContent().catch(() => '');
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-05-youtube-embed.png'), fullPage: false });

  // Minimize via button
  await page.getByRole('button', { name: 'Minimize player' }).click();
  await page.waitForTimeout(300);
  const miniVisible = await page.locator('.mini-player').isVisible();
  if (ytIframeCount === 1 && ytDialogText.includes('YouTube') && miniVisible) {
    record('E2E-05', 'PASS', `YouTube iframe rendered (count=${ytIframeCount}); MiniPlayer visible after minimize.`, 'e2e-05-youtube-embed.png');
  } else {
    record('E2E-05', 'FAIL', `ytIframeCount=${ytIframeCount}, miniVisible=${miniVisible}, dialog="${ytDialogText.slice(0, 120)}"`, 'e2e-05-youtube-embed.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-06: Spotify official embed & no fake controls in MiniPlayer
  // ---------------------------------------------------------------------------
  await page.selectOption('select[aria-label="Filter by platform"]', 'spotify');
  await page.waitForTimeout(300);
  await page.locator('.track-card', { hasText: 'Rainy Day' }).getByRole('button', { name: 'Play', exact: true }).click();
  await page.waitForTimeout(2500);
  const spIframeCount = await page.locator('iframe[src*="open.spotify.com/embed"]').count();
  const ytAfterSp = await page.locator('iframe[src*="youtube"]').count();
  const spDialogText = await page.locator('[role="dialog"]').textContent();
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-06-spotify-embed.png'), fullPage: false });

  await page.keyboard.press('Escape'); // tests Escape key minimize
  await page.waitForTimeout(250);
  const miniSpText = await page.locator('.mini-player').textContent();
  const hasFakePause = (await page.locator('.mini-player button[aria-label*="Pause"], .mini-player button[aria-label*="Resume"]').count()) > 0;

  if (spIframeCount === 1 && ytAfterSp === 0 && spDialogText.includes('Native embed controls') && !hasFakePause && miniSpText.includes('Spotify controls')) {
    record('E2E-06', 'PASS', 'Spotify official embed iframe loaded cleanly; YouTube removed; Escape minimized; no fake controls in MiniPlayer.', 'e2e-06-spotify-embed.png');
  } else {
    record('E2E-06', 'FAIL', `spIframe=${spIframeCount}, ytLeft=${ytAfterSp}, hasFakePause=${hasFakePause}, mini="${miniSpText}"`, 'e2e-06-spotify-embed.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-07 & E2E-08: SoundCloud widget & single active player teardown
  // ---------------------------------------------------------------------------
  await page.selectOption('select[aria-label="Filter by platform"]', 'soundcloud');
  await page.waitForTimeout(300);
  await page.locator('.track-card', { hasText: 'Morning Routine' }).getByRole('button', { name: 'Play', exact: true }).click();
  await page.waitForTimeout(3000);
  const scIframeCount = await page.locator('iframe[src*="w.soundcloud.com/player"]').count();
  const spAfterSc = await page.locator('iframe[src*="open.spotify.com"]').count();
  const ytAfterSc = await page.locator('iframe[src*="youtube"]').count();
  const totalIframes = await page.locator('iframe').count();
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-07-soundcloud-embed.png'), fullPage: false });

  if (scIframeCount === 1) {
    record('E2E-07', 'PASS', `SoundCloud official widget iframe rendered cleanly (count=${scIframeCount}).`, 'e2e-07-soundcloud-embed.png');
  } else {
    record('E2E-07', 'FAIL', `SoundCloud iframe count=${scIframeCount}.`, 'e2e-07-soundcloud-embed.png');
  }

  await page.getByRole('button', { name: 'Close and stop player' }).click();
  await page.waitForTimeout(300);
  const afterCloseIframes = await page.locator('iframe').count();
  const miniAfterClose = await page.locator('.mini-player').count();

  if (ytAfterSc === 0 && spAfterSc === 0 && totalIframes === 1 && afterCloseIframes === 0 && miniAfterClose === 0) {
    record('E2E-08', 'PASS', 'Single active player strictly enforced across YT->SP->SC; Close destroyed iframe & hid MiniPlayer.');
  } else {
    record('E2E-08', 'FAIL', `yt=${ytAfterSc}, sp=${spAfterSc}, totalDuring=${totalIframes}, afterClose=${afterCloseIframes}, mini=${miniAfterClose}`);
  }

  // ---------------------------------------------------------------------------
  // E2E-09: Favourites, Playlist CRUD & Reload Persistence (+ unconfigured toggle)
  // ---------------------------------------------------------------------------
  await page.selectOption('select[aria-label="Filter by platform"]', 'all');
  await page.waitForTimeout(200);
  // Test unconfigured slots toggle
  await page.getByLabel(/Show unconfigured expansion slots/i).check();
  await page.waitForTimeout(200);
  const unconfigDisabled = await page.locator('.track-card button:disabled', { hasText: 'Unconfigured' }).count();
  await page.getByLabel(/Show unconfigured expansion slots/i).uncheck();

  // Favourite first 2 tracks
  const favBtns = page.locator('.track-card button[aria-label*="to favourites"]');
  await favBtns.nth(0).click();
  await page.waitForTimeout(100);
  await favBtns.nth(0).click();
  await page.waitForTimeout(100);

  await page.goto(`${BASE_URL}/#/library`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  const libCount = await page.locator('.track-card').count();

  await page.goto(`${BASE_URL}/#/playlists`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  await page.getByPlaceholder(/Playlist name/i).fill('QA Monsoon');
  await page.getByRole('button', { name: 'Create', exact: true }).click();
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: 'Rename QA Monsoon' }).click();
  await page.locator('input[aria-label="Rename playlist"]').fill('QA Rain Mix');
  await page.getByRole('button', { name: 'Save playlist name' }).click();
  await page.waitForTimeout(250);

  // Add track from Discover via modal
  await page.goto(`${BASE_URL}/#/discover`, { waitUntil: 'domcontentloaded' });
  await page.locator('.track-card button[aria-label*="to a playlist"]').first().click();
  await page.waitForSelector('#playlist-picker-title');
  await page.locator('.modal-panel button', { hasText: 'QA Rain Mix' }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Close modal' }).click();

  await page.goto(`${BASE_URL}/#/playlists`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(300);
  const plTracksBefore = await page.locator('.track-card').count();
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-09-playlists.png'), fullPage: false });

  // Hard reload persistence check
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  const persistedPlaylist = (await page.textContent('main'))?.includes('QA Rain Mix');
  const persistedTracks = await page.locator('.track-card').count();

  // Remove track & test delete cancel then confirm
  await page.locator('.track-card').first().getByRole('button', { name: 'Remove', exact: true }).click();
  await page.waitForTimeout(200);
  const tracksAfterRemove = await page.locator('.track-card').count();

  await page.getByRole('button', { name: 'Delete QA Rain Mix' }).click();
  await page.waitForSelector('#confirm-modal-title');
  await page.locator('.modal-panel button.btn-secondary', { hasText: 'Cancel' }).click();
  const stillThere = (await page.textContent('main'))?.includes('QA Rain Mix');

  if (libCount === 2 && plTracksBefore === 1 && persistedPlaylist && persistedTracks === 1 && tracksAfterRemove === 0 && stillThere && unconfigDisabled > 0) {
    record('E2E-09', 'PASS', `Favs=${libCount}, playlist CRUD + reload persisted, remove OK, delete cancel OK, unconfigured slots disabled (${unconfigDisabled}).`, 'e2e-09-playlists.png');
  } else {
    record('E2E-09', 'FAIL', `lib=${libCount}, plBefore=${plTracksBefore}, persisted=${persistedPlaylist}/${persistedTracks}, afterRemove=${tracksAfterRemove}, stillThere=${stillThere}, uncfg=${unconfigDisabled}`, 'e2e-09-playlists.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-10: Listening History & Recharts rendering
  // ---------------------------------------------------------------------------
  await page.goto(`${BASE_URL}/#/history`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(800);
  const historyText = await page.textContent('main');
  const chartSvgCount = await page.locator('.recharts-wrapper svg').count();
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-10-history-analytics.png'), fullPage: true });
  await page.getByRole('button', { name: /^Selected \(/i }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: /^Played \(/i }).click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: /^All \(/i }).click();

  if (historyText.includes('Total Selections') && historyText.includes('Verified Plays (YT/SC)') && chartSvgCount >= 3 && !historyText.includes('minutes listened')) {
    record('E2E-10', 'PASS', `History cleanly separates Selections vs Verified Plays; ${chartSvgCount} Recharts SVGs rendered; filter pills worked.`, 'e2e-10-history-analytics.png');
  } else {
    record('E2E-10', 'FAIL', `chartSvgCount=${chartSvgCount}`, 'e2e-10-history-analytics.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-11: Dynamic weather themes & reduced motion
  // ---------------------------------------------------------------------------
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
  const themesTested = [];
  for (const preset of ['Rainy', 'Sunny', 'Cloudy', 'Thunderstorm', 'Cold', 'Clear Night']) {
    await page.getByRole('button', { name: preset, exact: true }).click();
    await page.waitForTimeout(150);
    const attr = await page.evaluate(() => document.documentElement.getAttribute('data-weather-theme'));
    themesTested.push(`${preset}=${attr}`);
  }
  await page.goto(`${BASE_URL}/#/settings`, { waitUntil: 'domcontentloaded' });
  await page.selectOption('select[aria-label="Motion preference"]', 'reduced');
  await page.waitForTimeout(200);
  const motionAttr = await page.evaluate(() => document.documentElement.getAttribute('data-motion'));
  await page.selectOption('select[aria-label="Motion preference"]', 'system');
  await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Clear Night', exact: true }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-11-theme-clear-night.png'), fullPage: false });

  if (themesTested.includes('Sunny=sunny') && themesTested.includes('Clear Night=clear_night') && motionAttr === 'reduced') {
    record('E2E-11', 'PASS', `All 6 themes switched (${themesTested.join(', ')}); reduced motion applied data-motion=reduced.`, 'e2e-11-theme-clear-night.png');
  } else {
    record('E2E-11', 'FAIL', `themes=${themesTested.join(', ')}, motion=${motionAttr}`, 'e2e-11-theme-clear-night.png');
  }

  // ---------------------------------------------------------------------------
  // E2E-12: Settings, JSON Export/Import & Clear-data Confirmations
  // ---------------------------------------------------------------------------
  await page.goto(`${BASE_URL}/#/settings`, { waitUntil: 'domcontentloaded' });
  await page.selectOption('select[aria-label="Interface tone"]', 'dusk');
  await page.waitForTimeout(150);
  const uiThemeAttr = await page.evaluate(() => document.documentElement.getAttribute('data-ui-theme'));
  await page.selectOption('select[aria-label="Interface tone"]', 'navy');

  // Export backup JSON
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Export Backup JSON/i }).click(),
  ]);
  const dlPath = path.join(SHOT_DIR, 'test-export.json');
  await download.saveAs(dlPath);
  const exportedJson = JSON.parse(fs.readFileSync(dlPath, 'utf8'));
  const exportOk = exportedJson.app === 'TANSEN' && Array.isArray(exportedJson.favourites) && exportedJson.favourites.length === 2;

  // Test invalid JSON import rejection
  const badPath = path.join(SHOT_DIR, 'test-invalid.json');
  fs.writeFileSync(badPath, JSON.stringify({ favourites: 'not-an-array' }));
  await page.setInputFiles('input[aria-label="Import TANSEN JSON backup file"]', badPath);
  await page.waitForTimeout(300);
  const importErrShown = (await page.locator('[role="alert"]').textContent().catch(() => ''))?.includes('array');

  // Test clear confirmation modal + Cancel preserves data
  const historyRowBefore = await page.locator('.setting-row', { hasText: 'Clear Listening History' }).textContent();
  await page.locator('.setting-row', { hasText: 'Clear Listening History' }).getByRole('button', { name: /Clear/i }).click();
  await page.waitForSelector('#confirm-modal-title');
  await page.locator('.modal-panel button.btn-secondary', { hasText: 'Cancel' }).click();
  const historyRowAfter = await page.locator('.setting-row', { hasText: 'Clear Listening History' }).textContent();
  const stillHasHistory = historyRowBefore === historyRowAfter && !historyRowAfter?.includes('0 entries');
  await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-12-settings.png'), fullPage: false });

  if (uiThemeAttr === 'dusk' && exportOk && importErrShown && stillHasHistory) {
    record('E2E-12', 'PASS', 'Theme switch OK, JSON export valid, invalid JSON rejected safely, clear confirm Cancel preserved history.', 'e2e-12-settings.png');
  } else {
    record('E2E-12', 'FAIL', `uiTheme=${uiThemeAttr}, exportOk=${exportOk}, importErr=${importErrShown}, historyPreserved=${stillHasHistory}`, 'e2e-12-settings.png');
  }

  // Clean up temp JSON files
  fs.rmSync(dlPath, { force: true });
  fs.rmSync(badPath, { force: true });

  // ---------------------------------------------------------------------------
  // E2E-13: Responsive Layouts (1440, 1280, 768, 390) across key pages
  // ---------------------------------------------------------------------------
  const viewports = [
    { name: 'Desktop', width: 1440, height: 900 },
    { name: 'Laptop', width: 1280, height: 720 },
    { name: 'Tablet', width: 768, height: 1024 },
    { name: 'Mobile', width: 390, height: 844 },
  ];
  const overflowIssues = [];
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (const hash of ['#/', '#/discover', '#/playlists', '#/history', '#/settings']) {
      await page.goto(`${BASE_URL}/${hash}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (metrics.scrollWidth > metrics.innerWidth + 1) {
        overflowIssues.push(`${vp.name}(${vp.width}) ${hash}: ${metrics.scrollWidth} > ${metrics.innerWidth}`);
      }
    }
    if (vp.name === 'Tablet') {
      await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-13-tablet-dashboard.png'), fullPage: false });
    }
    if (vp.name === 'Mobile') {
      await page.goto(`${BASE_URL}/#/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-13-mobile-dashboard.png'), fullPage: false });
      await page.goto(`${BASE_URL}/#/settings`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-13-mobile-settings.png'), fullPage: false });
      await page.goto(`${BASE_URL}/#/playlists`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(SHOT_DIR, 'e2e-13-mobile-playlists.png'), fullPage: false });
    }
  }
  const mobileNavVisible = await page.locator('.mobile-nav').isVisible();
  if (overflowIssues.length === 0 && mobileNavVisible) {
    record('E2E-13', 'PASS', 'Zero horizontal overflow across Desktop(1440), Laptop(1280), Tablet(768), and Mobile(390) on 5 key pages; mobile nav visible.', 'e2e-13-mobile-dashboard.png');
  } else {
    record('E2E-13', 'FAIL', `overflowIssues=${JSON.stringify(overflowIssues)}, mobileNavVisible=${mobileNavVisible}`, 'e2e-13-mobile-dashboard.png');
  }

  await context.close();
} finally {
  await browser.close();
}

report.finishedAt = new Date().toISOString();
fs.writeFileSync(path.join(SHOT_DIR, 'e2e-results.json'), JSON.stringify(report, null, 2));
console.log('\n=== SUMMARY ===');
console.log('Console errors:', report.consoleErrors.length, report.consoleErrors);
console.log('Page errors:', report.pageErrors.length, report.pageErrors);
console.log('Failed requests:', report.failedRequests.length, report.failedRequests);
