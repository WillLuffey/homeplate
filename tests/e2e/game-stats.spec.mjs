/* Hockey's team stat bars, the shots, plus/minus and penalty minutes leaders, and the square buttons in the top right of pages. */
import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

/** Serve a fake ESPN answer after `change` has had its way with it. */
const rewrite = (page, url, change) => page.route(url, (route) => {
  const { status, body } = espnRespond(route.request().url());
  change(body);
  return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
});
const stats = (list) => list.map(([label, value]) => ({ label, displayValue: value }));

test('a live hockey game joins paired stats, draws bars and lists shots, plus/minus and penalty minutes leaders', async ({ page }) => {
  await rewrite(page, /\/summary\?event=9005/, (body) => {
    const side = [
      [['Hits', '20'], ['Total Penalties', '4'], ['Penalty Minutes', '11'], ['Power Play Goals', '1'], ['Power Play Opportunities', '2'], ['Power Play Percentage', '50.0'], ['Faceoffs Won', '22'], ['Faceoff Win Percent', '43.1'], ['Shootout Goals', '0'], ['Shots', '19']],
      [['Hits', '10'], ['Total Penalties', '1'], ['Penalty Minutes', '2'], ['Power Play Goals', '0'], ['Power Play Opportunities', '4'], ['Power Play Percentage', '0.0'], ['Faceoffs Won', '29'], ['Faceoff Win Percent', '56.9'], ['Shootout Goals', '0'], ['Shots', '30']],
    ];
    body.boxscore.teams.forEach((t, i) => { t.statistics = stats(side[i]); });
    body.boxscore.players.forEach((t, i) => {
      const who = (n, pm, pim, s) => ({ athlete: { id: `${i}${n}`, displayName: `Skater ${i}${n}`, shortName: `S ${n}` }, stats: [pm, pim, s] });
      t.statistics = [{ name: 'forwards', labels: ['+/-', 'PIM', 'S'], athletes: i ? [who(1, '-1', '0', '6'), who(2, '-2', '0', '3')] : [who(1, '+2', '4', '2'), who(2, '+2', '7', '5')] }];
    });
  });
  await page.goto('/#/game/nhl/9005');
  const d = page.locator('#detail');
  const cmp = d.getByRole('table', { name: 'Team stats' });
  // Headline numbers first; a pair becomes one row; a shootout nobody had is left out.
  await expect(cmp.locator('tbody th')).toHaveText(['Shots', 'Faceoffs won', 'Power play', 'Penalty minutes', 'Hits']);
  await expect(cmp.locator('tr', { hasText: 'Power play' }).locator('td').first()).toHaveText('1/2');
  await expect(cmp.locator('tr', { hasText: 'Faceoffs won' }).locator('td').first()).toHaveText('2243%');
  await expect(cmp.locator('tr', { hasText: 'Penalty minutes' }).locator('td').nth(1)).toHaveText('21 penalty');
  await expect(cmp.locator('tr', { hasText: 'Penalty minutes' }).locator('td').nth(1).locator('b')).toHaveText('2');
  const shots = cmp.locator('tr', { hasText: 'Shots' }).locator('.dt-tale > i > i');
  await expect(shots.nth(0)).toHaveAttribute('style', /width:63.3%/);
  await expect(shots.nth(0)).toHaveClass('behind');
  await expect(shots.nth(1)).toHaveAttribute('style', /width:100%/);

  const lead = d.getByRole('region', { name: 'Game leaders' });
  await expect(lead.locator('.dt-col').first()).toContainText('Plus/Minus · 2 tied');
  await expect(lead.locator('.dt-col').first()).toContainText('+2');
  await expect(lead.locator('.dt-col').first().locator('.dt-ld', { hasText: 'Penalty minutes' })).toContainText('Skater 02');
  const shooter = (i) => lead.locator('.dt-col').nth(i).locator('.dt-ld', { hasText: 'Shots on goal' });
  await expect(shooter(0)).toHaveText('Shots on goalSkater 025');
  await expect(shooter(1)).toHaveText('Shots on goalSkater 116');
  // Nobody on the other side is above zero in penalty minutes, so it gets no line for them.
  await expect(lead.locator('.dt-col').nth(1)).not.toContainText('Penalty minutes');
  await expectAccessible(page, 'the game page with stat bars', '#detail');
});

