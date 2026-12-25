import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const ONE = { layout: [{ cols: '1', items: [['season']] }], leagues: ['nhl', 'nfl', 'nba'], greetingWidget: true, mainTeam: 'nhl:29', favorites: { nhl: { teams: ['29'], players: [] } } };

test.describe('season progress', () => {
  test.use({ savedSettings: ONE });

  test('shows the regular season and the playoffs month by month, and switches sport', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('season');
    const regular = card.getByRole('progressbar', { name: 'Regular season' });
    await expect(regular).toHaveAttribute('aria-valuenow', '52');
    await expect(card.getByRole('progressbar', { name: 'Playoffs' })).toHaveAttribute('aria-valuetext', /Starts in \d+ days/);
    await expect(card.locator('.sp-months').first().locator('span')).toHaveText(['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']);
    const sport = card.getByRole('combobox', { name: 'Sport' });
    await expect(sport).toHaveValue('nhl');
    await sport.selectOption('nfl');
    await expect(card.getByRole('button', { name: '☆ Follow' })).toBeVisible();
    await expectAccessible(page);
  });

  test('opens on the sport of the tab you are on, and each tab keeps its own pick', async ({ page }) => {
    await page.goto('/');
    const sport = ui(page).widget('season').getByRole('combobox', { name: 'Sport' });
    await sport.selectOption('nba');
    await page.getByRole('tab', { name: 'NFL' }).click();
    await expect(sport).toHaveValue('nfl');
    await page.getByRole('tab', { name: 'My Sports' }).click();
    await expect(sport).toHaveValue('nba');
  });

  test('follows a sport from the widget, but not away from one with a followed team', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('season');
    const sports = () => page.evaluate(() => window.HP.settings.get().sports);
    const mine = card.getByRole('button', { name: '★ Following' });
    await expect(mine).toHaveAttribute('aria-disabled', 'true');
    await mine.click({ force: true });
    expect(await sports()).toEqual([]);
    await card.getByRole('combobox', { name: 'Sport' }).selectOption('nfl');
    await card.getByRole('button', { name: '☆ Follow' }).click();
    await expect(card.getByRole('button', { name: '★ Following' })).toBeFocused();
    expect(await sports()).toEqual(['nfl']);
    await card.getByRole('button', { name: '★ Following' }).click();
    await expect(card.getByRole('button', { name: '☆ Follow' })).toBeVisible();
    expect(await sports()).toEqual([]);
  });

  test('sports can be followed with teams and players, and unfollowed by turning their tab off', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Customize' }).click();
    await page.getByRole('button', { name: 'Sports (1)' }).click();
    const picker = page.locator('#picker');
    await expect(picker.getByRole('button', { name: /National Hockey League|NHL/ })).toHaveAttribute('aria-disabled', 'true');
    await picker.locator('[data-act="toggle-sport"][data-v="nhl"]').click({ force: true });
    const nfl = picker.locator('[data-act="toggle-sport"][data-v="nfl"]');
    await nfl.click();
    await expect(nfl).toHaveAttribute('aria-pressed', 'true');
    await expectAccessible(page);
    await picker.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('button', { name: 'Sports (2)' })).toBeFocused();
    await page.locator('[data-act="league-toggle"][data-id="nfl"]').uncheck();
    expect(await page.evaluate(() => window.HP.settings.get().sports)).toEqual([]);
  });
});

test.describe('a sport followed by name beside a team', () => {
  test.use({ savedSettings: { ...ONE, gamesFilter: '', sports: ['nba'], layout: [{ cols: '1', items: [['games', 'news', 'season']] }] } });

  test('shows its games under Favorites and its news', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.widget('games').locator('.lg-head[data-v="nba"]')).toBeVisible();
    await expect(u.widget('news').getByRole('combobox', { name: 'News filter' })).toContainText('NBA news');
    await u.widget('news').getByRole('combobox', { name: 'News filter' }).selectOption('l:nba');
    await expect(u.widget('news').locator('.news').first()).toContainText(/nba/i);
  });
});

test.describe('unfollowing from the widget', () => {
  test.use({ savedSettings: { layout: ONE.layout, leagues: ONE.leagues, greetingWidget: true, sports: ['nfl', 'nba'], mainTeam: '', favorites: { nhl: { teams: [], players: [] } } } });

  test('keeps the card on the same sport', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('season');
    const shown = await card.getByRole('combobox', { name: 'Sport' }).inputValue();
    await card.getByRole('button', { name: '★ Following' }).click();
    await expect(card.getByRole('button', { name: '☆ Follow' })).toBeVisible();
    await expect(card.getByRole('combobox', { name: 'Sport' })).toHaveValue(shown);
  });
});

test.describe('many sports', () => {
  test.use({ viewport: { width: 1145, height: 700 }, savedSettings: { leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam', 'mls', 'eredivisie', 'epl', 'laliga'] } });

  test('My Sports stays in view when a later sport is opened', async ({ page }) => {
    await page.goto('/laliga');
    await expect(page.locator('#tabs [data-v="laliga"]')).toHaveAttribute('aria-selected', 'true');
    expect(await page.locator('#tabs').evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(page.getByRole('tab', { name: 'My Sports' })).toBeInViewport({ ratio: 1 });
  });
});

test.describe('the More button', () => {
  test.use({ viewport: { width: 900, height: 700 }, savedSettings: { leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf'] } });

  test('goes away once the tabs fit without it, with no reload', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('#tabs-all');
    await expect(button).toBeVisible();
    // Wide enough for the tabs, but only if the button gives up its own room: it must not hold itself on screen.
    const extra = await page.evaluate(() => {
      const row = document.querySelector('#tabs'), b = document.querySelector('#tabs-all');
      return row.scrollWidth - row.clientWidth - b.getBoundingClientRect().width / 2;
    });
    await page.setViewportSize({ width: 900 + Math.round(extra), height: 700 });
    await expect(button).toBeHidden();
  });
});
