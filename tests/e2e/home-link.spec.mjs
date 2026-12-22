import { test, expect } from './fixtures.mjs';

test.describe('the logo link', () => {
  test('goes to My Teams from a sport tab and from a team page', async ({ page }) => {
    await page.goto('/');
    const home = page.getByRole('link', { name: /HomePlate/ });
    const mine = page.getByRole('tab', { name: 'My Teams' });

    await page.getByRole('tab', { name: 'NHL' }).click();
    await expect(mine).toHaveAttribute('aria-selected', 'false');
    await home.click();
    await expect(mine).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL(/\/$/);

    // Its address opens My Teams in a new tab too, whichever tab was used last.
    await page.getByRole('tab', { name: 'NHL' }).click();
    await page.goto(await home.getAttribute('href'));
    await expect(mine).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL(/\/$/);

    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#detail .dt-title')).toBeVisible();
    await home.click();
    await expect(page.locator('#detail')).toBeHidden();
    await expect(page.locator('#layout [data-w="games"]')).toBeVisible();
  });
});

test.describe('a new dashboard', () => {
  test.use({ savedSettings: false });
  test('has the accent clock on top, web search beside the greeting, and Live elsewhere on', async ({ page }) => {
    await page.goto('/');
    await page.locator('#welcome .team-opt[data-lg="nfl"][data-id="6"]').click(); // Games opens on Favorites once a team is followed
    await page.locator('#welcome').getByRole('button', { name: 'Done' }).click();
    const order = await page.locator('#layout [data-w]').evaluateAll((els) => els.map((e) => e.dataset.w));
    expect(order.slice(0, 5)).toEqual(['clock', 'greeting', 'search', 'myteams', 'games']);
    await expect(page.locator('.bigclock[data-color]')).toHaveAttribute('style', /var\(--accent\)/);
    await expect(page.getByRole('button', { name: 'Live elsewhere' })).toHaveAttribute('aria-pressed', 'true');
  });
});

// A new dashboard's clock is in the accent color. Light themes keep the Scoreboard clock on its black card, where their accent alone is too dark.
for (const theme of ['newsprint', 'contrast', 'daylight', 'turf']) {
  test.describe(`the new clock on ${theme}`, () => {
    test.use({ savedSettings: { theme, widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto', 'clock.color': 'accent' } } });
    test('has readable digits and AM/PM', async ({ page }) => {
      await page.goto('/');
      const digits = page.locator('.bigclock[data-color="accent"]:not(.clear) .bc-time');
      await expect(digits).toBeVisible();
      for (const part of [digits, page.locator('.bigclock[data-color="accent"] .bc-ampm')]) {
      const ratio = await part.evaluate((el) => {
        const lum = (css) => {
          const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
          c.fillStyle = css; c.fillRect(0, 0, 1, 1);
          const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        for (let n = el; n && !n.classList.contains('bigclock'); n = n.parentElement) if (getComputedStyle(n).opacity !== '1') return 0; // a faded part would be fainter than its color says
        return (lum(getComputedStyle(el).color) + 0.05) / (lum(getComputedStyle(el.closest('.bigclock')).backgroundColor) + 0.05);
      });
      expect(ratio).toBeGreaterThanOrEqual(4.5);
      }
    });
  });
}
