import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

const withWeather = (extra = {}) => ({ layout: [{ cols: '1-1', items: [['games'], ['weather']] }], widgetPrefs: { 'weather.unit': 'f' }, ...extra });
const COLUMBUS = { name: 'Columbus', region: 'Ohio, United States', lat: 39.96, lon: -83 };

test.describe('weather: not there until someone adds it', () => {
  test('a fresh dashboard has no weather, no Open-Meteo credit and no request to Open-Meteo', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await expect(ui(page).games).toBeVisible();
    await expect(ui(page).widget('weather')).toHaveCount(0);
    await expect(page.locator('#foot-weather')).toBeHidden();
    expect(seen).toEqual([]);
  });

  test('Add widget offers it; adding it asks for a city and still makes no request', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: /Add widget/ }).click();
    const menu = page.getByRole('dialog', { name: 'Add a widget' });
    await expect(menu).toContainText('Weather');
    await menu.getByRole('button', { name: 'Add Weather to the bottom' }).click();
    const w = ui(page).widget('weather');
    await expect(w).toContainText('Type your city');
    await expect(w.getByLabel('City name')).toBeVisible();
    await expect(page.locator('#foot-weather')).toBeVisible();
    expect(seen).toEqual([]);
  });
});

test.describe('weather: choosing a city', () => {
  test.use({ savedSettings: withWeather() });

  test('search, pick, see the weather, and the choice is saved in this browser only', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('weather');
    await w.getByLabel('City name').fill('Columbus');
    await w.getByLabel('City name').press('Enter');
    const results = w.getByRole('list', { name: 'Matching places' });
    await expect(results.getByRole('button')).toHaveCount(2);
    await results.getByRole('button', { name: /Columbus.*Ohio/ }).click();
    await expect(w).toContainText('Columbus, Ohio, United States');
    await expect(w).toContainText('35°');
    await expect(w).toContainText('Snow · Feels like 26° · Wind 10 mph');
    await expect(w.getByRole('list', { name: 'Five day forecast' }).getByRole('listitem')).toHaveCount(5);
    await expect(w.getByRole('link', { name: 'Weather data by Open-Meteo.com' })).toHaveAttribute('href', 'https://open-meteo.com/');
    await expect(w.getByRole('link', { name: 'CC BY 4.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/4.0/');
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).weather);
    expect(saved).toEqual(COLUMBUS);
    await expectAccessible(page, 'the weather widget with a forecast', '[data-w="weather"]');
  });

  test('a search with no matches, and a search that fails, say so', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('weather');
    await w.getByLabel('City name').fill('Zzzzzz');
    await w.getByRole('button', { name: 'Search' }).click();
    await expect(w).toContainText('No places found');
    await expectAccessible(page, 'weather with no matches', '[data-w="weather"]');
    await page.route(/geocoding-api\.open-meteo\.com/, (r) => r.fulfill({ status: 500, body: 'no' }));
    await w.getByLabel('City name').fill('Columbus');
    await w.getByRole('button', { name: 'Search' }).click();
    await expect(w).toContainText("Couldn't search for places right now");
  });

  test('a one letter search asks for more and sends nothing', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    const w = ui(page).widget('weather');
    await w.getByLabel('City name').fill('C');
    await w.getByRole('button', { name: 'Search' }).click();
    await expect(w).toContainText('at least two letters');
    expect(seen).toEqual([]);
  });
});

test.describe('weather: with a saved city', () => {
  test.use({ savedSettings: withWeather({ weather: COLUMBUS }) });

  test('the unit toggle switches between Fahrenheit and Celsius and remembers the choice', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('weather');
    await expect(w).toContainText('35°');
    await expect(w.getByRole('button', { name: 'Fahrenheit' })).toHaveAttribute('aria-pressed', 'true');
    await w.getByRole('button', { name: 'Celsius' }).click();
    await expect(w).toContainText('Snow · Feels like -3° · Wind 16 km/h');
    await expect(w.getByRole('button', { name: 'Celsius' })).toBeFocused();
    await page.reload();
    await expect(ui(page).widget('weather').getByRole('button', { name: 'Celsius' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('with no choice made, the unit follows the browser language', async ({ browser }) => {
    for (const [locale, want] of [['en-US', '35°'], ['en-GB', '2°']]) {
      const ctx = await browser.newContext({ locale });
      const p = await ctx.newPage();
      await p.route(/^https:\/\/(api|geocoding-api)\.open-meteo\.com\//, async (r) => { const { openMeteoRespond } = await import('../fixtures/openmeteo.mjs'); const { status, body } = openMeteoRespond(r.request().url()); await r.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } }); });
      await p.route(/espn/, (r) => r.fulfill({ status: 200, json: {}, headers: { 'access-control-allow-origin': '*' } }));
      await p.addInitScript((s) => localStorage.setItem('hp:settings:v1', JSON.stringify(s)), { greetingWidget: true, layout: [{ cols: '1', items: [['weather']] }], weather: COLUMBUS });
      await p.goto('/');
      await expect(p.locator('[data-w="weather"] .wx-temp')).toHaveText(want);
      await ctx.close();
    }
  });

  test('Change opens the search again, Cancel goes back, Remove location forgets the city', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('weather');
    await w.getByRole('button', { name: 'Change' }).click();
    await expect(w.getByLabel('City name')).toBeFocused();
    await w.getByRole('button', { name: 'Cancel' }).click();
    await expect(w).toContainText('35°');
    await w.getByRole('button', { name: 'Change' }).click();
    await w.getByRole('button', { name: 'Remove location' }).click();
    await expect(w).toContainText('Type your city');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).weather)).toBeNull();
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('weather:')))).toEqual([]); // the forecast saved for that city goes too
  });

  test('a forecast that cannot load shows the usual retry message', async ({ page }) => {
    await page.route(/api\.open-meteo\.com/, (r) => r.fulfill({ status: 503, body: 'down' }));
    await page.goto('/');
    await expect(ui(page).widget('weather')).toContainText("Couldn't load this right now");
  });

  test('is accessible on every theme', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('weather')).toContainText('35°');
    for (const theme of ['midnight', 'daylight']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
      await expectAccessible(page, `weather on ${theme}`, '[data-w="weather"]');
    }
  });
});

