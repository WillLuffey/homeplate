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

test.describe('leaders photos', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['leaders']] }], view: 'nhl' } });
  test('a photo that will not load gives way to a silhouette', async ({ page }) => {
    const photo = 'https://a.espncdn.com/i/headshots/nhl/players/full/broken.png';
    const cat = { name: 'goals', displayName: 'Goals', leaders: [{ displayValue: '60', athlete: { id: '9000', displayName: 'Sam Skater', headshot: { href: photo } }, team: { id: '29' } }] };
    await page.route(/\/leaders\?/, (r) => r.fulfill({ json: { leaders: { categories: [cat] } }, headers: { 'access-control-allow-origin': '*' } }));
    await page.route(/broken\.png/, (r) => r.fulfill({ status: 404, body: '' }));
    await page.goto('/');
    await expect(ui(page).widget('leaders').locator('span.avatar').first()).toBeVisible();
    await expect(ui(page).widget('leaders').locator('img.avatar')).toHaveCount(0);
  });
});

test.describe('leaders pages', () => {
  test.use({ savedSettings: { layout: [{ cols: '2-1', items: [['games'], ['leaders']] }], view: 'nhl' } });
  test('the card shows 10 a page and the full screen shows them all', async ({ page }) => {
    const asked = [];
    page.on('request', (r) => { if (r.url().includes('/leaders')) asked.push(r.url()); });
    await page.goto('/');
    const w = ui(page).widget('leaders');
    await expect(w.locator('.ld-row')).toHaveCount(7);
    expect(asked.some((x) => /limit=10/.test(x))).toBe(true);
    await expect(w.getByRole('button', { name: 'Next leaders' })).toHaveCount(0); // one page
    await w.getByRole('button', { name: /full screen/ }).click();
    const f = page.locator('#wfull');
    await expect(f.locator('.ld-row')).toHaveCount(7);
    await expect(f.getByRole('button', { name: 'Next leaders' })).toHaveCount(0);
  });

  test('the card goes past the top 10 too, and stands a silhouette in for a missing picture', async ({ page }) => {
    const cat = { name: 'goals', displayName: 'Goals', leaders: Array.from({ length: 10 }, (_, i) => ({ displayValue: String(60 - i), athlete: { id: String(9000 + i), displayName: `Sam Skater ${i + 1}` }, team: { id: '29' } })) };
    await page.route(/\/leaders\?/, (r) => r.fulfill({ json: { leaders: { categories: [cat] } }, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    const w = ui(page).widget('leaders');
    await expect(w.locator('.ld-row')).toHaveCount(10);
    await expect(w.locator('.ld-row span.avatar').first()).toBeVisible();
    expect(await w.locator('.ld-row span.avatar').first().evaluate((el) => getComputedStyle(el, '::after').maskImage)).toContain('data:image/svg+xml');
    await w.getByRole('button', { name: 'Show more players' }).click();
    await expect(w.locator('.ld-pager')).toContainText('of 25');
    await w.getByRole('button', { name: 'Next leaders' }).click();
    await expect(w.locator('.ld-row .rk').first()).toHaveText('11');
  });

  test('full screen keeps loading players past the top 10', async ({ page }) => {
    const cat = { name: 'goals', displayName: 'Goals', leaders: Array.from({ length: 10 }, (_, i) => ({ displayValue: String(60 - i), athlete: { id: String(9000 + i), displayName: `Skater ${i + 1}` }, team: { id: '29' } })) };
    await page.route(/\/leaders\?/, (r) => r.fulfill({ json: { leaders: { categories: [cat] } }, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    await ui(page).widget('leaders').getByRole('button', { name: /full screen/ }).click();
    const f = page.locator('#wfull');
    await expect(f.locator('.ld-row')).toHaveCount(10);
    const more = f.getByRole('button', { name: 'Show more players' });
    await more.click();
    await expect(f.locator('.ld-row')).toHaveCount(25);
    await expect(f.locator('.ld-row').nth(10).locator('button')).toBeFocused();
    await more.click();
    await expect(f.locator('.ld-row')).toHaveCount(50);
    await more.click();
    await expect(f.locator('.ld-row')).toHaveCount(60);
    await expect(f.locator('.ld-row').last()).toContainText('Skater 60');
    await expect(more).toHaveCount(0);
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
