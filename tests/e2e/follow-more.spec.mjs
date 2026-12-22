import { test, expect, ui } from './fixtures.mjs';

test('following a school in one college sport offers its other college sports in a toast', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  await u.openSettings();
  await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
  await u.picker.locator('[data-act="picker-league"][data-v="ncaaf"]').click();
  await u.picker.locator('.team-opt[data-id="194"]').click();
  await expect(u.toast).toContainText("Also follow Ohio State in Men's College Basketball?");
  await u.toast.getByRole('button', { name: 'Follow' }).click();
  await expect(u.toast).toContainText("Following Ohio State in Men's College Basketball");
  const favs = await page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')).favorites);
  expect(favs.ncaam.teams).toContain('194');
  expect(favs.ncaaf.teams).toContain('194');
});

test('pro teams get no suggestion', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  await u.openSettings();
  await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
  await u.picker.locator('.team-opt[data-id="6"]').click();
  await expect(u.picker.locator('.team-opt[data-id="6"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.toast')).toHaveCount(0);
});

test.describe('team leaders', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['leaders']] }], view: 'nhl' } });
  test('the leaders widget can show one of your teams', async ({ page }) => {
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('/leaders')) asked.push(r.url()); });
    await page.goto('/');
    const w = ui(page).widget('leaders');
    await expect(w.locator('.ld-row').first()).toBeVisible();
    await w.getByLabel('Leaders for').selectOption('29');
    await expect.poll(() => asked.some((x) => /[?&]team=29\b/.test(x))).toBe(true);
    await expect(w.getByLabel('Leaders for')).toHaveValue('29');
    await expect(w.locator('.ld-row').first()).toBeVisible();
  });
});

test.describe('leaders pages', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['leaders']] }], view: 'nhl' } });
  test('the card shows 5 a page and the full screen shows more', async ({ page }) => {
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('/leaders')) asked.push(r.url()); });
    await page.goto('/');
    const w = ui(page).widget('leaders');
    await expect(w.locator('.ld-row')).toHaveCount(5);
    expect(asked.some((x) => /limit=10/.test(x))).toBe(true);
    await expect(w.getByRole('button', { name: 'Prev leaders' })).toBeDisabled();
    await w.getByRole('button', { name: 'Next leaders' }).click();
    await expect(w.locator('.ld-row')).toHaveCount(2);
    await expect(w.locator('.ld-row .rk').first()).toHaveText('6');
    await expect(w.getByRole('button', { name: 'Next leaders' })).toBeDisabled();
    await w.getByRole('button', { name: /full screen/ }).click();
    const f = page.locator('#wfull');
    await expect(f.locator('.ld-row')).toHaveCount(7);
    await expect(f.getByRole('button', { name: 'Next leaders' })).toHaveCount(0);
  });
});

test('following a first player brings My players onto the page', async ({ page }) => {
  await page.goto('/');
  const u = ui(page);
  await expect(u.widget('players')).toHaveCount(0);
  await u.openSettings();
  await u.drawer.getByRole('button', { name: /^Players/ }).click();
  await u.picker.locator('.pp[data-id="5001"]').click();
  await expect(u.toast).toContainText('My players is now on your dashboard');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(u.widget('players')).toContainText('Sam Skater');
});
