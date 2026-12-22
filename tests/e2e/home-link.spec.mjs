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