const extraLeaders = (body) => {
  const cat = (name, displayName, value) => ({ name, displayName, leaders: [{ displayValue: value, value: Number(value), athlete: { id: '5001', displayName: 'Sam Skater' } }] });
  body.leaders.categories.push(cat('plusMinus', 'Plus/Minus Rating', '17'), cat('avgGoalsAgainst', 'Goals Against Average', '2.37'), cat('penaltyMinutes', 'Penalty Minutes', '84'), cat('savePct', 'Save Percentage', '.920'), cat('wins', 'Wins', '13'));
};

test('before a hockey game, season shots, plus/minus and penalty minutes leaders arrive for both teams', async ({ page }) => {
  await rewrite(page, /\/leaders\?.*team=/, extraLeaders);
  await rewrite(page, /\/summary\?event=9008/, (body) => {
    body.leaders = [];
    body.boxscore.teams = body.header.competitions[0].competitors.map((c, i) => ({ team: { id: c.team.id }, statistics: stats([['Goals Against Average', i ? '3.29' : '3.22'], ['Penalty Minutes', '300'], ['Goals For per Game', '2.69']]) }));
  });
  await page.goto('/#/game/nhl/9008');
  const d = page.locator('#detail');
  const cmp = d.getByRole('table', { name: 'Team stats' });
  await expect(cmp.locator('tbody th')).toHaveText(['Goals For per Game', 'Goals Against Average', 'Penalty Minutes']);
  // Fewer goals against is the better number.
  await expect(cmp.locator('tr', { hasText: 'Goals Against' }).locator('b')).toHaveText('3.22');
  const lead = d.getByRole('region', { name: 'Game leaders' });
  await expect(lead.locator('.dt-col')).toHaveCount(2);
  await expect(lead.locator('.dt-ld', { hasText: 'Shots on goal' })).toHaveText(['Shots on goalBusy Shooter133', 'Shots on goalBusy Shooter133']);
  await expect(lead).toContainText('+17');
  await expect(lead.locator('.dt-ld', { hasText: 'Penalty minutes' }).first()).toContainText('84');
});

