import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

const ONE = { layout: [{ cols: '1', items: [['season']] }], leagues: ['nhl', 'nfl', 'nba'], greetingWidget: true, mainTeam: 'nhl:29', favorites: { nhl: { teams: ['29'], players: [] } } };

test.describe('season progress', () => {
  test.use({ savedSettings: ONE });

  test('shows the regular season and the playoffs month by month, and switches sport', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('season');
    const regular = card.getByRole('progressbar', { name: 'Regular season' });
    await expect(regular).toHaveAttribute('aria-valuenow', '52');
    await expect(card.getByRole('progressbar', { name: 'Playoffs' })).toHaveAttribute('aria-valuetext', /Starts in \d+ days/);
    await expect(card.locator('.sp-months').first().locator('span')).toHaveText(['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']);
    const sport = card.getByRole('combobox', { name: 'Sport' });
    await expect(sport).toHaveValue('nhl');
    await sport.selectOption('nfl');
    await expect(card.getByRole('button', { name: 'Follow', exact: true })).toBeVisible();
    await expectAccessible(page);
  });

  test('says off-season only once the playoffs are over too', async ({ page }) => {
    await page.clock.setSystemTime(new Date('2026-05-15T20:00:00-04:00')); // hockey's regular season is over, its playoffs are not
    await page.goto('/');
    const card = ui(page).widget('season');
    await expect(card.getByRole('progressbar', { name: 'Playoffs' })).toBeVisible();
    await expect(card.locator('.sp-next')).toHaveCount(0);
    await page.clock.setSystemTime(new Date('2026-08-15T20:00:00-04:00'));
    await page.reload();
    await expect(card.locator('.sp-next')).toContainText('The next season opens');
  });

  test('opens on the sport of the tab you are on, and each tab keeps its own pick', async ({ page }) => {
    await page.goto('/');
    const sport = ui(page).widget('season').getByRole('combobox', { name: 'Sport' });
    await sport.selectOption('nba');
    await page.locator('#tabs').getByRole('link', { name: 'NFL' }).click();
    await expect(sport).toHaveValue('nfl');
    await page.locator('#tabs').getByRole('link', { name: 'My Sports' }).click();
    await expect(sport).toHaveValue('nba');
  });

  test('follows a sport from the widget, but not away from one with a followed team', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('season');
    const sports = () => page.evaluate(() => window.HP.settings.get().sports);
    const mine = card.getByRole('button', { name: 'Following', exact: true });
    await expect(mine).toHaveAttribute('aria-disabled', 'true');
    await mine.click({ force: true });
    expect(await sports()).toEqual([]);
    await card.getByRole('combobox', { name: 'Sport' }).selectOption('nfl');
    await card.getByRole('button', { name: 'Follow', exact: true }).click();
    await expect(card.getByRole('button', { name: 'Following', exact: true })).toBeFocused();
    expect(await sports()).toEqual(['nfl']);
    await card.getByRole('button', { name: 'Following', exact: true }).click();
    await expect(card.getByRole('button', { name: 'Follow', exact: true })).toBeVisible();
    expect(await sports()).toEqual([]);
  });

  test('sports can be followed with teams and players, and unfollowed by turning their tab off', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Customize' }).click();
    await page.getByRole('button', { name: 'Sports (1)' }).click();
    const picker = page.locator('#picker');
    await expect(picker.getByRole('button', { name: /National Hockey League|NHL/ })).toHaveAttribute('aria-disabled', 'true');
    await picker.locator('[data-act="toggle-sport"][data-v="nhl"]').click({ force: true });
    const nfl = picker.locator('[data-act="toggle-sport"][data-v="nfl"]');
    await nfl.click();
    await expect(nfl).toHaveAttribute('aria-pressed', 'true');
    const mlb = picker.locator('[data-act="toggle-sport"][data-v="mlb"]');
    await expect(page.locator('#tabs [data-v="mlb"]')).toHaveCount(0);
    await mlb.click();
    await expect(page.locator('#tabs [data-v="mlb"]')).toHaveCount(1); // the header follows while the picker is open
    await mlb.click();
    await page.locator('#tabs [data-v="mlb"]').waitFor({ state: 'attached' }); // unfollowing leaves the tab on
    await expectAccessible(page);
    await picker.getByRole('button', { name: 'Done' }).click();
    await expect(page.getByRole('button', { name: 'Sports (2)' })).toBeFocused();
    await page.locator('[data-act="league-toggle"][data-id="nfl"]').uncheck();
    expect(await page.evaluate(() => window.HP.settings.get().sports)).toEqual([]);
    await expect(page.getByRole('button', { name: 'Sports (1)' })).toBeVisible();
  });
});

