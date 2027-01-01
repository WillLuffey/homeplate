import { test, expect, ui, expectAccessible } from './fixtures.mjs';

const NFL = { gamesFilter: 'all', view: 'nfl', standingsGroup: { nfl: 'playoffs' } };

/** A seven-team conference each way, as ESPN's standings give them. */
function standings() {
  const conf = (name, abbrs, base) => ({
    name,
    standings: { season: 2025, entries: abbrs.map((a, i) => ({
      team: { id: String(base + i), abbreviation: a, displayName: `${a} Team` },
      stats: [['wins', 12 - i], ['losses', 2 + i], ['playoffSeed', i + 1]].map(([n, v]) => ({ name: n, value: v, displayValue: String(v) })),
    })) },
  });
  return { children: [conf('American Football Conference', ['BUF', 'DEN', 'JAX', 'CIN', 'KC', 'PIT', 'NE'], 101), conf('National Football Conference', ['SF', 'CHI', 'NYG', 'CAR', 'DET', 'MIN', 'SEA'], 201)] };
}
const competitor = (homeAway, id, abbreviation, score) => ({ homeAway, score, team: { id: String(id), abbreviation, displayName: `${abbreviation} Team` } });
const event = (id, note, away, home, state) => ({
  id: String(id), date: '2026-01-11T18:00Z',
  competitions: [{ notes: [{ headline: note }], competitors: [away, home], status: { type: { state, shortDetail: state === 'post' ? 'Final' : '1/11 - 1:00 PM EST' } } }],
});

async function feeds(page, week1, week2 = []) {
  await page.route(/\/football\/nfl\/(standings|scoreboard\?seasontype=3)/, (route) => {
    const url = new URL(route.request().url());
    const body = url.pathname.endsWith('standings') ? standings() : { events: { 1: week1, 2: week2 }[url.searchParams.get('week')] || [] };
    return route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
  });
}
const card = (page) => ui(page).widget('standings');

