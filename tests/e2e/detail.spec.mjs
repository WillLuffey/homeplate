import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const page404 = '#detail:has-text("could not be loaded")';

test.describe('game, team and player pages', () => {
  test('a click before the page code has loaded still opens the page', async ({ page }) => {
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route('**/js/detail.js', async (route) => { await gate; await route.continue(); });
    await page.goto('/');
    await ui(page).widget('myteams').locator('.hero').getByRole('button', { name: 'Game details ›' }).click();
    await expect(page.locator('#detail')).toBeHidden();
    release();
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
  });

  test('a page address opened cold shows that page, and the first load failing is retried', async ({ page }) => {
    let fails = 1;
    await page.route('**/js/detail.js', (route) => (fails-- > 0 ? route.abort() : route.continue()));
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).toHaveText('Pittsburgh Penguins at Columbus Blue Jackets');
  });

  test('a game card opens the game page, and the pages link to each other', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    // The live game on My Teams (Penguins at Blue Jackets).
    await u.widget('myteams').locator('.hero').getByRole('button', { name: 'Game details ›' }).click();
    const d = page.locator('#detail');
    await expect(d).toBeVisible();
    await expect(page.locator('.wrap')).toBeHidden();
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
    await expect(page.locator('#dt-h')).toHaveText('Pittsburgh Penguins at Columbus Blue Jackets');
    await expect(d.getByRole('table', { name: 'Line score' })).toBeVisible();
    await expect(d.getByRole('table', { name: 'Team stats' })).toContainText('Shots');
    await expect(d.getByRole('region', { name: 'Game leaders' })).toContainText('Leader');
    await expect(d.getByRole('region', { name: 'Box score' })).toBeVisible();
    await expect(d).toContainText('Attendance 12,345');
    await expectAccessible(page, 'the game page', '#detail');

    // The box score has a switch for each team.
    await d.getByRole('button', { name: 'CBJ', exact: true }).click();
    await expect(d.getByRole('button', { name: 'CBJ', exact: true })).toHaveAttribute('aria-pressed', 'true');

    // Team page, from the game.
    await d.locator('.dt-hero').getByRole('button', { name: /Columbus Blue Jackets/ }).click();
    await expect(page).toHaveURL(/#\/team\/nhl\/29$/);
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await expect(d.getByRole('region', { name: 'Schedule' })).toContainText('Recent results');
    await expect(d.getByRole('region', { name: 'Team leaders' })).toContainText('Goals');
    await expect(d.getByRole('region', { name: 'Roster' })).toContainText('Sam Skater');
    await expectAccessible(page, 'the team page', '#detail');

    // Player page, from the roster.
    await d.getByRole('region', { name: 'Roster' }).getByRole('button', { name: 'Sam Skater' }).click();
    await expect(page).toHaveURL(/#\/player\/nhl\/5001$/);
    await expect(page.locator('#dt-h')).toHaveText('Sam Skater');
    await expect(d.getByRole('table', { name: 'Season stats' })).toContainText('Regular Season');
    await expect(d.getByRole('table', { name: 'Recent games' })).toContainText('NYR');
    await expect(d).toContainText('Testville, USA');
    await expectAccessible(page, 'the player page', '#detail');

    // The game log links back to a game.
    await d.getByRole('table', { name: 'Recent games' }).getByRole('button').click();
    await expect(page).toHaveURL(/#\/game\/nhl\/9003$/);

    // Exit goes straight back to the dashboard.
    await d.getByRole('button', { name: '✕ Back to dashboard' }).click();
    await expect(d).toBeHidden();
    await expect(page.locator('.wrap')).toBeVisible();
    expect(page.url()).not.toContain('#/');
  });

  test('Back returns to the previous page and Escape exits', async ({ page }) => {
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await expect(page.getByRole('button', { name: /Back to the previous page/ })).toHaveCount(0);
    await page.locator('#detail').getByRole('region', { name: 'Roster' }).getByRole('button', { name: 'Sam Skater' }).click();
    await page.getByRole('button', { name: 'Back to the previous page' }).click();
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.keyboard.press('Escape');
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('closing unwinds the pages, so the browser Back button does not reopen them', async ({ page }) => {
    await page.goto('/?before=1'); // somewhere to land if Back leaves the app
    await page.goto('/');
    await ui(page).widget('myteams').locator('.hero').getByRole('button', { name: 'Game details ›' }).first().click();
    await page.locator('#detail .dt-hero').getByRole('button', { name: /Columbus Blue Jackets/ }).click();
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.getByRole('button', { name: '✕ Back to dashboard' }).click();
    await expect(page.locator('.wrap')).toBeVisible();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
    await page.goBack(); // leaves the app instead of reopening a detail page
    await expect(page).toHaveURL(/before=1$/);
    // A page opened from a bookmark clears its own address the same way.
    await page.goto('/#/team/nhl/29');
    await expect(page.locator('#dt-h')).toHaveText('Columbus Blue Jackets');
    await page.keyboard.press('Escape');
    await expect(page.locator('.wrap')).toBeVisible();
    await expect.poll(() => new URL(page.url()).hash).toBe('');
  });

  test('a bookmarked link opens the page, and a bad one is ignored', async ({ page }) => {
    await page.goto('/#/game/nba/9101');
    await expect(page.locator('#dt-h')).toHaveText('Boston Celtics at New York Knicks');
    await page.goto('/#/team/constructor/1');
    await expect(page.locator('.wrap')).toBeVisible();
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('a game that is not found says so', async ({ page }) => {
    await page.goto('/#/game/nhl/123456');
    await expect(page.locator(page404)).toBeVisible();
    await page.getByRole('button', { name: '✕ Back to dashboard' }).click();
    await expect(page.locator('.wrap')).toBeVisible();
  });

  test('spoiler-free mode keeps the score hidden until revealed', async ({ page }) => {
    await page.addInitScript(() => {});
    await page.goto('/');
    await ui(page).openSettings();
    await page.locator('[data-set="hideScores"]').evaluate((el) => el.click());
    await page.keyboard.press('Escape');
    await page.goto('/#/game/nhl/9003');
    const d = page.locator('#detail');
    await expect(d.locator('.dt-score').first()).toHaveText('•');
    await expect(d.getByRole('region', { name: 'Box score' })).toHaveCount(0);
    await d.getByRole('button', { name: /Reveal score/ }).click();
    await expect(d.locator('.dt-score').first()).toHaveText('4');
    await expect(d.getByRole('region', { name: 'Box score' })).toBeVisible();
  });

  test('following from a team page shows up on the dashboard', async ({ page }) => {
    await page.goto('/#/team/nhl/16');
    const d = page.locator('#detail');
    await d.getByRole('button', { name: '☆ Follow' }).click();
    await expect(d.getByRole('button', { name: '★ Following' })).toHaveAttribute('aria-pressed', 'true');
    await d.getByRole('button', { name: '✕ Back to dashboard' }).click();
    await expect(ui(page).widget('myteams').locator('.hero')).toHaveCount(2);
  });
});

test.describe('play by play', () => {
  test('lists the latest plays first, can show all of them or only the scoring plays', async ({ page }) => {
    await page.goto('/#/game/nhl/9005'); // live: Penguins at Blue Jackets, 1-2, with 30 quiet plays and 3 goals
    const card = page.locator('#detail').getByRole('region', { name: 'Play by play' });
    await expect(card).toBeVisible();
    const plays = card.getByRole('listitem');
    await expect(plays).toHaveCount(25);
    await expect(plays.first()).toContainText('Goal 3 by CBJ'); // newest first
    await expect(plays.first()).toHaveClass(/scoring/);
    await card.getByRole('button', { name: 'Show all 33 plays' }).click();
    await expect(plays).toHaveCount(33);
    await expect(card.getByRole('button', { name: 'Show fewer plays' })).toBeFocused();
    await expect(plays.last()).toContainText('Hit number 1');
    await card.getByRole('button', { name: 'Scoring' }).click();
    await expect(plays).toHaveCount(3);
    await expect(card.getByRole('button', { name: 'Scoring' })).toHaveAttribute('aria-pressed', 'true');
    await expectAccessible(page, 'the play by play', '#detail');
  });

  test('is not shown for a game that has not started', async ({ page }) => {
    await page.goto('/#/game/nhl/9007');
    await expect(page.locator('#dt-h')).toBeVisible();
    await expect(page.locator('#detail').getByRole('region', { name: 'Play by play' })).toHaveCount(0);
  });
});

test.describe('play by play in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('stays hidden until the score is revealed', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    await expect(page.getByRole('button', { name: /Reveal score/ })).toBeVisible();
    await expect(page.locator('#detail').getByRole('region', { name: 'Play by play' })).toHaveCount(0);
    await page.getByRole('button', { name: /Reveal score/ }).click();
    await expect(page.locator('#detail').getByRole('region', { name: 'Play by play' })).toBeVisible();
  });
});
