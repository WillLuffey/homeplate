import { test, expect, syncToStream, ui, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

// Following the Blue Jackets and Rangers: the fake feed has Penguins at Blue Jackets live (1-2) and Rangers at Oilers about to start.
const FOLLOW = { leagues: ['nhl'], favorites: { nhl: { teams: ['29', '13'], players: [] } }, mainTeam: 'nhl:29' };
const API = /^https:\/\/site(\.web)?\.api\.espn\.com\/.*scoreboard/;
const CORS = { 'access-control-allow-origin': '*' };

/** From now on the NHL scoreboard says what `change(event)` makes of each game. */
async function feedChanges(page, change) {
  await page.route(API, (route) => {
    const { status, body } = espnRespond(route.request().url());
    (body.events || []).forEach(change);
    return route.fulfill({ status, json: body, headers: CORS });
  });
}
const comp = (ev) => ev.competitions[0];
const side = (ev, ha) => comp(ev).competitors.find((c) => c.homeAway === ha);

test.describe('alerts are off until you switch them on', () => {
  test.use({ savedSettings: FOLLOW });

  test('nothing is shown, and the switches are in Customize', async ({ page }) => {
    await feedChanges(page, (ev) => { if (ev.id === '9005') { side(ev, 'away').score = '3'; } });
    await page.goto('/');
    await page.clock.runFor(31000);
    await expect(ui(page).toast).toHaveCount(0);
    await ui(page).openSettings();
    const d = ui(page).drawer;
    for (const name of ['Alert when a game starts', 'Alert when a game ends', 'Alert when the lead changes', 'Browser notifications when the tab is in the background']) {
      await expect(d.getByRole('checkbox', { name })).not.toBeChecked();
    }
    await d.getByRole('checkbox', { name: 'Alert when a game ends' }).check();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).alertFinal)).toBe(true);
    await expectAccessible(page, 'the game alerts settings', '#d-alerts');
  });
});

test.describe('alerts on the page', () => {
  test.use({ savedSettings: { ...FOLLOW, alertStart: true, alertFinal: true, alertLead: true } });

  test('a lead change shows a message that opens the game', async ({ page }) => {
    await page.goto('/');
    await page.clock.runFor(1000);
    await feedChanges(page, (ev) => { if (ev.id === '9005') side(ev, 'away').score = '3'; }); // Penguins 3, Blue Jackets 2
    await page.clock.runFor(31000);
    await expect(ui(page).toast).toContainText('Lead change: Penguins take the lead, Penguins 3, Blue Jackets 2');
    await ui(page).toast.getByRole('button', { name: 'Open' }).click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
    await expect(page.locator('#detail')).toBeVisible();
  });

  test.describe('with a game synced to a stream', () => {
    test.use({ savedSettings: { ...FOLLOW, alertLead: true } });
    test.beforeEach(({ page }) => syncToStream(page, 60000));

    test('the alert waits for it', async ({ page }) => {
      await page.goto('/');
      await page.clock.runFor(1000);
      await feedChanges(page, (ev) => { if (ev.id === '9005') side(ev, 'away').score = '3'; });
      await page.clock.runFor(31000);
      await page.clock.runFor(30000);
      await expect(ui(page).toast).toHaveCount(0);
      // The clock moves in small steps: how soon a poll's answer lands decides which second the minute is up.
      await expect(async () => {
        await page.clock.runFor(5000);
        await expect(ui(page).toast).toContainText('Lead change: Penguins take the lead', { timeout: 200 });
      }).toPass({ intervals: [100] });
    });
  });

  test('a game starting and a game ending', async ({ page }) => {
    await page.goto('/');
    await page.clock.runFor(1000);
    await feedChanges(page, (ev) => { if (ev.id === '9007') { comp(ev).status.type.state = 'in'; side(ev, 'away').score = '0'; side(ev, 'home').score = '0'; } });
    await page.clock.runFor(31000);
    await expect(ui(page).toast).toContainText('Game starting: Rangers at Oilers');
    await feedChanges(page, (ev) => { if (ev.id === '9005') { comp(ev).status.type.state = 'post'; comp(ev).status.type.shortDetail = 'Final'; } });
    await page.clock.runFor(31000);
    await expect(ui(page).toast).toContainText('Final: Penguins 1, Blue Jackets 2');
  });
});

