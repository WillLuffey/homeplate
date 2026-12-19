import { test, expect, ui } from './fixtures.mjs';

test.describe('a new fan', () => {
  test.use({ savedSettings: { favorites: { nhl: { teams: [], players: [] } } } });

  test('with no favorites is guided to pick teams', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.widget('myteams')).toContainText('Pick your favorite teams');
    await expect(u.widget('schedule')).toContainText('Choose a favorite team');
    await expect(page.locator('#greet-p')).toHaveText('Here is what is happening around the league.');

    await u.widget('myteams').getByRole('button', { name: 'Choose teams' }).click();
    await expect(u.picker).toHaveClass(/\bon\b/);
    await expect(u.picker.locator('.team-opt')).toHaveCount(32);

    await page.locator('#picker-q').fill('rang');
    await expect(u.picker.locator('.team-opt')).toHaveCount(1);
    await expect(page.locator('#picker-q')).toBeFocused();
    const rangers = u.picker.locator('.team-opt[data-id="13"]');
    await rangers.click();
    await expect(rangers).toHaveAttribute('aria-pressed', 'true');

    await page.getByRole('button', { name: 'Done' }).click();
    await expect(u.picker).not.toHaveClass(/\bon\b/);
    await expect(u.widget('myteams').locator('.hero')).toContainText('New York Rangers');
    await expect(page.locator('#greet-p')).toHaveText('Rangers play today at Oilers at 9:00 PM.');
    await expect(u.gameRow('9007')).toHaveClass(/\bfav\b/);
    await expect(u.games.locator('.game').first()).toHaveAttribute('data-gid', '9007');
    await expect(u.widget('standings').locator('tr.fav')).toContainText('NYR');

    // Favorites survive a reload.
    await page.reload();
    await expect(ui(page).widget('myteams').locator('.hero')).toContainText('New York Rangers');
  });
});

test.describe('favorite teams', () => {
  test('adding a second team adds a hero card and a schedule tab', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add / edit teams' }).click();
    await u.picker.locator('.team-opt[data-id="6"]').click();
    await page.keyboard.press('Escape');
    await expect(u.picker).not.toHaveClass(/\bon\b/);

    await expect(u.widget('myteams').locator('.hero')).toHaveCount(2);
    await expect(u.drawer.locator('.witem', { hasText: 'Edmonton Oilers' })).toBeVisible();
    await page.keyboard.press('Escape');

    const sched = u.widget('schedule');
    await sched.getByRole('button', { name: 'EDM' }).click();
    await expect(sched.getByRole('button', { name: 'EDM' })).toHaveAttribute('aria-pressed', 'true');
    await expect(sched).toContainText('@ Columbus Blue Jackets');
  });

  test.describe('with two teams', () => {
    test.use({ savedSettings: { favorites: { nhl: { teams: ['29', '6'], players: [] } } } });

    test('teams can be reordered and removed in settings', async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await u.openSettings();
      const items = u.drawer.locator('.sec').first().locator('.witem');
      await expect(items.first()).toContainText('Columbus Blue Jackets (main)');

      await items.nth(1).getByRole('button', { name: 'Move up' }).click();
      await expect(items.first()).toContainText('Edmonton Oilers (main)');
      await expect(u.widget('myteams').locator('.hero').first()).toContainText('Edmonton Oilers');
      await expect(u.widget('standings')).toContainText('Pacific Division');

      await items.first().getByRole('button', { name: 'Remove' }).click();
      await expect(items).toHaveCount(1);
      await expect(u.widget('myteams').locator('.hero')).toHaveCount(1);
      await expect(u.widget('myteams').locator('.hero')).toContainText('Columbus Blue Jackets');
    });
  });
});

test.describe('favorite players', () => {
  test('follow a player from a roster and see their stats', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.widget('players').getByRole('button', { name: 'Choose players' }).click();
    await expect(u.picker.getByRole('button', { name: 'Players' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#picker-team')).toHaveValue('29');

    const sam = u.picker.locator('.pp[data-id="5001"]');
    await expect(sam).toContainText('Sam Skater');
    await expect(sam).toContainText('C · #11');
    await sam.click();
    await expect(sam).toHaveAttribute('aria-pressed', 'true');
    const gil = u.picker.locator('.pp[data-id="5004"]');
    await gil.click();
    await page.getByRole('button', { name: 'Done' }).click();

    const players = u.widget('players');
    await expect(players.locator('.player')).toHaveCount(2);
    const skater = players.locator('.player', { hasText: 'Sam Skater' });
    await expect(skater).toContainText('CBJ · C · #11 · This season');
    await expect(skater.locator('.stat')).toHaveText(['44GP', '18G', '22A', '40PTS', '+6+/-']);
    await expect(skater).toContainText('Last game: @ NYR · W 4-1 · G 1 · A 2 · S 4 · TOI 18:30');
    const goalie = players.locator('.player', { hasText: 'Gil Keeper' });
    await expect(goalie.locator('.stat')).toHaveText(['30GP', '18W', '9L', '2.61GAA', '.912SV%']);

    // Unfollow from the widget's Edit button.
    await players.getByRole('button', { name: 'Edit' }).click();
    await expect(u.picker).toContainText('Following: Sam Skater, Gil Keeper');
    await u.picker.locator('.pp[data-id="5001"]').click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(players.locator('.player')).toHaveCount(1);
  });

  test('browse another team roster', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Players', exact: true }).click();
    await page.locator('#picker-team').selectOption('6');
    await u.picker.locator('.pp[data-id="5002"]').click();
    await page.getByRole('button', { name: 'Done' }).click();
    await expect(u.widget('players')).toContainText('EDM · LW · #19');
  });
});