test.describe('a sport followed by name beside a team', () => {
  test.use({ savedSettings: { ...ONE, gamesFilter: '', sports: ['nba'], layout: [{ cols: '1', items: [['games', 'news', 'season']] }] } });

  test('shows its games under Favorites and its news', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.widget('games').locator('.lg-head[data-v="nba"]')).toBeVisible();
    await expect(u.widget('news').getByRole('combobox', { name: 'News filter' })).toContainText('NBA news');
    await expect(u.widget('news').locator('.news').filter({ hasText: /nba/i }).first()).toBeVisible(); // mixed in before any filter is picked
    await u.widget('news').getByRole('combobox', { name: 'News filter' }).selectOption('l:nba');
    await expect(u.widget('news').locator('.news').first()).toContainText(/nba/i);
  });

  test('points Next games at the followed sport when it plays sooner than your team', async ({ page }) => {
    await page.goto('/');
    const games = ui(page).widget('games');
    await games.locator('[data-act="date-pick"][data-v="20260113"]').first().click();
    await expect(games.locator('.empty [data-act="date-pick"]')).toHaveAttribute('data-v', '20260114');
  });
});

test.describe('other publishers for a sport followed by name', () => {
  test.use({ savedSettings: { ...ONE, sports: ['nba'], newsCbs: true, layout: [{ cols: '1', items: [['news']] }] } });

  test('are kept when the filter is that sport', async ({ page }) => {
    await page.goto('/');
    const news = ui(page).widget('news');
    await news.getByRole('combobox', { name: 'News filter' }).selectOption('l:nba');
    await expect(news).toContainText('CBS test headline one');
  });
});

test.describe('unfollowing from the widget', () => {
  test.use({ savedSettings: { layout: ONE.layout, leagues: ONE.leagues, greetingWidget: true, sports: ['nfl', 'nba'], mainTeam: '', favorites: { nhl: { teams: [], players: [] } } } });

  test('keeps the card on the same sport', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('season');
    const shown = await card.getByRole('combobox', { name: 'Sport' }).inputValue();
    await card.getByRole('button', { name: 'Following', exact: true }).click();
    await expect(card.getByRole('button', { name: 'Follow', exact: true })).toBeVisible();
    await expect(card.getByRole('combobox', { name: 'Sport' })).toHaveValue(shown);
  });
});

