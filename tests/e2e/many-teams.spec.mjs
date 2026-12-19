import { test, expect, ui } from './fixtures.mjs';

// Twelve NHL teams followed at once: the widgets that list every favorite must stay readable and filterable.
const ids = ['29', '6', '1', '2', '3', '4', '5', '7', '8', '9', '10', '11'];
test.describe('following many teams', () => {
  test.use({
    savedSettings: {
      layout: [{ cols: '2-1', items: [['games'], ['schedule', 'upcoming', 'countdown']] }],
      favorites: { nhl: { teams: ids, players: [] } },
    },
  });

  test('the schedule switches to a team menu instead of a wall of buttons', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('schedule');
    await expect(w.locator('#sched-pick')).toBeVisible();
    await expect(w.locator('.team-tabs')).toHaveCount(0);
    await w.locator('#sched-pick').selectOption('nhl:6');
    await expect(w.locator('#sched-pick')).toHaveValue('nhl:6');
    await expect(w.locator('#sched-pick')).toBeFocused();
    await expect(w.locator('.row').first()).toBeVisible();
  });

  test('Upcoming can be narrowed to one team', async ({ page }) => {
    await page.goto('/');
    const w = ui(page).widget('upcoming');
    const pick = w.getByLabel('Filter Upcoming by team');
    await expect(pick).toBeVisible();
    await pick.selectOption('t:nhl:29');
    await expect(pick).toHaveValue('t:nhl:29');
    await expect(pick).toBeFocused();
    // Only the chosen team's games remain: its logo-led rows all name that team.
    const rows = w.locator('.up-row');
    await expect(rows.first()).toBeVisible();
    for (const t of await rows.locator('.t1').allTextContents()) expect(t).toContain('Blue Jackets');
    await expect(w.locator('.more')).toHaveCount(0);
  });
});