test.describe('alerts in spoiler-free mode and with only some switched on', () => {
  test.use({ savedSettings: { ...FOLLOW, alertFinal: true, alertLead: true, hideScores: true } });
  test('never give away a score or a lead change', async ({ page }) => {
    await page.goto('/');
    await page.clock.runFor(1000);
    await feedChanges(page, (ev) => { if (ev.id === '9005') side(ev, 'away').score = '3'; });
    await page.clock.runFor(31000);
    await expect(ui(page).toast).toHaveCount(0);
    await feedChanges(page, (ev) => { if (ev.id === '9005') { comp(ev).status.type.state = 'post'; side(ev, 'away').score = '3'; } });
    await page.clock.runFor(31000);
    await expect(ui(page).toast).toContainText('Game over: Penguins at Blue Jackets');
  });
});

test.describe('browser notifications and the tab title', () => {
  test.use({ savedSettings: { ...FOLLOW, alertLead: true } });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const w = window; w.__asked = 0; w.__shown = []; w.__perm = 'default'; w.__hidden = false;
      w.Notification = function (title, o) { w.__shown.push([title, o.body]); this.close = () => {}; };
      Object.defineProperty(w.Notification, 'permission', { get: () => w.__perm });
      w.Notification.requestPermission = () => { w.__asked++; w.__perm = 'granted'; return Promise.resolve('granted'); };
      Object.defineProperty(document, 'hidden', { get: () => w.__hidden });
    });
  });

  test('the permission prompt appears only when the switch is turned on', async ({ page }) => {
    await page.goto('/');
    await page.clock.runFor(31000);
    expect(await page.evaluate(() => window.__asked)).toBe(0);
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('checkbox', { name: /Browser notifications/ }).check();
    await expect.poll(() => page.evaluate(() => window.__asked)).toBe(1);
    await expect(ui(page).drawer.getByRole('checkbox', { name: /Browser notifications/ })).toBeChecked();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).alertBrowser)).toBe(true);
  });

  test('in the background, an alert goes to the tab title and a notification', async ({ page }) => {
    await page.goto('/');
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('checkbox', { name: /Browser notifications/ }).check();
    await expect.poll(() => page.evaluate(() => window.__perm)).toBe('granted');
    await page.clock.runFor(1000);
    await feedChanges(page, (ev) => { if (ev.id === '9005') side(ev, 'away').score = '3'; });
    await page.evaluate(() => { window.__hidden = true; });
    await page.clock.runFor(31000);
    await expect(page).toHaveTitle('🔔 Lead change: Penguins take the lead, Penguins 3, Blue Jackets 2');
    expect(await page.evaluate(() => window.__shown)).toEqual([['Lead change', 'Penguins take the lead, Penguins 3, Blue Jackets 2']]);
    await page.evaluate(() => { window.__hidden = false; document.dispatchEvent(new Event('visibilitychange')); });
    await expect(page).not.toHaveTitle(/🔔/);
  });

  test('in spoiler-free mode the background tab title still says an alert, without the score', async ({ page }) => {
    await page.addInitScript(() => { window.__hidden = true; });
    await page.goto('/');
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('checkbox', { name: 'Hide scores' }).check();
    await ui(page).drawer.getByRole('checkbox', { name: 'Alert when a game ends' }).check();
    await page.clock.runFor(1000);
    await feedChanges(page, (ev) => { if (ev.id === '9005') comp(ev).status.type.state = 'post'; });
    await page.clock.runFor(31000);
    await expect(page).toHaveTitle('🔔 Game over: Penguins at Blue Jackets');
  });
});
