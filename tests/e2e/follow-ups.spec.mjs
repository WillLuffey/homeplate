import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { NOW } from '../fixtures/espn.mjs';

const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));

test.describe('first visit picks', () => {
  test.use({ savedSettings: false });
  for (const [how, close] of [['Escape', (page) => page.keyboard.press('Escape')], ['✕', (page) => page.locator('#welcome-close').click()]]) {
    test(`${how} keeps the teams already picked`, async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Pick teams' }).click();
      const w = page.locator('#welcome');
      await w.locator('.team-opt[data-lg="nfl"][data-id="6"]').click();
      await close(page);
      await expect(w).not.toHaveClass(/\bon\b/);
      expect((await saved(page)).favorites.nfl.teams).toEqual(['6']);
    });
  }
});

test.describe('two sports in Games', () => {
test.use({ savedSettings: { favorites: { nhl: { teams: ['29'], players: [] }, ncaam: { teams: ['2426'], players: [] } } } });
test('a league folds away in Games, and stays folded after a reload', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  const head = u.games.locator('[data-act="league-fold"][data-v="nhl"]');
  await expect(head).toHaveAttribute('aria-expanded', 'true');
  await head.click();
  await expect(head).toHaveAttribute('aria-expanded', 'false');
  await expect(u.games.locator('.game-main[data-id^="nhl:"]')).toHaveCount(0);
  await expectAccessible(page, 'games with a league folded');
  await page.reload();
  await expect(head).toHaveAttribute('aria-expanded', 'false');
});
});

test.describe('a wide Games card', () => {
  test.use({ viewport: { width: 1400, height: 900 } });
  test('shows games two to a row, and an opened one takes the whole row', async ({ page }) => {
    await page.goto('/');
    const rows = ui(page).games.locator('.g-grid').first().locator('.game');
    await expect(rows.nth(1)).toBeVisible();
    const [a, b] = [await rows.nth(0).boundingBox(), await rows.nth(1).boundingBox()];
    expect(b.x).toBeGreaterThan(a.x);
    await rows.nth(0).locator('.game-main').click();
    const open = await ui(page).games.locator('.game.open').boundingBox();
    expect(open.width).toBeGreaterThan(a.width * 1.8);
  });
});

test('Auto follows the light or dark setting of the device as it changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const u = ui(page);
  await u.openThemes();
  await u.themes.getByRole('button', { name: 'Auto', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'midnight');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'daylight');
  expect((await saved(page)).mode).toBe('auto');
});

test('the league tabs can be reordered, and in-season sports put first', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  const tabs = () => page.locator('#tabs [data-act="view"]').evaluateAll((els) => els.map((e) => e.dataset.v));
  const before = await tabs();
  await u.openSettings();
  await u.drawer.getByText('Change the league tab order').click();
  await u.drawer.locator('[data-act="tab-move"][data-v="nhl"][data-by="-1"]').click();
  expect((await tabs()).indexOf('nhl')).toBe(before.indexOf('nhl') - 1);
  await expect(u.drawer.locator('#tab-order')).toHaveAttribute('open', '');
  await u.drawer.getByRole('checkbox', { name: 'In-season sports first' }).check({ force: true });
  const now = await tabs();
  expect(now.indexOf('mlb')).toBeGreaterThan(now.indexOf('ncaam')); // no baseball in January
  await expectAccessible(page, 'settings with the tab order open');
});

test('an upcoming game can be saved to a calendar by itself', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  await u.games.locator('.game-main', { hasText: 'Oilers' }).first().click();
  await u.games.locator('.game.open').getByRole('button', { name: 'Full game view ›' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Add to calendar (.ics)' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^homeplate-[A-Z]+-at-[A-Z]+\.ics$/);
  const chunks = []; for await (const c of await download.createReadStream()) chunks.push(c);
  expect(Buffer.concat(chunks).toString().match(/BEGIN:VEVENT/g)).toHaveLength(1);
});

test.describe('since your last visit', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript((t) => { if (!localStorage.getItem('hp:visit')) localStorage.setItem('hp:visit', JSON.stringify({ seen: t, since: 0 })); }, NOW.getTime() - 6 * 864e5);
  });
  test('puts each team\u2019s mark beside its own number, away first', async ({ page }) => {
    await page.goto('/');
    const row = page.getByRole('region', { name: 'Since your last visit' }).locator('.hl-row', { hasText: 'Blue Jackets at Rangers' });
    await expect(row.locator('.final > :first-child')).toHaveAttribute('src', /\/cbj\.png/);
    await expect(row.locator('.final > b')).toHaveText('4 – 1');
    await expect(row.locator('.final > :last-child')).toHaveAttribute('src', /\/nyr\.png/);
  });
  test('lists your teams\u2019 finals, survives a reload and can be dismissed', async ({ page }) => {
    await page.goto('/');
    const card = page.getByRole('region', { name: 'Since your last visit' });
    await expect(card.locator('.hl-row').first()).toBeVisible();
    await expectAccessible(page, 'My Sports with the catch-up card');
    await page.reload();
    await expect(card).toBeVisible();
    await card.getByRole('button', { name: 'Dismiss' }).click();
    await expect(card).toHaveCount(0);
    await page.reload();
    await expect(ui(page).widget('myteams').locator('.hero').first()).toBeVisible();
    await expect(card).toHaveCount(0);
  });
});

test('one team can be spoiler-free while the rest show scores', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  const hero = u.widget('myteams').locator('.hero', { hasText: 'Columbus Blue Jackets' });
  await expect(hero.locator('.hero-score')).not.toContainText('•');
  await u.openSettings();
  await u.drawer.getByRole('button', { name: 'Hide scores for Columbus Blue Jackets' }).click();
  await page.keyboard.press('Escape');
  await expect(hero.locator('.hidden-score')).toBeVisible();
  await expect(hero.locator('.form')).toHaveCount(0);
  const row = u.widget('standings').locator('tbody tr', { hasText: 'CBJ' });
  await expect(row.locator('td').nth(1)).toHaveText('–');
  await expect(u.widget('standings').getByRole('button', { name: 'Show standings' })).toBeVisible();
  const others = u.games.locator('.game', { hasNotText: 'Blue Jackets' }).locator('.hidden-score');
  await expect(others).toHaveCount(0);
  // Removing the team lifts its spoiler setting, since the switch goes with it.
  await u.openSettings();
  await u.drawer.getByRole('button', { name: 'Remove Columbus Blue Jackets' }).click();
  expect(await page.evaluate(() => window.HP.settings.get().spoilerTeams)).toEqual([]);
});
