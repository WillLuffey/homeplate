import { test, expect } from './fixtures.mjs';

test.describe('the logo link', () => {
  test('goes to My Sports from a sport tab and from a team page', async ({ page }) => {
    await page.goto('/');
    const home = page.getByRole('link', { name: /HomePlate/ });
    const mine = page.locator('#tabs').getByRole('link', { name: 'My Sports' });

    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await expect(mine).not.toHaveAttribute('aria-current', 'page');
    await home.click();
    await expect(mine).toHaveAttribute('aria-current', 'page');
    await expect(page).toHaveURL(/\/$/);

    // Its address opens My Sports in a new tab too, whichever tab was used last.
    await page.locator('#tabs').getByRole('link', { name: 'NHL' }).click();
    await page.goto(await home.getAttribute('href'));
    await expect(mine).toHaveAttribute('aria-current', 'page');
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
  test('has Watch tonight and the accent flip clock on top, and Live elsewhere on', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    await page.locator('#welcome .team-opt[data-lg="nfl"][data-id="6"]').click(); // Games opens on Favorites once a team is followed
    await page.locator('#welcome').getByRole('button', { name: 'Done' }).click();
    const order = await page.locator('#layout [data-w]').evaluateAll((els) => els.map((e) => e.dataset.w));
    expect(order.slice(0, 6)).toEqual(['greeting', 'tonight', 'clock', 'myteams', 'games', 'standings']);
    await expect(page.locator('.bigclock')).toHaveAttribute('data-style', 'flip');
    await expect(page.locator('#clock')).toBeHidden(); // no second clock in the top bar
    await expect(page.locator('.bigclock[data-color]')).toHaveAttribute('style', /var\(--accent\)/);
    await expect(page.getByRole('button', { name: 'Live elsewhere' })).toHaveAttribute('aria-pressed', 'true');
  });
});

// A new dashboard's clock is in the accent color, with no card behind it on any theme. A card someone chose stays black, with a lifted accent.
for (const theme of ['newsprint', 'contrast', 'daylight', 'ice', 'paper', 'turf']) {
  for (const [bg, color] of [['auto', 'accent'], ['auto', 'style'], ['card', 'accent']]) {
    test.describe(`the Scoreboard clock on ${theme}, ${bg} background, ${color} color`, () => {
      test.use({ savedSettings: { theme, widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': bg, 'clock.color': color } } });
      test('has readable digits, AM/PM and date', async ({ page }) => {
        await page.goto('/');
        const clock = page.locator('.bigclock');
        await expect(clock.locator('.bc-time')).toBeVisible();
        await expect(clock).toHaveClass(bg === 'auto' ? /\bclear\b/ : /^(?!.*\bclear\b)/);
        for (const sel of ['.bc-time', '.bc-ampm', '.bc-date']) {
          const ratio = await clock.locator(sel).evaluate((el) => {
            const lum = (css) => {
              const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
              c.fillStyle = css; c.fillRect(0, 0, 1, 1);
              const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
              return 0.2126 * r + 0.7152 * g + 0.0722 * b;
            };
            for (let n = el; n && !n.classList.contains('bigclock'); n = n.parentElement) if (getComputedStyle(n).opacity !== '1') return 0; // a faded part would be fainter than its color says
            const card = el.closest('.bigclock');
            const back = card.classList.contains('clear') ? getComputedStyle(document.documentElement).getPropertyValue('--bg') : getComputedStyle(card).backgroundColor;
            const [hi, lo] = [lum(getComputedStyle(el).color), lum(back)].sort((x, y) => y - x);
            return (hi + 0.05) / (lo + 0.05);
          });
          expect(ratio, sel).toBeGreaterThanOrEqual(4.5);
        }
      });
    });
  }
}
