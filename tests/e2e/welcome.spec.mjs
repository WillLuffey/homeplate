import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));

test.describe('first visit', () => {
  test.use({ savedSettings: false });

  test('offers a skippable team picker, and skipping keeps the starting team', async ({ page }) => {
    await page.goto('/');
    const w = page.getByRole('dialog', { name: 'Welcome to HomePlate' });
    await expect(w).toBeVisible();
    await expect(w).toContainText('No sign-up');
    await expect(w.locator('.team-opt').first()).toBeVisible();
    await expect(w.getByRole('button', { name: 'Done' })).toBeDisabled();
    await w.getByRole('button', { name: 'Skip for now' }).click();
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    expect((await saved(page)).favorites.nhl.teams).toEqual(['29']);
    await page.reload();
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/); // only the very first visit
  });

  test('picking teams replaces the starting team, across leagues', async ({ page }) => {
    await page.goto('/');
    const w = page.locator('#welcome');
    await w.locator('.team-opt[data-lg="nfl"][data-id="6"]').click(); // Dallas Cowboys
    await w.locator('.team-opt[data-lg="nba"][data-id="13"]').click(); // Lakers
    await expect(w.locator('#welcome-f')).toContainText('2 teams picked');
    await w.getByRole('button', { name: 'Done' }).click();
    const s = await saved(page);
    expect(s.favorites.nfl.teams).toEqual(['6']);
    expect(s.favorites.nba.teams).toEqual(['13']);
    expect(s.favorites.nhl.teams).toEqual([]);
    expect(s.mainTeam).toBe('nfl:6');
    await expect(ui(page).widget('myteams')).toContainText('Cowboys');
  });

  test('search finds a team in any league by city, and works from the keyboard', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#welcome-q')).toBeFocused();
    await page.keyboard.type('green bay');
    const hit = page.locator('#welcome .team-opt', { hasText: 'Packers' });
    await expect(hit).toHaveCount(1);
    await hit.focus(); await page.keyboard.press('Enter');
    await expect(hit).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#welcome-q').fill('zzzz');
    await expect(page.locator('#welcome-res')).toContainText('No teams match');
  });

  test('Escape skips it and gives the page back', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#welcome')).toHaveClass(/\bon\b/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    await expect(page.locator('.wrap')).not.toHaveAttribute('inert', '');
  });

  test('has every league group, no stray requests, and passes accessibility checks', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#welcome .welcome-lg')).toHaveCount(8);
    for (const lg of ['nfl', 'nba', 'mlb', 'nhl', 'ncaaf', 'ncaam', 'mls', 'epl']) expect(await page.locator(`#welcome .team-opt[data-lg="${lg}"]`).count(), lg).toBeGreaterThanOrEqual(6);
    await expectAccessible(page, 'the welcome picker');
  });
});

test('people who already have settings never see it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
});

test.describe('followed teams', () => {
  test.use({ savedSettings: { favorites: { nfl: { teams: ['6'], players: [] } }, mainTeam: 'nfl:6' } });
  test('are never asked again, and Settings can open the picker any time', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Popular teams' }).click();
    const w = page.locator('#welcome');
    await expect(w).toHaveClass(/\bon\b/);
    await expect(w.locator('.team-opt[data-lg="nfl"][data-id="6"]')).toHaveAttribute('aria-pressed', 'true');
    await w.locator('.team-opt[data-lg="nfl"][data-id="12"]').click(); // Kansas City Chiefs
    await w.getByRole('button', { name: 'Done' }).click();
    expect((await saved(page)).favorites.nfl.teams).toEqual(['6', '12']);
    expect((await saved(page)).favorites.nfl.teams.length).toBe(2);
  });
});
