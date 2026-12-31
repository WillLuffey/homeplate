import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));

/** Storage that refuses the strip's own key, as a full or locked-down browser would. */
function blockStripStorage() {
  for (const name of ['getItem', 'setItem', 'removeItem']) {
    const real = Storage.prototype[name];
    Storage.prototype[name] = function (key, ...rest) {
      if (key === 'hp:onboard') throw new Error('storage blocked');
      return real.call(this, key, ...rest);
    };
  }
}

test.describe('first visit', () => {
  test.use({ savedSettings: false });

  test('shows the dashboard with a strip above it that covers nothing, until it is dismissed', async ({ page }) => {
    await page.goto('/');
    const strip = page.getByRole('region', { name: 'Get started' });
    await expect(strip).toBeVisible();
    await expect(strip).toContainText('No sign-up');
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    await expect(page.locator('.wrap')).not.toHaveAttribute('inert', '');
    await expect(ui(page).widget('games')).toBeInViewport(); // 1280x720: today's games start on the first screen
    await expectAccessible(page, 'the first-visit strip');
    await page.reload();
    await expect(strip).toBeVisible(); // it stays until a team is picked or it is dismissed
    await strip.getByRole('button', { name: 'Dismiss' }).click();
    await expect(strip).toBeHidden();
    await page.reload();
    await expect(ui(page).widget('myteams')).toBeVisible();
    await expect(strip).toBeHidden();
  });

  test('the strip is put away by following a team from the page itself', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#onboard')).toBeVisible();
    await page.evaluate(() => window.HP.favs.toggleTeam('nfl', '6'));
    await expect(page.locator('#onboard')).toBeHidden();
    await page.evaluate(() => window.HP.favs.toggleTeam('nfl', '6')); // unfollowing does not bring it back
    await page.reload();
    await expect(ui(page).widget('myteams')).toBeVisible();
    await expect(page.locator('#onboard')).toBeHidden();
  });

  test('Reset everything puts the strip away', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#onboard')).toBeVisible();
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Reset everything' }).click();
    await u.drawer.getByRole('button', { name: 'Yes, reset' }).click();
    await expect(page.locator('#onboard')).toBeHidden();
    await page.reload();
    await expect(u.widget('myteams')).toBeVisible();
    await expect(page.locator('#onboard')).toBeHidden();
  });

  test('the strip still shows, dismisses and resets when its note cannot be stored', async ({ page }) => {
    await page.addInitScript(blockStripStorage);
    await page.goto('/');
    const strip = page.locator('#onboard');
    await expect(strip).toBeVisible();
    await strip.getByRole('button', { name: 'Dismiss' }).click();
    await expect(strip).toBeHidden();
    await expect(page.locator('#main')).toBeFocused();
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Reset everything' }).click();
    await u.drawer.getByRole('button', { name: 'Yes, reset' }).click();
    await expect(u.toast).toContainText('HomePlate was reset');
    await expect(strip).toBeHidden();
  });

  test('the strip is on the dashboard, not the Teams page', async ({ page }) => {
    await page.goto('/');
    await page.locator('#tabs').getByRole('link', { name: 'Teams' }).click();
    await expect(page.locator('#onboard')).toBeHidden();
    await page.goBack();
    await expect(page.locator('#onboard')).toBeVisible();
  });

  test('the picker can be cancelled, which follows no team and keeps the strip', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const w = page.getByRole('dialog', { name: 'Pick your teams' });
    await expect(w).toBeVisible();
    await expect(w).toContainText('No sign-up');
    await expect(w.locator('.team-opt').first()).toBeVisible();
    await expect(w.getByRole('button', { name: 'Done' })).toBeDisabled();
    await w.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    expect(Object.values((await saved(page)).favorites).flatMap((f) => f.teams)).toEqual([]);
    expect((await saved(page)).mainTeam).toBe('');
    await expect(ui(page).widget('myteams')).toContainText('Pick favorite teams');
    await expect(page.getByRole('button', { name: 'Pick teams' })).toBeFocused();
  });

  test('picked teams are the only ones followed, across leagues', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const w = page.locator('#welcome');
    await w.locator('.team-opt[data-lg="nfl"][data-id="6"]').click(); // Dallas Cowboys
    await w.getByRole('tab', { name: 'NBA', exact: true }).click();
    await w.locator('.team-opt[data-lg="nba"][data-id="13"]').click(); // Lakers
    await expect(w.getByRole('tab', { name: /NFL/ })).toContainText('★1');
    await expect(w.locator('#welcome-f')).toContainText('2 teams picked');
    await w.getByRole('button', { name: 'Done' }).click();
    await expect(page.locator('#onboard')).toBeHidden();
    await expect(page.locator('#open-settings')).toBeFocused(); // the button that opened the picker is gone
    const s = await saved(page);
    expect(s.favorites.nfl.teams).toEqual(['6']);
    expect(s.favorites.nba.teams).toEqual(['13']);
    expect(s.favorites.nhl?.teams || []).toEqual([]);
    expect(s.mainTeam).toBe('nfl:6');
    await expect(ui(page).widget('myteams')).toContainText('Cowboys');
  });

  test('search finds a team in any league by city, and works from the keyboard', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    await expect(page.locator('#welcome-q')).toBeFocused();
    await page.keyboard.type('green bay');
    const hit = page.locator('#welcome .team-opt', { hasText: 'Packers' });
    await expect(hit).toHaveCount(1);
    await hit.focus(); await page.keyboard.press('Enter');
    await expect(hit).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#welcome-q').fill('zzzz');
    await expect(page.locator('#welcome-res')).toContainText('No teams match');
  });

  test('Escape closes it and gives the page back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    await expect(page.locator('#welcome')).toHaveClass(/\bon\b/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    await expect(page.locator('.wrap')).not.toHaveAttribute('inert', '');
  });

  test('shows one league in full under its divisions, with no stray requests, and passes accessibility checks', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const w = page.locator('#welcome');
    await expect(w.getByRole('tab', { name: 'NFL' })).toHaveAttribute('aria-selected', 'true');
    await expect(w.locator('.team-opt')).toHaveCount(32);
    await expect(w.locator('.welcome-lg')).toHaveText(['AFC West', 'AFC North', 'AFC South', 'AFC East', 'NFC West', 'NFC North', 'NFC South', 'NFC East']);
    await w.getByRole('tab', { name: 'NHL' }).click();
    await expect(w.locator('.team-opt')).toHaveCount(32);
    await expect(w.locator('.welcome-lg')).toHaveText(['Western · Central', 'Western · Pacific', 'Eastern · Atlantic', 'Eastern · Metropolitan']);
    await w.getByRole('tab', { name: 'EPL' }).click();
    await expect(w.locator('.team-opt')).toHaveCount(20);
    await expect(w.locator('.welcome-lg')).toHaveCount(0); // one group needs no heading
    await w.getByRole('tab', { name: 'NCAAF' }).click();
    await expect(w.getByRole('group', { name: 'Big Ten' }).locator('.team-opt')).toHaveCount(18);
    // Searching from far down shows the best matches, not the end of them.
    await w.locator('#welcome-b').evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await w.locator('#welcome-q').fill('state');
    await expect(w.locator('.team-opt').first()).toBeInViewport();
    await w.locator('#welcome-q').fill('');
    await expectAccessible(page, 'the welcome picker');
    // Switching league from far down starts the new list at its top, not part way through.
    await w.locator('#welcome-b').evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await w.getByRole('tab', { name: 'MLB' }).click();
    await expect(w.getByRole('heading', { name: 'AL Central' })).toBeInViewport();
    expect(await w.locator('.welcome-lg').first().evaluate((h) => h.getBoundingClientRect().top >= document.querySelector('.welcome-top').getBoundingClientRect().bottom)).toBe(true);
  });

  test('a wide window puts divisions side by side across the whole dialog, and a phone stacks them', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const w = page.locator('#welcome');
    const boxes = () => w.locator('.welcome-lg').evaluateAll((hs) => hs.map((h) => { const r = h.parentElement.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), right: r.right }; }));
    for (const [league, cols] of [['NFL', 4], ['MLB', 3], ['NBA', 3], ['NHL', 4], ['MLS', 2]]) {
      await w.getByRole('tab', { name: league, exact: true }).click();
      const at = await boxes();
      expect(new Set(at.map((b) => b.x)).size, league).toBe(cols);
      expect(new Set(at.slice(0, cols).map((b) => b.y)).size, league).toBe(1);
      const list = await w.locator('#welcome-res').evaluate((e) => e.getBoundingClientRect().right);
      expect(Math.abs(list - at[cols - 1].right), league).toBeLessThan(2); // nothing left over beside the last one
    }
    await page.setViewportSize({ width: 390, height: 844 });
    expect(new Set((await boxes()).map((b) => b.x)).size).toBe(1);
  });

  test('the league tabs work from the keyboard, and search hides them', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const w = page.locator('#welcome');
    await w.getByRole('tab', { name: 'NFL' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(w.getByRole('tab', { name: 'NBA', exact: true })).toBeFocused();
    await expect(w.getByRole('tab', { name: 'NBA', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(w.locator('.team-opt[data-lg="nba"]')).toHaveCount(30);
    await page.keyboard.press('End');
    await expect(w.getByRole('tab').last()).toBeFocused();
    await expect(w.getByRole('tab').last()).toBeInViewport();
    // Choosing a tab with Enter keeps focus on it, so the arrows carry on from there.
    await page.keyboard.press('Enter');
    await expect(w.getByRole('tab').last()).toBeFocused();
    await page.keyboard.press('Home');
    await expect(w.getByRole('tab', { name: 'NFL', exact: true })).toBeFocused();
    await w.locator('#welcome-q').fill('green bay');
    await expect(w.getByRole('tablist')).toBeHidden();
    await w.locator('#welcome-q').fill('');
    await expect(w.getByRole('tablist')).toBeVisible();
  });
});

test('a returning visitor whose strip note cannot be read gets the page without the strip', async ({ page }) => {
  await page.addInitScript(blockStripStorage);
  await page.goto('/');
  await expect(ui(page).widget('myteams')).toBeVisible();
  await expect(page.locator('#onboard')).toBeHidden();
});

test('people who already have settings never see it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
});

test.describe('followed teams', () => {
  test.use({ savedSettings: { favorites: { nfl: { teams: ['6'], players: [] } }, mainTeam: 'nfl:6' } });
  test('are never asked again, and Customize adds more teams any time', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    const w = page.locator('#picker');
    await expect(w).toHaveClass(/\bon\b/);
    await expect(w.locator('.team-opt[data-id="6"]')).toHaveAttribute('aria-pressed', 'true');
    await w.locator('.team-opt[data-id="12"]').click(); // Kansas City Chiefs
    await w.getByRole('button', { name: 'Done' }).click();
    expect((await saved(page)).favorites.nfl.teams).toEqual(['6', '12']);
    expect((await saved(page)).favorites.nfl.teams.length).toBe(2);
  });
});