test.describe('NFL playoff bracket', () => {
  test.use({ savedSettings: NFL });

  test('before the field is set, shows the first round the current seeds would make', async ({ page }) => {
    await feeds(page, [event(1, 'AFC Wild Card Playoffs', competitor('away', -2, 'TBD'), competitor('home', -1, 'TBD'), 'pre')]);
    await page.goto('/');
    await expect(card(page)).toContainText('If the season ended today');
    const first = card(page).locator('.br-round').first().locator('.br-game').first();
    await expect(first).toContainText(/7\s*NE[\s\S]*2\s*DEN/);
    await expect(card(page).locator('.br-round').first().locator('.br-game').last()).toContainText(/BUF[\s\S]*bye/);
    await expectAccessible(page, 'the projected bracket');
  });

  test('once the field is set, shows the games by round with seeds and scores', async ({ page }) => {
    await feeds(page, [event(2, 'AFC Wild Card Playoffs', competitor('away', 107, 'NE', '10'), competitor('home', 102, 'DEN', '24'), 'post')]);
    await page.goto('/');
    await expect(card(page).locator('h3')).toHaveText(['Wild Card']);
    await expect(card(page).locator('.br-team').first()).toContainText(/7[\s\S]*NE[\s\S]*10/);
    await expect(card(page).locator('.br-team.lost')).toContainText('NE');
    await expect(card(page).getByRole('button', { name: /AFC · Final/ })).toBeVisible();
    await expectAccessible(page, 'the bracket');
  });

  test.describe('spoiler-free', () => {
    test.use({ savedSettings: { ...NFL, hideScores: true } });

    test('a later round does not name who came through a hidden game', async ({ page }) => {
      await feeds(page, [event(3, 'AFC Wild Card Playoffs', competitor('away', 107, 'NE', '10'), competitor('home', 102, 'DEN', '24'), 'post')],
        [event(4, 'AFC Divisional Playoffs', competitor('away', 102, 'DEN', '0'), competitor('home', 101, 'BUF', '0'), 'pre')]);
      await page.goto('/');
      await card(page).getByRole('button', { name: 'Show standings' }).click();
      const later = card(page).locator('.br-round').nth(1);
      await expect(later).toContainText('BUF');
      await expect(later).toContainText('TBD');
      await expect(later).not.toContainText('DEN');
    });
  });

  test('says so when the playoff games cannot be read, and the table is still a choice away', async ({ page }) => {
    await feeds(page, []);
    await page.route(/seasontype=3/, (route) => route.fulfill({ status: 500, json: {}, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    await expect(card(page)).toContainText("The playoff bracket isn't available right now.");
    await page.locator('#st-group').selectOption('g:American Football Conference');
    await expect(card(page).locator('table.st')).toBeVisible();
  });
});

test.describe('College Football Playoff bracket', () => {
  test.use({ savedSettings: { gamesFilter: 'all', view: 'ncaaf', standingsGroup: { ncaaf: 'playoffs' } } });

  const ranked = (homeAway, id, abbreviation, score, rank) => ({ ...competitor(homeAway, id, abbreviation, score), curatedRank: { current: rank } });
  const conference = { name: 'Big 12 Conference', standings: { season: 2025, entries: [{ team: { id: '252', abbreviation: 'BYU', displayName: 'BYU Cougars' }, stats: [{ name: 'overall', type: 'total', value: 0, displayValue: '11-2', summary: '11-2' }] }] } };
  const playoff = (events) => (page) => page.route(/\/college-football\/(standings|scoreboard\?seasontype=3)/, (route) =>
    route.fulfill({ json: route.request().url().includes('standings') ? { children: [conference] } : { events }, headers: { 'access-control-allow-origin': '*' } }));

  test('shows the playoff games by round with their seeds, and no other bowl', async ({ page }) => {
    await playoff([
      event(11, 'College Football Playoff First Round Game', ranked('away', 84, 'IU', '21', 9), ranked('home', 252, 'BYU', '31', 8), 'post'),
      event(12, 'College Football Playoff Quarterfinal at the Chick-fil-A Peach Bowl', ranked('away', 252, 'BYU', '0', 8), ranked('home', 61, 'UGA', '0', 1), 'pre'),
      event(13, 'Frisco Bowl', ranked('away', 2335, 'LIB', '7', 99), ranked('home', 167, 'UNM', '9', 99), 'post'),
    ])(page);
    await page.goto('/');
    await expect(card(page).locator('h3')).toHaveText(['First Round', 'Quarterfinals']);
    await expect(card(page).locator('.br-team').first()).toContainText(/9[\s\S]*Indiana[\s\S]*21/);
    await expect(card(page)).toContainText('Chick-fil-A Peach Bowl');
    await expect(card(page)).not.toContainText('Frisco');
    await expectAccessible(page, 'the college bracket');
  });

  test('says when to expect it before the field is set', async ({ page }) => {
    await playoff([])(page);
    await page.goto('/');
    await expect(card(page)).toContainText('appears once the 12-team field is announced');
  });
});

const reply = (route, body) => route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });

test.describe('NCAA tournament bracket', () => {
  test.use({ savedSettings: { gamesFilter: 'all', view: 'ncaam', standingsGroup: { ncaam: 'playoffs' } } });

  const ranked = (homeAway, id, abbreviation, score, rank) => ({ ...competitor(homeAway, id, abbreviation, score), curatedRank: { current: rank } });
  const note = (x) => `NCAA Men's Basketball Championship - ${x}`;
  const conference = { name: 'Big 12 Conference', standings: { season: 2026, entries: [{ team: { id: '252', abbreviation: 'BYU', displayName: 'BYU Cougars' }, stats: [{ name: 'overall', type: 'total', value: 0, displayValue: '11-2', summary: '11-2' }] }] } };
  const tournament = (events) => (page) => page.route(/\/mens-college-basketball\/(standings|scoreboard\?seasontype=3)/, (route) =>
    reply(route, route.request().url().includes('standings') ? { children: [conference] } : { events }));
  const field = [
    event(21, note('East Region - 1st Round'), ranked('away', 2628, 'TCU', '66', 9), ranked('home', 194, 'OSU', '64', 8), 'post'),
    event(22, note('East Region - 1st Round'), ranked('away', 2561, 'SIE', '65', 16), ranked('home', 150, 'DUKE', '71', 1), 'post'),
    event(23, note('West Region - 1st Round'), ranked('away', 252, 'BYU', '0', 6), ranked('home', 12, 'ARIZ', '0', 11), 'pre'),
    event(24, note('Final Four'), ranked('away', -2, 'TBD', '0', 99), ranked('home', -1, 'TBD', '0', 99), 'pre'),
  ];

  test('shows one region at a time, in bracket order', async ({ page }) => {
    await tournament(field)(page);
    await page.goto('/');
    const region = card(page).getByRole('combobox', { name: 'Region' });
    await expect(region).toHaveValue('East Region');
    await expect(card(page).locator('.br-game').first()).toContainText(/16[\s\S]*Siena|1[\s\S]*Duke/);
    await expect(card(page).locator('.br-game').nth(1)).toContainText('Ohio State');
    await expectAccessible(page, 'the tournament bracket');
    await region.selectOption('West Region');
    await expect(card(page).locator('.br-team').first()).toContainText(/6[\s\S]*BYU/);
    await region.selectOption('Final Four');
    await expect(card(page)).toContainText('TBD');
  });

  test.describe('with a team followed', () => {
    test.use({ savedSettings: { gamesFilter: 'all', view: 'ncaam', standingsGroup: { ncaam: 'playoffs' }, favorites: { ncaam: { teams: ['252'], players: [] } } } });

    test('opens on that team\'s region, and remembers another pick', async ({ page }) => {
      await tournament(field)(page);
      await page.goto('/');
      const region = card(page).getByRole('combobox', { name: 'Region' });
      await expect(region).toHaveValue('West Region');
      await region.selectOption('East Region');
      await page.reload();
      await expect(region).toHaveValue('East Region');
    });
  });

  test('says when to expect it before the field is announced', async ({ page }) => {
    await tournament([event(25, note('1st Round'), competitor('away', -2, 'TBD'), competitor('home', -1, 'TBD'), 'pre')])(page);
    await page.goto('/');
    await expect(card(page)).toContainText('Selection Sunday');
  });
});

test.describe('playoff series', () => {
  test.use({ savedSettings: { gamesFilter: 'all', view: 'nhl', standingsGroup: { nhl: 'playoffs' } } });

  const conference = { name: 'Eastern Conference', standings: { season: 2026, entries: ['CAR', 'BUF'].map((a, i) => ({
    team: { id: String(7 - i * 5), abbreviation: a, displayName: `${a} Team` },
    stats: [['wins', 50 - i], ['playoffSeed', i + 1]].map(([n, v]) => ({ name: n, value: v, displayValue: String(v) })),
  })) } };
  const playoff = (id, date, round, away, home, state) => {
    const e = event(id, round, away, home, state);
    e.competitions[0].series = { type: 'playoff', totalCompetitions: 7 };
    return { ...e, date, season: { year: 2026, type: 3, slug: 'post-season' } };
  };
  const won = (homeAway, id, abbreviation, winner) => ({ ...competitor(homeAway, id, abbreviation, winner ? '4' : '1'), winner });
  const series = (page, events) => page.route(/\/hockey\/nhl\/(standings|scoreboard\?dates=2026\d\d&)/, (route) => {
    const url = route.request().url();
    return reply(route, url.includes('standings') ? { children: [conference] } : { events: url.includes('dates=202604') ? events : [] });
  });
  const games = [
    ...[1, 2, 3, 4].map((n) => playoff(30 + n, `2026-04-2${n}T23:00Z`, `East 1st Round - Game ${n}`, won('away', 14, 'OTT', false), won('home', 7, 'CAR', true), 'post')),
    playoff(40, '2026-05-02T23:00Z', 'East 2nd Round - Game 1', competitor('away', 2, 'BUF', '0'), competitor('home', 7, 'CAR', '0'), 'pre'),
  ];
  test.beforeEach(async ({ page }) => { await page.clock.setSystemTime(new Date('2026-04-30T16:00:00Z')); });

  test('shows each series by round, with wins and who took it', async ({ page }) => {
    await series(page, games);
    await page.goto('/');
    await expect(card(page).locator('h3')).toHaveText(['1st Round', '2nd Round']);
    const first = card(page).locator('.br-game').first();
    await expect(first.locator('.br-team').first()).toContainText(/1[\s\S]*CAR[\s\S]*4/);
    await expect(first.locator('.br-team.lost')).toContainText('OTT');
    await expect(first).toContainText('East · CAR wins 4–0');
    // Measured here too: whether axe sees a small target depends on the machine's fonts.
    for (const height of await card(page).locator('.br-game button').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) expect(height).toBeGreaterThanOrEqual(24);
    await expectAccessible(page, 'the playoff series');
  });

  test('a game in progress says Live, and a one-game round shows penalties', async ({ page }) => {
    const on = playoff(50, '2026-04-30T15:00Z', 'East 2nd Round - Game 1', competitor('away', 2, 'BUF', '1'), competitor('home', 7, 'CAR', '2'), 'in');
    const pens = playoff(51, '2026-04-29T23:00Z', 'East 1st Round - Game 1', { ...competitor('away', 14, 'OTT', '1'), shootoutScore: 3 }, { ...competitor('home', 7, 'CAR', '1'), shootoutScore: 4, winner: true }, 'post');
    pens.competitions[0].series.totalCompetitions = 1;
    await series(page, [pens, on]);
    await page.goto('/');
    const live = card(page).locator('.br-round').nth(1).locator('.br-when');
    await expect(live.locator('[data-live]')).toHaveText('Live');
    await expect(live).not.toContainText('<span');
    await expect(card(page).locator('.br-round').first()).toContainText(/CAR[\s\S]*1 \(4\)/);
  });

  test('a series still open says who leads and when the next game is', async ({ page }) => {
    const round = (id, date, n, away, home, state) => playoff(id, date, `East 1st Round - Game ${n}`, away, home, state);
    const waiting = playoff(74, '2026-05-03T23:00Z', 'East 2nd Round - Game 1', competitor('away', 2, 'BUF', '0'), competitor('home', 10, 'MTL', '0'), 'pre');
    waiting.competitions[0].series.totalCompetitions = 1;
    await series(page, [
      round(70, '2026-04-20T23:00Z', 1, won('away', 14, 'OTT', false), won('home', 7, 'CAR', true), 'post'),
      round(71, '2026-05-01T23:00Z', 2, competitor('away', 14, 'OTT', '0'), competitor('home', 7, 'CAR', '0'), 'pre'),
      round(72, '2026-04-21T23:00Z', 1, won('away', 1, 'BOS', false), won('home', 2, 'BUF', true), 'post'),
      round(73, '2026-04-23T23:00Z', 2, won('away', 2, 'BUF', false), won('home', 1, 'BOS', true), 'post'),
      waiting,
    ]);
    await page.goto('/');
    const first = card(page).locator('.br-round').first();
    await expect(first.locator('.br-game').filter({ hasText: 'CAR' })).toContainText(/East · CAR leads 1–0 · Next .*May 1/);
    await expect(first.locator('.br-game').filter({ hasText: 'BOS' })).toContainText('Tied 1–1');
    await expect(card(page).locator('.br-round').nth(1)).toContainText(/East · .*May 3/);
    await card(page).getByRole('button', { name: /full screen|expand/i }).first().click();
    await expect(page.locator('#wfull .br-game').first()).toContainText('Carolina Hurricanes');
  });

  test('says so before the postseason starts', async ({ page }) => {
    await series(page, []);
    await page.goto('/');
    await expect(card(page)).toContainText('appear here once the postseason starts');
  });

  test.describe('spoiler-free', () => {
    test.use({ savedSettings: { gamesFilter: 'all', view: 'nhl', standingsGroup: { nhl: 'playoffs' }, hideScores: true } });

    test('keeps the wins back and does not name who advanced', async ({ page }) => {
      await series(page, games);
      await page.goto('/');
      await card(page).getByRole('button', { name: 'Show standings' }).click();
      await expect(card(page)).not.toContainText('wins 4');
      const later = card(page).locator('.br-round').nth(1);
      await expect(later).toContainText('TBD');
      await expect(later).not.toContainText('CAR');
    });

    test('a later Play-In game does not name who lost the earlier one', async ({ page }) => {
      const playIn = (id, date, label, away, home, state) => ({ ...playoff(id, date, `NHL Play-In - East - ${label}`, away, home, state), season: { year: 2026, type: 5, slug: 'play-in' } });
      await series(page, [
        playIn(60, '2026-04-20T23:00Z', '7th Place vs 8th Place', won('away', 14, 'OTT', false), won('home', 7, 'CAR', true), 'post'),
        playIn(61, '2026-05-02T23:00Z', '8th Seed Game', competitor('away', 2, 'BUF', '0'), competitor('home', 14, 'OTT', '0'), 'pre'),
      ]);
      await page.goto('/');
      await card(page).getByRole('button', { name: 'Show standings' }).click();
      const last = card(page).locator('.br-game', { hasText: '8th Seed Game' });
      await expect(last).toContainText('TBD');
      await expect(last).not.toContainText('OTT');
      await expect(last.locator('.br-team').last()).toContainText('TBD'); // second, whatever its seed
    });
  });
});

test.describe('header and phone rows', () => {
  test('a wide screen keeps Teams and Players in view beside the sports', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    for (const name of ['Teams', 'Players']) await expect(page.locator('#tabs').getByRole('link', { name, exact: true })).toBeInViewport({ ratio: 0.99 }); // a fraction of a pixel short of 1 where fonts give fractional widths; the edges are compared below
    const strip = await page.locator('#tabs').boundingBox();
    const players = await page.locator('#tabs').getByRole('link', { name: 'Players', exact: true }).boundingBox();
    expect(players.x + players.width).toBeLessThanOrEqual(strip.x + strip.width + 1);
  });

  test('a phone uses short team names, and whole ones when there is room', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    const names = ui(page).widget('games').locator('.tm .nm');
    await expect(names.filter({ hasText: 'Blue Jackets' }).first()).toBeVisible();
    await expect(names.filter({ hasText: 'Columbus' })).toHaveCount(0);
    await page.setViewportSize({ width: 1000, height: 800 });
    await expect(names.filter({ hasText: 'Columbus Blue Jackets' }).first()).toBeVisible();
  });
});
