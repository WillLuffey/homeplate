import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const following = (heroTicket, more = {}) => ({ heroTicket, gamesFilter: 'all', favorites: { nhl: { teams: ['29', '6'], players: [] } }, ...more });
const mine = (page) => ui(page).widget('myteams');
const card = (page, name) => mine(page).locator('.hero', { has: page.locator('.lbl', { hasText: name }) });

for (const design of ['stub', 'vintage', 'side']) {
  test.describe(`My teams as ${design} tickets`, () => {
    test.use({ savedSettings: following(design) });

    test('each card is a ticket with the facts for its game', async ({ page }) => {
      await page.goto('/');
      const live = card(page, 'Columbus Blue Jackets');
      await expect(live).toHaveClass(new RegExp(`tkt-d-${design}`));
      await expect(live.locator('.tkt-line')).toContainText('CBJ');
      await expect(live.locator('.tkt-people')).toContainText('CBJ leaders');
      await expect(live.locator('.tkt-stats')).toContainText('Metropolitan');
      const next = card(page, 'Edmonton Oilers');
      await expect(next.locator('.tkt-people')).toContainText('Probable starters');
      await expect(next.locator('.tkt-stats')).toContainText('Points');
      await expect(mine(page).locator('.hero-rec')).toHaveCount(0);
      await expectAccessible(page, `${design} tickets`, '[data-w="myteams"]');
    });

    test('nothing gives away a hidden score', async ({ page }) => {
      await page.addInitScript(() => {
        const s = JSON.parse(localStorage.getItem('hp:settings:v1'));
        localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, hideScores: true }));
      });
      await page.goto('/');
      const live = card(page, 'Columbus Blue Jackets');
      await expect(live.locator('.hidden-score')).toBeVisible();
      await expect(live.locator('.tkt-line, .tkt-people, .tkt-stats')).toHaveCount(0);
    });
  });
}

test.describe('My teams cards', () => {
  test.use({ savedSettings: following('off') });

  test('the card design is chosen in the widget options', async ({ page }) => {
    await page.goto('/');
    await expect(mine(page).locator('.hero')).toHaveCount(2);
    await expect(mine(page).locator('.tkt')).toHaveCount(0);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'My teams options' }).click();
    await page.locator('.w-opts select[data-set="heroTicket"]').selectOption('vintage');
    await expect(mine(page).locator('.tkt-d-vintage')).toHaveCount(2);
  });

  test('a press on the card opens the game, and a team’s name or logo opens its page', async ({ page }) => {
    await page.goto('/');
    const live = card(page, 'Columbus Blue Jackets');
    await live.locator('.hero-score').click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
    await page.goBack();
    await live.locator('.lbl').getByRole('button', { name: 'Columbus Blue Jackets team page' }).click();
    await expect(page).toHaveURL(/#\/team\/nhl\/29$/);
    await page.goBack();
    await live.locator('.hero-row').getByRole('button', { name: 'Pittsburgh Penguins team page' }).locator('img, .badge').click();
    await expect(page).toHaveURL(/#\/team\/nhl\/16$/);
  });

  test('the keyboard reaches the game through a button that shows once focused', async ({ page }) => {
    await page.goto('/');
    const open = card(page, 'Columbus Blue Jackets').getByRole('button', { name: 'Game details' });
    await open.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(open).toBeFocused();
    expect((await open.boundingBox()).width).toBeGreaterThan(40);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
  });
});

test.describe('the sport beside a team name', () => {
  test.use({ savedSettings: following('off', { theme: 'daylight', favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['9'], players: [] } } }) });

  test('is plain text in the text color on a light theme', async ({ page }) => {
    await page.goto('/');
    const tag = mine(page).locator('.hero .lg-tag').first();
    await expect(tag).toHaveCSS('border-top-width', '0px');
    await expect(tag).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    expect(await tag.evaluate((el) => getComputedStyle(el).color === getComputedStyle(el.closest('.lbl').querySelector('.tn')).color)).toBe(true);
  });
});
