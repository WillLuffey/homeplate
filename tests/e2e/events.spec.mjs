import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const TABS = [['golf', 'Golf', 'Sony Open in Hawaii'], ['tennis', 'Tennis', 'Jannik Sinner'], ['ufc', 'UFC', 'Alpha Main'], ['nascar', 'NASCAR', 'Daytona 500']];
const FEEDS = /sports\/(golf|tennis|mma|racing)\//;

test.describe('golf, tennis, UFC and NASCAR tabs', () => {
  test('are off until switched on in Customize, and ask ESPN for nothing before that', async ({ page }) => {
    const seen = [];
    page.on('request', (r) => { if (FEEDS.test(r.url())) seen.push(r.url()); });
    await page.goto('/');
    const u = ui(page);
    await expect(u.games).toBeVisible();
    for (const [id] of TABS) await expect(page.locator(`#tabs [data-v="${id}"]`)).toHaveCount(0);
    expect(seen).toEqual([]);
    await u.openSettings();
    await u.drawer.getByRole('checkbox', { name: 'Golf' }).check();
    await page.keyboard.press('Escape');
    await page.locator('#tabs [data-v="golf"]').click();
    await expect(page.locator('.f1-page')).toContainText('Sony Open in Hawaii');
    await expect(page.getByRole('table', { name: 'Sony Open in Hawaii leaderboard' })).toContainText('T2');
  });

  for (const [id, name, shows] of TABS) {
    test(`/${id} opens the ${name} tab, accessibly`, async ({ page }) => {
      await page.goto(`/${id}`);
      await expect(page.locator(`#tabs [data-v="${id}"]`)).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('.f1-page')).toContainText(shows);
      await expect(page.locator('.f1-page .skel')).toHaveCount(0);
      await expectAccessible(page, `the ${name} tab`, '#layout');
    });
  }

  test('hide results in spoiler-free mode until revealed', async ({ page }) => {
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); if (!sessionStorage.getItem('hid')) { localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, hideScores: true })); sessionStorage.setItem('hid', '1'); } });
    await page.goto('/ufc');
    const body = page.locator('.f1-page');
    await expect(body).toContainText('Alpha Main');
    await expect(body).toContainText('Results are hidden in spoiler-free mode.');
    await expect(body).not.toContainText('Delta Champ');
    await body.getByRole('button', { name: 'Reveal' }).click();
    await expect(body).toContainText('Delta Champ');
  });
});