test.describe('weather: background refresh', () => {
  test.use({ savedSettings: withWeather() });
  test('coming back to the tab does not wipe a half-typed city', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('weather');
    await w.getByLabel('City name').fill('Colum');
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await expect(w.getByLabel('City name')).toHaveValue('Colum');
  });
});

test.describe('weather at the venue (game pages): off by default', () => {
  test.use({ savedSettings: { leagues: ['nhl', 'eredivisie'], gamesFilter: 'all' } });
  test('opening an upcoming outdoor game asks Open-Meteo nothing', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.goto('/#/game/eredivisie/9302');
    await expect(page.locator('#dt-h')).toContainText('Ajax');
    await expect(page.locator('[data-vwx]')).toHaveCount(0);
    expect(seen).toEqual([]);
  });
});

test.describe('weather at the venue (game pages): switched on', () => {
  test.use({ savedSettings: { leagues: ['nhl', 'eredivisie'], gamesFilter: 'all', venueWeather: true, widgetPrefs: { 'weather.unit': 'f' } } });
  test('an upcoming outdoor game shows the forecast, and only the venue city is sent', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.goto('/#/game/eredivisie/9302');
    await expect(page.locator('[data-vwx]')).toContainText('Rain, 36°F, 65% rain at game time');
    await expect(page.locator('[data-vwx] a')).toHaveAttribute('href', 'https://open-meteo.com/');
    expect(seen.some((u) => /geocoding-api\.open-meteo\.com.*name=Testville/.test(u))).toBe(true);
    expect(seen.some((u) => /api\.open-meteo\.com\/v1\/forecast\?latitude=41\.5&longitude=-81\.7/.test(u))).toBe(true);
    await ui(page).openSettings();
    await page.getByLabel('Weather at the venue').uncheck();
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('hp:c3:weather:venue:') || k.startsWith('hp:c3:weather:at:')))).toEqual([]);
  });
  test('an indoor sport (hockey) never asks', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.goto('/#/game/nhl/9008');
    await expect(page.locator('#dt-h')).toContainText('Edmonton');
    await expect(page.locator('[data-vwx]')).toHaveCount(0);
    expect(seen).toEqual([]);
  });
  test('a game ESPN marks as indoors never asks, even in an outdoor sport', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (/open-meteo/.test(r.url())) seen.push(r.url()); });
    await page.route(/summary\?event=9302/, (route) => {
      const { body } = espnRespond(route.request().url());
      body.gameInfo.venue.indoor = true;
      return route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/eredivisie/9302');
    await expect(page.locator('#dt-h')).toContainText('Ajax');
    await expect(page.locator('#detail')).toContainText('Attendance');
    await expect(page.locator('[data-vwx]')).toHaveCount(0);
    expect(seen).toEqual([]);
  });
  test('a venue lookup that failed is not asked again on every repaint', async ({ page }) => {
    let geo = 0;
    await page.route(/geocoding-api\.open-meteo\.com/, (r) => { geo++; return r.fulfill({ status: 500, body: 'no' }); });
    await page.goto('/#/game/eredivisie/9302');
    await expect.poll(() => geo).toBe(1);
    await expect(page.locator('[data-vwx]')).toHaveText('');
    await page.goto('/#/game/nhl/9008'); // leave the page and come back: the page is drawn again
    await expect(page.locator('#dt-h')).toContainText('Edmonton');
    await page.goto('/#/game/eredivisie/9302');
    await expect(page.locator('#dt-h')).toContainText('Ajax');
    await expect(page.locator('[data-vwx]')).toHaveCount(1);
    await page.evaluate(() => new Promise((r) => setTimeout(r, 0)));
    expect(geo).toBe(1);
  });
});
