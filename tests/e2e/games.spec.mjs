import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { summary, espnRespond } from '../fixtures/espn.mjs';

/** A phone-width screen shows short team names (see gameRow). */
const narrowRows = (page) => page.viewportSize().width <= 480;

test.describe('games and the date strip', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the strip shows one week around today and marks it', async ({ page }) => {
    const days = ui(page).games.locator('[data-act="date-pick"]');
    await expect(days).toHaveCount(7); // 3 back + today + 3 ahead
    await expect(days.first()).toHaveAttribute('data-v', '20260112');
    await expect(days.last()).toHaveAttribute('data-v', '20260118');
    await expect(ui(page).games.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(ui(page).games.locator('[data-v="20260115"] .dot')).toBeVisible();
  });

  test('picking days and Today move between days', async ({ page }) => {
    const g = ui(page).games;
    const pick = (v) => g.locator(`[data-act="date-pick"][data-v="${v}"]`).click();
    await pick('20260116');
    await expect(g).toContainText('Tomorrow');
    await expect(g).toContainText('1 game');
    await expect(ui(page).gameRow('9008')).toContainText(narrowRows(page) ? 'Oilers' : 'Edmonton Oilers');
    await expect(ui(page).gameRow('9008')).toContainText('7:00 PM');

    await pick('20260114');
    await expect(g).toContainText('Yesterday');
    await expect(ui(page).gameRow('9003')).toContainText('Final');
    await expect(ui(page).gameRow('9003').locator('.started')).toContainText(/Started \d{1,2}:\d{2}/);
    await expect(ui(page).gameRow('9003').locator('.tm.lost')).toContainText(narrowRows(page) ? 'Rangers' : 'New York Rangers');

    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(g).toContainText('4 games');
  });

  test('picking a day with no games says so', async ({ page }) => {
    const g = ui(page).games;
    await g.locator('[data-act="date-pick"][data-v="20260117"]').click();
    await expect(g).toContainText('No games scheduled.');
    await expect(g).toContainText('0 games');
    await expect(g.locator('[data-v="20260117"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('the arrows move the week shown without picking a day, and Today brings it back', async ({ page }) => {
    const g = ui(page).games;
    const days = g.locator('[data-act="date-pick"]');
    const pressed = g.locator('.day[aria-pressed="true"]');
    const range = async (first, last) => {
      await expect(days).toHaveCount(7);
      await expect(days.first()).toHaveAttribute('data-v', first);
      await expect(days.last()).toHaveAttribute('data-v', last);
    };
    // Picking a day already shown doesn't move the week.
    await g.locator('[data-act="date-pick"][data-v="20260112"]').click();
    await range('20260112', '20260118');
    const games = await ui(page).gameIds();
    await g.getByRole('button', { name: 'Previous week' }).click();
    await range('20260105', '20260111');
    await expect(g.locator('.week-say')).toHaveText('January 5 to January 11'); // said to screen readers
    await expect(pressed).toHaveCount(0); // the picked day is off this week, so nothing is highlighted
    await expect(g).toContainText('January 12, 2026');
    expect(await ui(page).gameIds()).toEqual(games);
    await g.getByRole('button', { name: 'Next week' }).click();
    await expect(pressed).toHaveAttribute('data-v', '20260112');
    await g.getByRole('button', { name: 'Next week' }).click();
    await range('20260119', '20260125');
    // A live refresh leaves the week where the arrows put it.
    await page.clock.runFor(31000);
    await range('20260119', '20260125');
    await g.locator('[data-act="date-pick"][data-v="20260121"]').click();
    await expect(pressed).toHaveAttribute('data-v', '20260121');
    await expect(g).toContainText('January 21, 2026');
    await range('20260119', '20260125');
    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await range('20260112', '20260118');
    await expect(pressed).toHaveAttribute('data-v', '20260115');
  });

  test('a week without today is as tall as the one with it', async ({ page }) => {
    const strip = ui(page).games.locator('.day-strip');
    const height = async () => (await strip.boundingBox()).height;
    await expect(strip.locator('.dot')).toBeVisible();
    const before = await height();
    await ui(page).games.getByRole('button', { name: 'Previous week' }).click();
    await expect(strip.locator('.day-ghost')).toHaveCount(0);
    await expect(strip.locator('.dot')).toHaveCount(0);
    expect(await height()).toBeCloseTo(before, 1); // Firefox measures the same box a hair differently
  });

  test('a new week slides in, and the old one is cleared away', async ({ page }) => {
    const g = ui(page).games;
    await expect(g.locator('[data-act="date-pick"]')).toHaveCount(7);
    // Pressed twice in one go: the first slide is still running, and only one old week is left behind.
    const ghosts = await page.evaluate(() => {
      const press = () => document.querySelector('[data-act="date-next"]').click();
      press(); press();
      return document.querySelectorAll('.day-ghost').length;
    });
    expect(ghosts).toBe(1);
    await expect(g.locator('.day-ghost')).toHaveCount(0);
    await expect(g.locator('.day-win')).not.toHaveClass(/sliding/);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await g.getByRole('button', { name: 'Previous week' }).click();
    expect(await g.locator('.day-ghost').count()).toBe(0);
    await expect(g.locator('[data-act="date-pick"]').first()).toHaveAttribute('data-v', '20260119');
  });

  test('a day that fails to load keeps the strip, so you can step back off it', async ({ page }) => {
    const g = ui(page).games;
    await expect(g.locator('.game').first()).toBeVisible();
    await page.route('**/scoreboard**', (r) => r.fulfill({ status: 500, body: '' }));
    await g.getByRole('button', { name: 'Previous week' }).click();
    await g.locator('.day[data-v="20260105"]').click(); // a day nothing has fetched yet
    await expect(g.locator('.err')).toBeVisible();
    await expect(g.locator('.day')).toHaveCount(7);
    await g.getByRole('button', { name: 'Today', exact: true }).click();
    await expect(g.locator('[data-v="20260115"]')).toHaveAttribute('aria-pressed', 'true');
  });

  test('a score that changes is highlighted', async ({ page }) => {
    const row = ui(page).gameRow('9005');
    await expect(row).toBeVisible();
    await expect(row.locator('.sc.scored')).toHaveCount(0);
    await page.route('**/scoreboard**', (route) => {
      const { status, body } = espnRespond(route.request().url());
      (body.events || []).filter((e) => e.id === '9005').forEach((e) => { e.competitions[0].competitors.find((c) => c.homeAway === 'home').score = '5'; });
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await expect(async () => {
      await page.clock.runFor(31000);
      await expect(row.locator('.sc.scored')).toHaveText('5', { timeout: 500 });
    }).toPass();
    // The redraw that follows a score change keeps it, and it ends on a later one.
    await page.clock.runFor(1000);
    await expect(row.locator('.sc.scored')).toHaveText('5');
    await page.clock.runFor(31000);
    await expect(row.locator('.sc.scored')).toHaveCount(0);
  });

  test('a new day leaves a week reached with the arrows where it is', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-01-15T23:58:00-05:00') });
    await page.route('**/scoreboard**', (r) => r.fulfill({ json: { events: [] }, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Next week' }).click();
    await g.getByRole('button', { name: 'Next week' }).click();
    await page.clock.runFor(180000);
    await expect(g).toContainText('January 16, 2026');
    await expect(g.locator('[data-act="date-pick"]').first()).toHaveAttribute('data-v', '20260126');
  });

  test('keyboard focus stays in the strip through a picked day and a live refresh', async ({ page }) => {
    const g = ui(page).games;
    const friday = g.locator('[data-act="date-pick"][data-v="20260116"]');
    await friday.focus();
    await page.keyboard.press('Enter');
    await expect(friday).toHaveAttribute('aria-pressed', 'true');
    await expect(friday).toBeFocused();
    await g.locator('[data-act="date-pick"][data-v="20260115"]').click();
    const next = g.getByRole('button', { name: 'Next week' });
    await next.focus();
    const old = await next.elementHandle();
    await expect(async () => {
      await page.clock.runFor(31000);
      expect(await old.evaluate((el) => el.isConnected)).toBe(false);
    }).toPass();
    await expect(next).toBeFocused();
  });

  test('the Favorites filter shows only favorite teams', async ({ page }) => {
    const g = ui(page).games;
    await g.getByRole('button', { name: 'Favorites', exact: true }).click();
    await expect(g.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(g.locator('.game')).toHaveCount(1);
    await expect(g).toContainText('1 game');
    // Jan 19 is just past the week on screen.
    await g.locator('[data-act="date-pick"][data-v="20260112"]').click();
    await g.getByRole('button', { name: 'Next week' }).click();
    await g.locator('[data-act="date-pick"][data-v="20260119"]').click();
    await expect(g).toContainText('None of your teams play this day.');

    // The choice is remembered after a reload.
    await page.reload();
    await expect(ui(page).games.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('game details', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('a finished game shows scoring, three stars, and an ESPN link', async ({ page }) => {
    const row = ui(page).gameRow('9004');
    await row.getByRole('button').first().click();
    await expect(row.locator('.game-main')).toHaveAttribute('aria-expanded', 'true');
    const detail = row.locator('.detail');
    await expect(detail).toContainText('Scoring');
    await expect(detail.locator('.goal')).toHaveCount(5);
    // Audit from the top: opening a game can leave buttons half under the sticky top bar, which reads as too small to tap.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectAccessible(page, 'a game with its details open');
    await expect(detail).toContainText('1st Period 10:00');
    // Line score with overtime and shootout columns.
    await expect(detail.locator('table.ls thead th')).toHaveText(['Team', '1', '2', '3', 'OT', 'SO', 'T']) // "Team" is for screen readers only;
    await expect(detail.locator('table.ls tbody tr').nth(1)).toHaveText('TOR011013');
    await expect(detail).toContainText('Three stars');
    await expect(detail).toContainText('Star Player');
    await expect(detail).toContainText('Season series: Series tied 1-1');
    await expect(detail.getByRole('link', { name: /Watch highlights on ESPN/ })).toHaveAttribute('href', 'https://www.espn.com/video/clip/_/id/9004/game-highlights');
    await expect(detail.getByRole('link', { name: /Full game page on ESPN/ })).toHaveAttribute('href', 'https://www.espn.com/nhl/game/_/gameId/9004');

    await row.locator('.game-main').click();
    await expect(row.locator('.detail')).toHaveCount(0);
  });

  test('an upcoming game shows venue, TV, odds and probable starters', async ({ page }) => {
    const row = ui(page).gameRow('9007');
    await row.locator('.game-main').click();
    const detail = row.locator('.detail');
    await expect(detail).toContainText('Oilers Arena, Testville');
    await expect(detail).toContainText('ESPN+');
    await expect(detail).toContainText('Line: EDM -150 · O/U 6.5');
    await expect(detail).toContainText('Probable starters');
    await expect(detail).toContainText('NYR: NYR Goalie');
  });

  test('a live game shows goals so far and team leaders', async ({ page }) => {
    const row = ui(page).gameRow('9005');
    await row.locator('.game-main').click();
    const detail = row.locator('.detail');
    await expect(detail.locator('.goal')).toHaveCount(3);
    await expect(detail).toContainText('CBJ leaders');
    await expect(detail).toContainText('PIT leaders');
  });

  test('a live goal is named, counted and linked to its clip, on the card and the game page', async ({ page }) => {
    const goal = (at) => ({ scoringPlay: true, wallclock: at, team: { id: '29' }, period: { number: 1, displayValue: '1st Period' }, clock: { displayValue: '5:00' }, awayScore: 0, homeScore: 1, text: 'Goal', participants: [{ type: 'scorer', athlete: { id: '5001', displayName: 'Sam Skater' } }, { type: 'assister', athlete: { displayName: 'Wes Winger' } }] });
    const clip = { headline: 'Sam Skater scores goal', originalPublishDate: '2026-01-16T00:36:00Z', links: { web: { href: 'https://www.espn.com/video/clip/_/id/1/x' } } };
    await page.route(/summary\?event=9005/, async (route) => route.fulfill({ json: { ...summary('9005'), plays: [goal('2026-01-16T00:10:00Z'), goal('2026-01-16T00:30:00Z')], videos: [clip] }, headers: { 'access-control-allow-origin': '*' } }));
    const row = ui(page).gameRow('9005');
    await row.locator('.game-main').click();
    const goals = row.locator('.goal');
    await expect(goals).toHaveText([/Sam Skater \(1\).*Assists: Wes Winger/, /Sam Skater \(2\)/]);
    await expect(goals.nth(1).getByRole('link', { name: 'Watch goal on ESPN ↗: Sam Skater (2)' })).toHaveAttribute('href', clip.links.web.href);
    await expect(goals.first().getByRole('link')).toHaveCount(0);
    await expectAccessible(page, 'a live game with goal clips');
    await row.getByRole('button', { name: 'Full game view ›' }).click();
    const card = page.locator('#detail').getByRole('region', { name: 'Scoring', exact: true });
    await expect(card.locator('.goal')).toHaveText([/Sam Skater \(1\)/, /Sam Skater \(2\)/]);
    await expect(card.getByRole('link')).toHaveCount(1);
    await expectAccessible(page, 'a live game page with goal clips', '#detail');
  });

  test('a clip posted after the final whistle still shows up on the open game page', async ({ page }) => {
    const videos = [];
    const plays = [{ scoringPlay: true, wallclock: '2026-01-16T01:25:00Z', team: { id: '29' }, period: { number: 3 }, awayScore: 1, homeScore: 4, participants: [{ type: 'scorer', athlete: { id: '5001', displayName: 'Sam Skater' } }] }];
    await page.route(/summary\?event=9002/, async (route) => route.fulfill({ json: { ...summary('9002'), plays, videos }, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/#/game/nhl/9002');
    const card = page.locator('#detail').getByRole('region', { name: 'Scoring', exact: true });
    await expect(card).toContainText('Sam Skater (1)');
    await expect(card.getByRole('link')).toHaveCount(0);
    videos.push({ headline: 'Sam Skater scores goal', originalPublishDate: '2026-01-16T01:31:00Z', links: { web: { href: 'https://www.espn.com/video/clip/_/id/1/x' } } });
    await page.clock.runFor(31000);
    await expect(card.getByRole('link')).toHaveCount(1);
  });

  test('details stay open when the games list refreshes', async ({ page }) => {
    const row = ui(page).gameRow('9004');
    await row.locator('.game-main').click();
    await expect(row.locator('.goal')).toHaveCount(5);
    await ui(page).games.getByRole('button', { name: 'All', exact: true }).click();
    await expect(ui(page).gameRow('9004').locator('.goal')).toHaveCount(5);
  });
});

test.describe('where to watch', () => {
  // Network names as ESPN lists them, and the official page each should link to.
  const CASES = [
    ['ESPN+', 'https://plus.espn.com/'],
    ['ESPN Unlimited', 'https://plus.espn.com/'],
    ['ESPN', 'https://www.espn.com/watch/'],
    ['ESPN2', 'https://www.espn.com/watch/'],
    ['ESPNU', 'https://www.espn.com/watch/'],
    ['SEC Network', 'https://www.espn.com/watch/'],
    ['ACCN', 'https://www.espn.com/watch/'],
    ['ABC', 'https://www.espn.com/watch/'],
    ['Prime Video', 'https://www.amazon.com/primevideo'],
    ['Peacock', 'https://www.peacocktv.com/sports'],
    ['NBC', 'https://www.nbcsports.com/watch'],
    ['USA Net', 'https://www.nbcsports.com/watch'],
    ['FOX', 'https://www.foxsports.com/live'],
    ['FS1', 'https://www.foxsports.com/live'],
    ['BTN', 'https://www.foxsports.com/live'],
    ['CBS', 'https://www.paramountplus.com/'],
    ['Paramount+', 'https://www.paramountplus.com/'],
    ['TNT', 'https://www.max.com/sports'],
    ['truTV', 'https://www.max.com/sports'],
    ['HBO Max', 'https://www.max.com/sports'],
    ['Apple TV', 'https://tv.apple.com/'],
    ['MLS Season Pass', 'https://tv.apple.com/'],
    ['Netflix', 'https://www.netflix.com/'],
    ['YouTube TV', 'https://tv.youtube.com/'],
    ['NFL Network', 'https://www.nfl.com/plus/'],
    ['NBA TV', 'https://www.nba.com/watch'],
    ['NBA League Pass', 'https://www.nba.com/watch'],
    ['MLB.TV', 'https://www.mlb.com/tv'],
    ['MLB Network', 'https://www.mlb.com/tv'],
    ['NHL Network', 'https://www.nhl.com/info/how-to-watch'],
    ['FanDuel Sports Network Ohio', 'https://www.fanduelsportsnetwork.com/'],
    ['Sportsnet', 'https://www.sportsnet.ca/'],
    ['Sportsnet Ontario', 'https://www.sportsnet.ca/'],
    ['TSN2', 'https://www.tsn.ca/live'],
    ['ION', 'https://www.wnba.com/watch'],
    ['WNBA League Pass', 'https://www.wnba.com/watch'],
    // Local and unknown channels get no link.
    ['KSNV', ''],
    ['Marquee Sports Network', ''],
    ['MSG', ''],
    ['', ''],
  ];

  test('each network links to its official watch page', async ({ page }) => {
    await page.goto('/');
    const got = await page.evaluate((names) => names.map((n) => window.HP.watchUrl(n)), CASES.map(([n]) => n));
    expect(Object.fromEntries(CASES.map(([n], i) => [n, got[i]]))).toEqual(Object.fromEntries(CASES));
  });

  test('ESPN+ on a live game links to that game, and on other games to ESPN+', async ({ page }) => {
    await page.goto('/');
    const espnPlus = async (id) => {
      const row = ui(page).gameRow(id);
      await row.locator('.game-main').click();
      return row.locator('.detail a.watch', { hasText: 'ESPN+' });
    };
    await expect(await espnPlus('9005')).toHaveAttribute('href', 'https://www.espn.com/nhl/game/_/gameId/9005');
    await expect(await espnPlus('9007')).toHaveAttribute('href', 'https://plus.espn.com/');
  });
});

test.describe('where to watch with scores hidden', () => {
  test.use({ savedSettings: { hideScores: true } });

  test('ESPN+ keeps its own page until the score is revealed, since the game page shows it', async ({ page }) => {
    await page.goto('/');
    const row = ui(page).gameRow('9005');
    await row.locator('.game-main').click();
    const link = row.locator('.detail a.watch', { hasText: 'ESPN+' });
    await expect(link).toHaveAttribute('href', 'https://plus.espn.com/');
    await row.getByRole('button', { name: 'Reveal score & details' }).click();
    await expect(link).toHaveAttribute('href', 'https://www.espn.com/nhl/game/_/gameId/9005');
  });
});

test.describe('quick filters', () => {
  test.use({ savedSettings: { gamesFilter: '', favorites: { nhl: { teams: ['13'], players: [] }, nba: { teams: ['2'], players: [] } }, leagues: ['nhl', 'nba'] } });

  test('Games starts on Favorites on My Sports, and each sport can be switched off from the chips', async ({ page }) => {
    await page.goto('/');
    const g = ui(page).games;
    await expect(g.getByRole('button', { name: 'Favorites', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await g.getByRole('button', { name: 'All', exact: true }).click();
    await expect(g.locator('.lg-head')).toHaveText([/NBA/, /NHL/]);
    const nba = g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' });
    await nba.click();
    await expect(nba).toHaveAttribute('aria-pressed', 'false');
    await expect(ui(page).gameRow('9101', 'nba')).toHaveCount(0);
    await expect(ui(page).gameRow('9007')).toBeVisible();
    // The last sport left on cannot be switched off, and the choice survives a reload.
    await g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NHL' }).click();
    await expect(g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NHL' })).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(g.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' })).toHaveAttribute('aria-pressed', 'false');
  });

  test('My Sports has the same quick filters', async ({ page }) => {
    await page.goto('/');
    const m = ui(page).widget('myteams');
    await expect(m.locator('.hero')).toHaveCount(2);
    await m.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' }).click();
    await expect(m.locator('.hero')).toHaveCount(1);
    await expect(m.locator('.hero')).toContainText('New York Rangers');
    await m.getByRole('group', { name: 'Sports shown' }).getByRole('button', { name: 'NBA' }).click();
    await expect(m.locator('.hero')).toHaveCount(2);
  });
});

test.describe('My teams filters on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, savedSettings: { favorites: { nhl: { teams: ['29', '6', '13'], players: [] }, nba: { teams: ['2'], players: [] } }, leagues: ['nhl', 'nba'] } });

  test('the sport chips and style switch share one slim row, with 44px tap areas', async ({ page }) => {
    await page.goto('/');
    const m = ui(page).widget('myteams');
    const chip = await m.getByRole('button', { name: 'NHL', exact: true }).boundingBox();
    const list = m.getByRole('button', { name: 'Compact list' });
    const box = await list.boundingBox();
    expect(Math.abs(chip.y - box.y)).toBeLessThanOrEqual(1);
    expect((await m.locator('.hero-bar').boundingBox()).height).toBeLessThanOrEqual(36);
    // A tap just above or below what is drawn still lands on the button.
    for (const name of ['NHL', 'Compact list']) {
      const b = m.getByRole('button', { name, exact: true });
      const hits = await b.evaluate((el) => { const r = el.getBoundingClientRect(); const x = r.x + r.width / 2; return [r.y - 4, r.bottom + 4].map((y) => document.elementFromPoint(x, y) === el); });
      expect(hits, name).toEqual([true, true]);
    }
    await list.click();
    await expect(m.locator('.hero')).toHaveCount(0);
  });
});