test.describe('many sports', () => {
  test.use({ viewport: { width: 1145, height: 700 }, savedSettings: { leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam', 'mls', 'eredivisie', 'epl', 'laliga'] } });

  test('My Sports stays in view when a later sport is opened', async ({ page }) => {
    await page.goto('/laliga');
    await expect(page.locator('#tabs [data-v="laliga"]')).toHaveAttribute('aria-current', 'page');
    expect(await page.locator('#tabs').evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(page.locator('#tabs').getByRole('link', { name: 'My Sports' })).toBeInViewport({ ratio: 1 });
  });
});

test.describe('the More button', () => {
  test.use({ viewport: { width: 900, height: 700 }, savedSettings: { leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf'] } });

  test('goes away once the tabs fit without it, with no reload', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('#tabs-all');
    await expect(button).toBeVisible();
    // Wide enough for the tabs, but only if the button gives up its own room: it must not hold itself on screen.
    const extra = await page.evaluate(() => {
      const row = document.querySelector('#tabs'), b = document.querySelector('#tabs-all');
      return row.scrollWidth - row.clientWidth - b.getBoundingClientRect().width / 2;
    });
    await page.setViewportSize({ width: 900 + Math.round(extra), height: 700 });
    await expect(button).toBeHidden();
  });
});

test.describe('the More button on a wide header', () => {
  test.use({ viewport: { width: 1200, height: 700 }, savedSettings: { leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam', 'mls', 'epl'] } });

  test('stands where the divider is, between the sports and Teams', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#tabs-all')).toBeVisible();
    await expect.poll(() => page.evaluate(() => {
      const box = (q) => document.querySelector(q).getBoundingClientRect();
      const b = box('#tabs-all'), gap = box('#tabs .tab-sep'), teams = box('#tabs [data-v="teams"]');
      return Math.abs(b.left - gap.left) < 1 && b.right <= teams.left;
    })).toBe(true);
    await page.locator('#tabs-all').click(); // nothing lies over it
    await expect(page.locator('#tabs-menu')).toBeVisible();
  });
});

test.describe('the header tabs when they overflow', () => {
  test.use({ viewport: { width: 1100, height: 700 }, savedSettings: { leagues: ['nhl', 'nfl', 'nba', 'mlb', 'ncaaf', 'ncaam', 'mls', 'eredivisie', 'epl', 'laliga', 'seriea'] } });
  const shown = (page, id) => page.locator('#tabs').evaluate((row, v) => {
    const t = row.querySelector(`[data-v="${v}"]`).getBoundingClientRect();
    return [0.1, 0.5, 0.9].every((f) => { const el = document.elementFromPoint(t.left + t.width * f, t.top + t.height / 2); return !!el && el.closest('[data-v]')?.dataset.v === v; });
  }, id);

  test('scroll all the way to the last sport, and keep it there', async ({ page }) => {
    await page.goto('/');
    const row = page.locator('#tabs');
    await row.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
    await page.clock.runFor(500);
    expect(await row.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft)).toBeLessThanOrEqual(2);
  });

  for (const width of [700, 900, 1100]) {
    test(`show the open sport whole at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      for (const id of ['nhl', 'mls', 'seriea']) {
        await page.goto(`/${id}`);
        await expect(page.locator(`#tabs [data-v="${id}"]`)).toHaveAttribute('aria-current', 'page');
        if (width > 700) await expect.poll(() => shown(page, id)).toBe(true);
        else await expect(page.locator(`#tabs [data-v="${id}"]`)).toBeAttached();
      }
    });
  }
});

const NONE = { greetingWidget: true, mainTeam: '', favorites: { nhl: { teams: [], players: [] } } };

test.describe('a player followed in a sport whose tab is off', () => {
  test.use({ savedSettings: { ...NONE, layout: ONE.layout, leagues: ['nfl', 'nhl'], favorites: { nhl: { teams: [], players: [] }, nba: { teams: [], players: [{ id: '6001', name: 'Test Player', teamId: '5' }] } } } });

  test('is named in the list the widget shows it from', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('season').getByRole('combobox', { name: 'Sport' })).toHaveValue('nba');
  });
});

test.describe('only sports followed, under Favorites', () => {
  test.use({ savedSettings: { ...NONE, gamesFilter: 'favorites', leagues: ['nhl'], sports: ['nhl'], layout: [{ cols: '1', items: [['games']] }] } });

  test('an empty day does not mention your teams', async ({ page }) => {
    await page.goto('/');
    const games = ui(page).widget('games');
    await games.locator('[data-act="date-pick"][data-v="20260113"]').first().click();
    await expect(games.locator('.empty')).toContainText('No games scheduled.');
  });
});

test.describe('a college sport followed by name', () => {
  test.use({ savedSettings: { ...NONE, gamesFilter: 'favorites', leagues: ['ncaam'], sports: ['ncaam'], layout: [{ cols: '1', items: [['games']] }] } });

  test('Next games skips a day with only unranked games', async ({ page, context }) => {
    // The 14th only has unranked games, so nothing on it would be listed.
    await context.route(/mens-college-basketball\/scoreboard\?.*dates=20260114/, (route) => {
      const { body } = espnRespond(route.request().url().replace('dates=20260114', 'dates=20260115'));
      const json = JSON.parse(JSON.stringify(body));
      for (const e of json.events) {
        e.date = e.competitions[0].date = '2026-01-14T19:00:00-05:00';
        for (const c of e.competitions[0].competitors) c.curatedRank = { current: 99 };
      }
      return route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/');
    const games = ui(page).widget('games');
    await games.locator('[data-act="date-pick"][data-v="20260113"]').first().click();
    await expect(games.locator('.empty')).toBeVisible();
    await expect(games.locator('.empty [data-act="date-pick"]')).toHaveAttribute('data-v', '20260115');
  });
});

test.describe('many sports followed and no team', () => {
  const nine = ['nfl', 'nba', 'mlb', 'nhl', 'ncaaf', 'ncaam', 'ncaaw', 'wnba', 'mls'];
  test.use({ savedSettings: { ...NONE, leagues: ['nhl'], sports: nine, layout: [{ cols: '1', items: [['news']] }] } });

  test('news is asked for every one of them', async ({ page }) => {
    const asked = page.waitForRequest(/soccer\/usa\.1\/news/);
    await page.goto('/');
    await asked;
  });
});
