/* The sport breadcrumb on a page opened from Teams or Players, and each side's last 10 on a game page. */
import { test, expect } from './fixtures.mjs';

test('the sport breadcrumb goes back to the Teams page on that sport', async ({ page }) => {
  await page.goto('/teams');
  await page.locator('#browse-tabs').getByRole('tab', { name: /^NBA/ }).click();
  await page.locator('#browse-res [data-sec="all"] .find-row').first().click();
  const game = page.locator('#detail');
  const crumbs = game.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs.locator('[data-dact="close"]')).toHaveText('Teams'); // the first crumb is the page you came from
  await expect(crumbs.locator('[aria-current="page"]')).toHaveText(await game.locator('h1').innerText()); // the team, not the word "Team"
  await crumbs.getByRole('button', { name: 'NBA on the Teams page' }).click();
  await expect(game).toBeHidden();
  await expect(page.locator('#browse-h')).toHaveText('Teams');
  await expect(page.locator('#browse-tabs').getByRole('tab', { name: /^NBA/ })).toHaveAttribute('aria-selected', 'true');
});

test('a game page shows each side’s recent results where it has them', async ({ page }) => {
  await page.goto('/#/game/nhl/9005');
  await expect(page.locator('#detail [data-form="home"] .form')).toHaveAttribute('aria-label', /^Last \d+ games, oldest first:/);
  await expect(page.locator('#detail [data-form="away"] .form')).toHaveCount(0); // the visitors have no finished game in the fake season
  await expect(page.locator('#detail .dt-hero > .dt-l10:last-child')).toContainText('Last 10'); // its own row, at the foot of the card
  await expect(page.locator('#detail .dt-l10-side').first()).toBeHidden(); // no strip, so no lone name
});
