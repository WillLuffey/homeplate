import { test, expect, ui } from './fixtures.mjs';

// The fake NBA game (BOS at NY) is live at 78-81 in the 3rd. Following the Knicks puts it on My Teams.
const KNICKS = { leagues: ['nhl', 'nba'], favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['18'], players: [] } }, mainTeam: 'nba:18' };

test.describe('live score in the tab title', () => {
  test.use({ savedSettings: KNICKS });

  test('shows the live score of a followed team, and can be switched off', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('BOS 78 – NY 81 · 4:12 - 3rd');
    await ui(page).openSettings();
    await page.getByRole('checkbox', { name: 'Live score in the tab title' }).uncheck();
    await expect(page).toHaveTitle(/^HomePlate: Sports Dashboard/);
  });
});

test.describe('changing settings while a game is live', () => {
  test.use({ savedSettings: KNICKS });
  test('turning on spoiler-free mode puts the page title back at once', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/BOS 78 – NY 81/);
    await ui(page).openSettings();
    await page.getByRole('checkbox', { name: 'Hide scores' }).check();
    await expect(page).toHaveTitle(/^HomePlate: Sports Dashboard/);
  });
});

test.describe('live score in the tab title with spoiler-free mode', () => {
  test.use({ savedSettings: { ...KNICKS, hideScores: true } });

  test('keeps the page title', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/^HomePlate: Sports Dashboard/);
  });
});

test.describe('no followed team is live', () => {
  test.use({ savedSettings: { leagues: ['nba'], favorites: { nhl: { teams: [], players: [] }, nba: { teams: ['9'], players: [] } }, mainTeam: 'nba:9' } }); // the Warriors play on the 16th
  test('keeps the normal title', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('myteams')).toContainText('Warriors');
    await expect(page).toHaveTitle(/^HomePlate: Sports Dashboard/);
  });
});