test('before a hockey game, shots that fail to load leave the other season leaders', async ({ page }) => {
  await rewrite(page, /\/leaders\?.*team=/, extraLeaders);
  await page.route(/\/athletes\/statistics/, (route) => route.fulfill({ status: 500, body: '', headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/#/game/nhl/9008');
  const lead = page.locator('#detail').getByRole('region', { name: 'Game leaders' });
  await expect(lead).toContainText('+17');
  await expect(lead).not.toContainText('Shots on goal');
});

test('a hockey team page lists penalty minutes beside plus/minus', async ({ page }) => {
  await rewrite(page, /\/leaders\?.*team=/, extraLeaders);
  await page.goto('/#/team/nhl/29');
  const lead = page.locator('#detail').getByRole('region', { name: 'Team leaders' });
  await expect(lead.locator('h3')).toHaveText(['Goals', 'Assists', 'Plus/Minus Rating', 'Penalty Minutes', 'Goals Against Average', 'Save Percentage']);
  await lead.getByRole('button', { name: 'Show all 7 categories' }).click();
  await expect(lead.locator('h3')).toHaveCount(7);
});

test('the buttons in the top right are square icon buttons with names', async ({ page }) => {
  const square = async (btn) => {
    await expect(btn).toHaveClass(/icon-btn/);
    const box = await btn.boundingBox();
    expect(Math.abs(box.width - box.height)).toBeLessThan(1);
  };
  await page.goto('/#/team/nhl/29');
  const bar = page.locator('#detail .dt-bar-r');
  await expect(bar.locator('.pill-btn')).toHaveCount(0);
  await square(bar.getByRole('button', { name: /^Follow(ing)?$/ }));

  await page.goto('/#/player/nhl/5001');
  await square(bar.getByRole('button', { name: 'Follow', exact: true }));
  await bar.getByRole('button', { name: 'Follow', exact: true }).click();
  await expect(bar.getByRole('button', { name: 'Following', exact: true })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/');
  const games = ui(page).games;
  // Today stays a word, since its picture would look like the calendar's, and stands level with its neighbor.
  const today = games.getByRole('button', { name: 'Today', exact: true });
  await expect(today).toHaveText('Today');
  const [a, b] = [await today.boundingBox(), await games.getByRole('button', { name: 'Pick a date from a calendar' }).boundingBox()];
  expect([a.y, a.height]).toEqual([b.y, b.height]);
  const seg = await games.locator('[data-head] .seg').boundingBox();
  expect([seg.y, seg.height]).toEqual([b.y, b.height]);
  await expect(page.locator('[data-head] .pill-btn:not(.sport-chips .pill-btn)')).toHaveCount(0);
});

test('the Teams page reads west to east: Western divisions come before Eastern ones', async ({ page }) => {
  await page.goto('/teams');
  await page.getByRole('tab', { name: /^NHL( ★\d+)?$/ }).last().click();
  await expect(page.locator('#browse-res .browse-group h3')).toHaveText(['Western · Central', 'Western · Pacific', 'Eastern · Atlantic', 'Eastern · Metropolitan']);
});

const headings = async (page, tab) => {
  await page.getByRole('tab', { name: new RegExp(`^${tab}( ★\\d+)?$`) }).last().click();
  await expect(page.locator(`#browse-res .browse-group h3`).first()).toBeVisible();
  return page.locator('#browse-res .browse-group h3').allTextContents();
};

test('Western comes first for MLS too, and college conferences stay alphabetical', async ({ page }) => {
  await page.goto('/teams');
  expect((await headings(page, 'MLS')).slice(0, 2)).toEqual(['Western Conference', 'Eastern Conference']);
  const football = await headings(page, 'NCAAF');
  expect(football.indexOf('Sun Belt - West')).toBe(football.indexOf('Sun Belt - East') - 1);
  const hoops = await headings(page, 'NCAAM');
  expect(hoops.indexOf('Big 12')).toBeLessThan(hoops.indexOf('Big East'));
  expect(hoops.indexOf('Big Sky')).toBeLessThan(hoops.indexOf('Big South'));
});

test('at any width of two columns or more, no Western group sits under or right of an Eastern one', async ({ page }) => {
  await page.goto('/teams');
  for (const width of [700, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const league of ['NHL', 'NBA', 'NFL', 'MLB']) {
      await headings(page, league);
      const boxes = await page.locator('#browse-res .browse-group').evaluateAll((list) => list.map((el) => {
        const name = el.querySelector('h3').textContent, r = el.getBoundingClientRect();
        return { name, west: /\bWest(ern)?\b/.test(name), east: /\bEast(ern)?\b/.test(name), x: r.x, y: r.y };
      }));
      // No Western card is level with and right of an Eastern one.
      const wrong = boxes.filter((w) => w.west && boxes.some((e) => e.east && e.y === w.y && e.x < w.x)).map((w) => w.name);
      expect(wrong, `${league} at ${width}`).toEqual([]);
    }
  }
});

test('a player with no picture gets the silhouette on a team page', async ({ page }) => {
  await rewrite(page, /\/teams\/29\/roster/, (body) => { const strip = (a) => { delete a.headshot; (a.items || []).forEach(strip); }; (body.athletes || []).forEach(strip); });
  await page.goto('/#/team/nhl/29');
  const blank = page.locator('#detail').getByRole('region', { name: 'Roster' }).locator('span.avatar').first();
  await expect(blank).toBeVisible();
  expect(await blank.evaluate((el) => getComputedStyle(el, '::after').maskImage)).toContain('data:image/svg+xml');
});

test('the calendar fills its width with day buttons, showing team logos when there is room', async ({ page }) => {
  await page.goto('/');
  const games = ui(page).games;
  await games.getByRole('button', { name: 'Pick a date from a calendar' }).click();
  const cal = games.locator('.cal-pop');
  const day = cal.locator('.cal-day.has').first();
  await expect(day).toBeVisible();
  const [wide, cell] = [await cal.boundingBox(), await day.boundingBox()];
  expect(cell.height).toBeGreaterThanOrEqual(44);
  expect(cell.width).toBeGreaterThan(wide.width / 8);
  if (wide.width >= 600) await expect(day.locator('.cal-logos')).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(day.locator('.cal-dot')).toBeVisible();
  await expect(day.locator('.cal-logos')).toBeHidden();
});
