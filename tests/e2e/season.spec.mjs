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
    await expect(card.locator('.sp-months').first()).toContainText('JanFeb'.slice(0, 3));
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
