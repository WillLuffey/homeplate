import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const KNICKS = { leagues: ['nhl', 'nba'], favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['18'], players: [] } }, mainTeam: 'nhl:29' };
const withTonight = (extra = {}) => ({ layout: [{ cols: '1-1', items: [['games'], ['tonight']] }], ...KNICKS, ...extra });

test.describe('Watch tonight widget', () => {
  test.use({ savedSettings: withTonight() });

  test('lists your live games and close games first, with the reason for each', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('tonight');
    const rows = w.locator('.hl-row');
    await expect(rows.first()).toContainText('Celtics at Knicks');
    await expect(rows.first()).toContainText('Live · Your team · Close game');
    // A one-goal hockey game in the 2nd period is not called close yet.
    await expect(rows.nth(1)).toContainText('Penguins at Blue Jackets');
    await expect(rows.nth(1)).toContainText('Live · Your main team');
    await expect(rows.nth(1)).not.toContainText('Close game');
  });

  test('rows have no color stripe until it is switched on, and it stays after a reload', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('tonight');
    const stripe = () => w.locator('.hl-row').first().evaluate((el) => getComputedStyle(el, '::before').content);
    await expect(w.locator('.hl-row').first()).toBeVisible();
    expect(await stripe()).toBe('none');
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.locator('[data-act="widget-opts"][data-id="tonight"]').click();
    await w.getByRole('checkbox', { name: 'Color stripe on the left' }).check({ force: true });
    await expect.poll(stripe).toBe('""');
    await page.reload();
    await expect(w.locator('.hl-row').first()).toBeVisible();
    expect(await stripe()).toBe('""');
  });

  test('a row opens the game page', async ({ page }) => {
    await page.goto('/');
    await ui(page).widget('tonight').locator('.hl-row', { hasText: 'Penguins at Blue Jackets' }).getByRole('button', { name: 'Game details' }).click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
  });

  test('is accessible', async ({ page }) => {
    await page.goto('/');
    await expectAccessible(page, 'watch tonight', '[data-w="tonight"]');
  });
});

/* A new dashboard hides this card's title, which puts the full screen button over the first row. */
test.describe('Watch tonight rows with the title hidden', () => {
  test.use({ savedSettings: withTonight({ widgetPrefs: { 'tonight.header': 'hide', 'tonight.bg': 'clear' } }) });

  test('each row shows both logos, a Live pill the size of its word, and scores in one column', async ({ page }) => {
    await page.goto('/');
    const rows = ui(page).widget('tonight').locator('.hl-row');
    await expect(rows.first()).toBeVisible();
    expect(await rows.count()).toBeGreaterThan(1);
    for (const row of await rows.all()) await expect(row.locator('.hl-logos > *')).toHaveCount(2);
    const column = (await rows.first().locator('.hl-when').boundingBox()).width;
    expect((await rows.first().locator('.chip.live').boundingBox()).width).toBeLessThan(column - 10);
    const rights = await rows.locator('.r').evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().right)));
    expect(new Set(rights).size).toBe(1);
  });

  test('on a phone the league is in words under the teams, not a pill beside them', async ({ page }) => {
    await page.goto('/');
    const row = ui(page).widget('tonight').locator('.hl-row', { hasText: 'Celtics at Knicks' });
    await expect(row.locator('.lg-tag')).toBeVisible();
    await expect(row.locator('.hl-lg')).toBeHidden();
    await page.setViewportSize({ width: 390, height: 800 });
    await expect(row.locator('.lg-tag')).toBeHidden();
    await expect(row.locator('.t2')).toHaveText(/^NBA · Live/, { useInnerText: true });
  });
});

test.describe('Watch tonight in spoiler-free mode', () => {
  test.use({ savedSettings: withTonight({ hideScores: true }) });
  test('hides scores and never says a game is close', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('tonight');
    await expect(w).toContainText('Penguins at Blue Jackets');
    await expect(w).not.toContainText('Close game');
    await expect(w).not.toContainText('1 – 2');
    await expect(w).toContainText('• – •');
  });
});

/* One league and a game still to come. No reload here, so CI's coverage sees the options and both stripe states. */
test.describe('Watch tonight with one league', () => {
  test.use({ savedSettings: withTonight({ leagues: ['nhl'], favorites: { nhl: { teams: ['29', '6'], players: [] } } }) });

  test('lists a later game with no league name, and takes the stripe switch at once', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('tonight');
    const later = w.locator('.hl-row:not(.live)').first();
    await expect(later).toContainText('Rangers at Oilers');
    await expect(w.locator('.hl-lg')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.locator('[data-act="widget-opts"][data-id="tonight"]').click();
    await w.getByRole('checkbox', { name: 'Color stripe on the left' }).check({ force: true });
    await expect(w.locator('.hl-row.plain')).toHaveCount(0);
    await expect(w.locator('.hl-row').first()).toBeVisible();
  });
});

/* The card above everything else on a new dashboard must not leave a hole, nor move the page much when its answer comes. */
for (const [name, status, shows] of [['on a quiet night', 200, '.empty'], ['when the scores cannot be loaded', 503, '.err']]) {
  test.describe(name, () => {
    test.use({ savedSettings: withTonight() });

    test('the card is small, and about as tall as while loading', async ({ page }) => {
      let answer;
      const held = new Promise((resolve) => { answer = resolve; });
      await page.route(/\/scoreboard/, async (route) => {
        await held;
        await route.fulfill({ status, json: { events: [] }, headers: { 'access-control-allow-origin': '*' } });
      });
      await page.goto('/');
      const card = ui(page).widget('tonight');
      await expect(card.locator('.skeleton')).toHaveCount(1);
      const height = async () => (await card.locator('[data-body]').boundingBox()).height;
      const loading = await height();
      answer();
      await expect(card.locator(shows)).toBeVisible();
      expect(await height()).toBeLessThan(100);
      expect(Math.abs((await height()) - loading)).toBeLessThanOrEqual(30);
    });
  });
}
