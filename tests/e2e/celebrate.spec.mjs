import { test, expect, ui, expectAccessible, syncToStream } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

// The fake feed has Penguins at Blue Jackets live, 1-2.
const FOLLOW = { leagues: ['nhl'], favorites: { nhl: { teams: ['29'], players: [] } }, mainTeam: 'nhl:29' };
const API = /^https:\/\/site(\.web)?\.api\.espn\.com\/.*scoreboard/;

async function score(page, ha, value) {
  await page.route(API, (route) => {
    const { status, body } = espnRespond(route.request().url());
    (body.events || []).filter((e) => e.id === '9005').forEach((e) => { e.competitions[0].competitors.find((c) => c.homeAway === ha).score = value; });
    return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
  });
}
// A poll that reads the play by play gives it 2.5 s, so the clock moves in small steps and lets the answer arrive.
const until = (page, check) => expect(async () => { await page.clock.runFor(1000); await check(); }).toPass({ intervals: [100] });
/** Put up the card for a goal in the fake feed's live game, whatever is open at the time, and click through it. */
async function openFromCard(page) {
  await page.waitForFunction(() => !!window.HP.fx);
  await page.evaluate(() => {
    const team = (id, score) => ({ ...window.HP.leagues.nhl.teamById(id), score });
    const game = { id: '9005', league: 'nhl', away: team('16', 1), home: team('29', 3) };
    window.HP.fx.celebrate([window.HP.fx.celebration({ type: 'score', side: 'home', points: 1 }, game, window.HP.leagues.nhl, () => true)]);
  });
  const open = page.getByRole('button', { name: 'Open the game' });
  await expect(open).toBeVisible();
  await open.click({ force: true });
  await expect(page.locator('#detail')).toBeVisible();
}
const ready = async (page) => {
  await page.goto('/');
  await page.waitForFunction(() => !!window.HP.fx);
  await page.clock.runFor(1000);
};

test.describe('scoring celebrations', () => {
  test.use({ savedSettings: FOLLOW });

  test('a goal for your team fires the cannon, then goes away', async ({ page }) => {
    await ready(page);
    await expect(page.locator('.fx')).toHaveCount(0);
    await score(page, 'home', '3');
    await page.clock.runFor(31000);
    await expect(page.locator('.fx-big.fx-boom .fx-title')).toHaveText('GOAL!');
    await expect(page.locator('#fx-say')).toContainText('GOAL! Columbus Blue Jackets');
    await page.clock.runFor(7000);
    await expect(page.locator('.fx')).toHaveCount(0);
  });

  for (const [what, minutes, cards] of [['that was just scored', 1, 1], ['that was scored long ago and only now arrived', 40, 0]]) {
    test(`a goal ${what} ${cards ? 'is celebrated' : 'is not celebrated'}`, async ({ page }) => {
      let asked = 0;
      await ready(page);
      const wallclock = new Date(await page.evaluate(() => Date.now()) - minutes * 60000).toISOString();
      await page.route(/\/summary\?event=9005/, (route) => {
        asked++;
        const { status, body } = espnRespond(route.request().url());
        body.plays = [{ id: '1', type: { text: 'Goal' }, team: { id: '29' }, period: { number: 2 }, clock: { displayValue: '8:00' }, scoringPlay: true, awayScore: 1, homeScore: 3, wallclock }];
        return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
      });
      await score(page, 'home', '3');
      await until(page, async () => { expect(asked).toBeGreaterThan(0); await expect(page.locator('.fx-big')).toHaveCount(cards, { timeout: 200 }); });
      await page.clock.runFor(3000);
      await expect(page.locator('.fx-big')).toHaveCount(cards);
    });
  }

  test('the game page opened from a goal shows it, though the game feed is still behind', async ({ page }) => {
    await ready(page);
    let feed = '1'; // what the game's own feed still has for the home side
    await page.route(/\/summary\?event=9005/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.header.competitions[0].competitors.find((c) => c.homeAway === 'home').score = feed;
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    await page.getByRole('button', { name: 'Open the game' }).click({ force: true });
    const scores = page.locator('#detail .dt-score');
    await expect(scores.nth(1)).toHaveText('3');
    feed = '4'; // the feed catches up, and another goal with it: the page asks again before its usual half minute
    await until(page, () => expect(scores.nth(1)).toHaveText('4', { timeout: 200 }));
  });

  test('the score under a celebration changes with it, on My Sports and on a team page', async ({ page }) => {
    await ready(page);
    const hero = ui(page).widget('myteams').locator('.hero', { hasText: 'Columbus Blue Jackets' });
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    await expect(hero.locator('.hero-score')).toContainText('3');
    await page.goto('/#/team/nhl/29');
    await page.waitForFunction(() => !!window.HP.fx);
    const live = page.locator('#detail .dt-gl', { has: page.locator('.chip.live') });
    await expect(live).toContainText('3–1');
    await page.clock.runFor(1000);
    await score(page, 'home', '4');
    await until(page, () => expect(live).toContainText('4–1', { timeout: 200 }));
  });

  test.describe('with a game synced to a stream', () => {
    test.beforeEach(({ page }) => syncToStream(page, 60000));

    test('the score and the celebration wait for it, and change together', async ({ page }) => {
      await ready(page);
      const home = ui(page).widget('myteams').locator('.hero', { hasText: 'Columbus Blue Jackets' }).locator('.hero-score');
      const before = await home.innerText();
      await score(page, 'home', '3');
      await page.clock.runFor(31000); // the goal has arrived
      await expect(page.locator('.fx')).toHaveCount(0);
      await expect(home).toHaveText(before, { useInnerText: true });
      await page.clock.runFor(20000);
      await expect(page.locator('.fx')).toHaveCount(0);
      await until(page, () => expect(page.locator('.fx-big .fx-title')).toHaveText('GOAL!', { timeout: 200 }));
      await expect(home).toContainText('3');
    });

  });

  test('clicking a celebration opens its game, and the × only dismisses it', async ({ page }) => {
    await ready(page);
    // The standard card here: scanning a team's full scene outlasts the celebration, and has a test of its own below.
    await page.evaluate(() => window.HP.settings.set({ celebrateTeams: 'off' }));
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    await expectAccessible(page, '.fx');
    await page.getByRole('button', { name: 'Dismiss celebration' }).click();
    await expect(page.locator('.fx')).toHaveCount(0);
    expect(new URL(page.url()).hash).toBe('');
    await page.evaluate(() => window.HP.settings.set({ celebrateTeams: 'all' })); // a team's art must not take the click
    await score(page, 'home', '4');
    await until(page, () => expect(page.locator('.fx-big.fx-themed')).toHaveCount(1, { timeout: 200 }));
    const open = page.getByRole('button', { name: 'Open the game' });
    await expect(open).toBeVisible(); // it arrives once the card has landed
    await open.click({ force: true }); // the card is still shaking
    await expect(page.locator('.fx')).toHaveCount(0);
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('from edit mode, the game page works as usual', async ({ page }) => {
    await ready(page);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await expect(page.locator('body')).toHaveClass(/\bediting\b/);
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    const open = page.getByRole('button', { name: 'Open the game' });
    await expect(open).toBeVisible();
    await open.click({ force: true });
    await expect(page.locator('#detail')).toBeVisible();
    await expect(page.locator('body')).not.toHaveClass(/\bediting\b/);
  });

  test('from scoreboard mode, the game page is not left underneath it', async ({ page }) => {
    await ready(page);
    await page.locator('#full-screen').click();
    await page.locator('#open-board').click();
    await expect(page.locator('#board')).toBeVisible();
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    const open = page.getByRole('button', { name: 'Open the game' });
    await expect(open).toBeVisible();
    await open.click({ force: true });
    await expect(page.locator('#board')).toBeHidden();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('the game page is not left under a full screen widget', async ({ page }) => {
    await ready(page);
    await ui(page).widget('standings').getByRole('button', { name: /full screen/ }).click();
    await openFromCard(page);
    await expect(page.locator('#wfull')).toBeHidden();
  });

  test('opening a game puts away the celebrations still waiting their turn', async ({ page }) => {
    await ready(page);
    await page.evaluate(() => {
      const nhl = window.HP.leagues.nhl;
      const team = (id, score) => ({ ...nhl.teamById(id), score });
      const game = { id: '9005', league: 'nhl', away: team('16', 1), home: team('29', 3) };
      const one = () => window.HP.fx.celebration({ type: 'score', side: 'home', points: 1 }, game, nhl, () => true);
      window.HP.fx.celebrate([one(), one()]);
    });
    await expect(page.locator('.fx-big')).toHaveCount(1);
    await page.getByRole('button', { name: 'Open the game' }).click({ force: true });
    await expect(page.locator('#detail')).toBeVisible();
    await page.clock.runFor(1000);
    await expect(page.locator('.fx')).toHaveCount(0);
  });

  // Its own test: a fresh load would drop what the coverage run had counted so far.
  test('nor under Customize or the team picker', async ({ page }) => {
    await ready(page);
    await ui(page).openSettings();
    await ui(page).drawer.locator('[data-act="open-picker"]').first().click();
    await expect(ui(page).picker).toHaveClass(/\bon\b/);
    await openFromCard(page);
    await expect(ui(page).picker).not.toHaveClass(/\bon\b/);
    await expect(ui(page).drawer).not.toHaveClass(/\bon\b/);
  });

  test('if the game page cannot load, clicking a celebration just puts it away', async ({ page }) => {
    await page.route('**/js/detail.js', (route) => route.abort());
    await ready(page);
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    const open = page.getByRole('button', { name: 'Open the game' });
    await expect(open).toBeVisible();
    await open.click({ force: true });
    await expect(page.locator('.fx')).toHaveCount(0);
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('a full screen widget is put away even when the game page cannot load', async ({ page }) => {
    await page.route('**/js/detail.js', (route) => route.abort());
    await ready(page);
    await ui(page).widget('standings').getByRole('button', { name: /full screen/ }).click();
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big')).toHaveCount(1, { timeout: 200 }));
    await page.getByRole('button', { name: 'Open the game' }).click({ force: true });
    await expect(page.locator('#wfull')).toBeHidden();
  });

  test('opens the game from a penalty kill note', async ({ page }) => {
    const plays = [];
    await page.route(/summary\?event=9005/, (route) => route.fulfill({ json: { plays }, headers: { 'access-control-allow-origin': '*' } }));
    await ready(page);
    plays.push({ id: 'p1', team: { id: '29' }, period: { number: 2 }, clock: { displayValue: '12:00' }, type: { text: 'Tripping', penaltyMinutes: '2' }, text: 'Sam Skater Tripping' });
    await until(page, () => expect(page.locator('.fx-against .fx-title')).toHaveText('PENALTY KILL', { timeout: 200 }));
    const open = page.getByRole('button', { name: 'Open the game' });
    await expect(open).toBeVisible();
    await open.click({ force: true });
    await expect(page).toHaveURL(/#\/game\/nhl\/9005$/);
  });

  test.describe('on a first visit', () => {
    test.use({ savedSettings: false });
    test('the game page is not left under the welcome picker', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Pick teams' }).click();
      await expect(page.locator('#welcome')).toHaveClass(/\bon\b/);
      await openFromCard(page);
      await expect(page.locator('#welcome')).not.toHaveClass(/\bon\b/);
    });
  });

  test('a goal against your team is quiet', async ({ page }) => {
    await ready(page);
    await score(page, 'away', '2');
    await page.clock.runFor(31000);
    await expect(page.locator('.fx-against .fx-title')).toHaveText('GOAL!');
    await expect(page.locator('.fx-cannon')).toHaveCount(0);
  });

  test('another team scoring gets a banner with no confetti', async ({ page }) => {
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.fillRect;
      window.__bits = 0;
      CanvasRenderingContext2D.prototype.fillRect = function (...a) { window.__bits++; return draw.apply(this, a); };
    });
    await ready(page);
    await ui(page).openSettings();
    await ui(page).drawer.getByText('Preview', { exact: true }).click();
    await ui(page).drawer.getByRole('button', { name: 'Other team scores' }).click();
    await page.clock.runFor(1000);
    await expect(page.locator('.fx-small .fx-title')).toHaveText('GOAL!');
    expect(await page.evaluate(() => window.__bits)).toBe(0);
    await expect(page.locator('.fx i')).toHaveCount(0); // nor any in the other team's art
    // Your team's own art brings its confetti with it; without the art, the standard confetti is drawn.
    await ui(page).drawer.getByRole('button', { name: 'Your team scores' }).click();
    await expect(page.locator('.fx-themed .fxt i').first()).toBeAttached();
    await ui(page).drawer.getByLabel('Team art').selectOption('off');
    await ui(page).drawer.getByRole('button', { name: 'Your team scores' }).click();
    await page.clock.runFor(1000);
    await expect.poll(() => page.evaluate(() => window.__bits)).toBeGreaterThan(0);
  });

  test('a penalty and a power play goal in your game are called out', async ({ page }) => {
    const plays = [];
    await page.route(/summary\?event=9005/, (route) => route.fulfill({ json: { plays }, headers: { 'access-control-allow-origin': '*' } }));
    await ready(page);
    plays.push({ id: 'p1', team: { id: '16' }, period: { number: 2 }, clock: { displayValue: '12:00' }, type: { text: 'Tripping', penaltyMinutes: '2' }, text: 'Sam Skater Tripping' });
    await until(page, () => expect(page.locator('.fx-small .fx-title')).toHaveText('POWER PLAY!', { timeout: 200 }));
    await expect(page.locator('.fx-line')).toHaveText('Sam Skater Tripping · 2:00');
    await page.clock.runFor(4000);
    plays.push({ id: 'g1', team: { id: '29' }, scoringPlay: true, awayScore: 1, homeScore: 3, strength: { abbreviation: 'power-play' }, type: { text: 'Goal' }, text: 'Goal' });
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-big .fx-eyebrow')).toHaveText('Power play goal · BOOM! The cannon fires', { timeout: 200 }));
  });

  test('can be previewed and switched off', async ({ page }) => {
    await ready(page);
    await ui(page).openSettings();
    const d = ui(page).drawer;
    await d.getByText('Preview', { exact: true }).click();
    const cbj = d.getByRole('group', { name: 'Teams to preview' }).getByRole('button', { name: 'Columbus Blue Jackets' });
    await expect(cbj).toBeVisible();
    await expectAccessible(page, 'the celebration settings', '#d-fx');
    await expect(d.getByRole('button', { name: 'Cannon' })).toHaveCount(0); // the Blue Jackets' is previewed by picking them
    await cbj.click();
    await expect(page.locator('.fx-boom .fx-eyebrow')).toHaveText('BOOM! The cannon fires');
    await page.keyboard.press('Escape'); // closes the celebration only
    await expect(page.locator('.fx')).toHaveCount(0);
    await expect(d).toHaveClass(/\bon\b/);
    await cbj.click();
    await page.locator('.fx-card').click();
    await expect(page.locator('.fx')).toHaveCount(0);
    await expect(d).toHaveClass(/\bon\b/);
    for (const name of ['Your team scores', 'Other team scores', 'Your team wins', 'Touchdown']) {
      await d.getByRole('button', { name }).click();
      await expect(page.locator('.fx')).toHaveCount(1);
    }
    await d.getByRole('checkbox', { name: 'Scoring celebrations' }).uncheck();
    await score(page, 'home', '3');
    await page.clock.runFor(31000);
    await expect(page.locator('.fx')).toHaveCount(0);
  });
});

test.describe('a team\'s own art', () => {
  test.use({ savedSettings: FOLLOW });
  const open = async (page, settings = {}, teams = 154) => {
    await ready(page);
    await page.evaluate((s) => window.HP.settings.set(s), settings);
    await page.waitForFunction((n) => window.HP.fx && window.HP.fxTeams && window.HP.fxTeams.teams.length >= n && window.HP.fxTeams.offered().length, teams);
  };
  const preview = (page, which) => page.evaluate((w) => window.HP.fx.preview(w), which);

  test('fills the screen for your team, and can be picked and played from Customize', async ({ page }) => {
    test.slow(); // the accessibility scan of a full scene
    await open(page);
    await ui(page).openSettings();
    const d = ui(page).drawer;
    await d.getByText('Preview', { exact: true }).click();
    await expect(d.getByLabel('League or conference to preview')).toHaveValue('mine');
    await d.getByLabel('League or conference to preview').selectOption('NHL');
    await d.getByRole('button', { name: 'Dallas Stars' }).click();
    await expect(page.locator('.fx-big.fx-themed .fx-eyebrow')).toHaveText('The stars at night');
    await expect(page.locator('.fx-themed .fxt-stage')).toHaveCount(2);
    await expect(page.locator('.fx-beams, .fx-lamp')).toHaveCount(0);
    await expectAccessible(page, 'a team celebration', '.fx');
    await page.clock.runFor(7100);
    await expect(page.locator('.fx')).toHaveCount(0);
  });

  test('lists one league or conference at a time, and searches them all', async ({ page }) => {
    await open(page);
    await ui(page).openSettings();
    const d = ui(page).drawer;
    await d.getByText('Preview', { exact: true }).click();
    const group = d.getByLabel('League or conference to preview'), search = d.getByLabel('Search teams to preview');
    const teams = d.getByRole('group', { name: 'Teams to preview' }).getByRole('button');
    await expect(teams).toHaveText(['ColumbusBlue Jackets']);
    await group.selectOption('NFL');
    await expect(teams).toHaveCount(32);
    await group.selectOption('Southeastern');
    await expect(teams.filter({ hasText: 'Alabama' })).toHaveCount(1);
    expect(await teams.count()).toBeLessThan(20);
    await search.fill('miami');
    await expect(teams.filter({ hasText: 'RedHawks' })).toHaveCount(1); // once, though the school plays several sports
    await expect(teams.filter({ hasText: 'Dolphins' })).toHaveCount(1);
    await search.fill('a');
    await expect(d.locator('#fx-list [role=status]')).toContainText('The first 40 of');
    await expect(teams).toHaveCount(40);
    await search.fill('zzzzzz');
    await expect(d.locator('#fx-list [role=status]')).toHaveText('No teams match.');
    await group.selectOption('NBA'); // picking a league puts the search away
    await expect(search).toHaveValue('');
    await expect(teams).toHaveCount(30);
  });

  test('lists every pro team even if the art is slow or missing, and the colleges once they arrive', async ({ page }) => {
    await page.route(/js\/fx-(nba|ncaa)\.js/, (route) => route.abort());
    await ready(page);
    await ui(page).openSettings();
    const d = ui(page).drawer;
    await d.getByText('Preview', { exact: true }).click();
    const status = d.locator('#fx-list [role=status]'), group = d.getByLabel('League or conference to preview');
    await expect(status).toHaveText("Couldn't load the colleges. Close and reopen Preview to try again.");
    await group.selectOption('NBA');
    await expect(status).toContainText('30 teams');
    await expect(group.locator('optgroup')).toHaveCount(0);
    await page.unroute(/js\/fx-(nba|ncaa)\.js/);
    await d.getByText('Preview', { exact: true }).click();
    await d.getByText('Preview', { exact: true }).click();
    await expect(group.locator('optgroup')).toHaveCount(1);
    await expect(group).toHaveValue('nba'); // still where it was
  });

  test('downloads a school only when its celebration is wanted', async ({ page }) => {
    const asked = [];
    page.on('request', (q) => { const m = /js\/fx-ncaa\/(\d+)\.js/.exec(q.url()); if (m) asked.push(m[1]); });
    await open(page);
    expect(asked).toEqual([]);
    await preview(page, 'team:ncaaf:193');
    await expect(page.locator('.fx-themed .fx-team')).toHaveText('Miami (OH) RedHawks');
    await expect(page.locator('.fx-themed .fxt-stage')).toHaveCount(2);
    await preview(page, 'team:ncaam:193'); // the same art, so nothing more to fetch
    await expect(page.locator('.fx-themed .fx-title')).toContainText('WIN');
    expect(asked).toEqual(['193']);
    await page.evaluate(() => window.HP.settings.set({ favorites: { ncaam: { teams: ['2250'], players: [] } } })); // following a school brings its art early
    await expect.poll(() => asked).toEqual(['193', '2250']);
  });

  test('goes ahead the standard way when a school\'s art does not arrive', async ({ page }) => {
    await page.route('**/js/fx-ncaa/*.js', () => {}); // never answered
    await open(page);
    await preview(page, 'team:ncaaf:194');
    await expect(page.locator('.fx')).toHaveCount(0);
    await page.clock.runFor(2600);
    await expect(page.locator('.fx-big .fx-team')).toHaveText('Ohio State Buckeyes');
    await expect(page.locator('.fx-big .fx-beams')).toHaveCount(1);
  });

  test('plays for every team it has, with all its pictures', async ({ page }) => {
    test.slow(); // over a hundred and fifty scenes
    const missing = [];
    page.on('response', (r) => { if (r.url().includes('/img/fx/') && !r.ok()) missing.push(r.url()); });
    await open(page);
    const teams = await page.evaluate(() => window.HP.fxTeams.teams.map((t) => `${t.lg}:${t.id}`));
    expect(teams).toHaveLength(154);
    // A sample of the schools: tests/unit/fx-teams.test.mjs builds every one and checks its pictures are there.
    teams.push(...(await page.evaluate(() => window.HP.fxTeams.offered().filter((t) => window.HP.leagues.ncaaf.teamById(t.id)).filter((t, i) => i % 12 === 0).map((t) => `${t.lg}:${t.id}`))));
    for (const key of teams) {
      await preview(page, `team:${key}`);
      await expect(page.locator('.fx-themed .fx-team'), key).not.toBeEmpty();
      await expect.poll(() => page.locator('.fx img').evaluateAll((list) => list.filter((i) => i.src.includes('/img/fx/') && i.complete && !i.naturalWidth).length), key).toBe(0);
    }
    expect(missing).toEqual([]);
  });

  test('keeps its words on a screen wider or squarer than the scene', async ({ page }) => {
    await open(page);
    for (const [width, height] of [[1920, 900], [1200, 900], [900, 900]]) {
      await page.setViewportSize({ width, height });
      await preview(page, 'team:nfl:2'); // the Bills' "Shout!" starts at the very top of the scene
      await expect(page.locator('.fxt-stage b')).toHaveCount(3);
      const boxes = await page.evaluate(() => {
        document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 3000; });
        return [...document.querySelectorAll('.fxt-stage b')].map((b) => b.getBoundingClientRect().toJSON());
      });
      for (const box of boxes) {
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(width);
      }
      await page.evaluate(() => window.HP.fx.clear());
    }
  });

  test('plays for an NFL team, and for a basketball team\'s win, since baskets are not celebrated', async ({ page }) => {
    await open(page);
    await preview(page, 'team:nfl:9');
    await expect(page.locator('.fx-big.fx-themed .fx-eyebrow')).toHaveText('Go Pack Go');
    await expect(page.locator('.fx-themed .fx-title')).toHaveText('TOUCHDOWN!');
    await preview(page, 'team:nba:23');
    await expect(page.locator('.fx-big.fx-themed .fx-eyebrow')).toHaveText('Light the beam');
    await expect(page.locator('.fx-themed .fx-title')).toHaveText('KINGS WIN!');
  });

  test('plays for a baseball team\'s home run and a soccer club\'s goal', async ({ page }) => {
    await open(page);
    await preview(page, 'team:mlb:21');
    await expect(page.locator('.fx-big.fx-themed .fx-eyebrow')).toHaveText('Up comes the apple');
    await preview(page, 'team:mls:9723');
    await expect(page.locator('.fx-big.fx-themed .fx-eyebrow')).toHaveText('Saw off a slab');
    await expect(page.locator('.fx-themed .fx-title')).toHaveText('GOOOAL!');
  });

  test('keeps the card clear of the words on a phone held sideways', async ({ page }) => {
    await open(page);
    await page.setViewportSize({ width: 844, height: 390 });
    await preview(page, 'team:mlb:21');
    await expect(page.locator('.fxt-stage b')).toHaveCount(3);
    const gap = await page.evaluate(() => {
      document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 3000; });
      const card = document.querySelector('.fx-card').getBoundingClientRect();
      return card.top - Math.max(...[...document.querySelectorAll('.fxt-stage b')].map((b) => b.getBoundingClientRect().bottom));
    });
    expect(gap).toBeGreaterThan(-12);
  });

  test('keeps the standard look for a league whose art cannot load', async ({ page }) => {
    await page.route('**/js/fx-nba.js', (route) => route.abort());
    await open(page, {}, 124);
    await preview(page, 'team:nba:23');
    await expect(page.locator('.fx-big .fx-title')).toHaveText('KINGS WIN!');
    await expect(page.locator('.fxt-stage')).toHaveCount(0);
    await preview(page, 'team:nfl:9');
    await expect(page.locator('.fx-big.fx-themed')).toHaveCount(1);
  });

  test('can keep your team to a bottom banner', async ({ page }) => {
    await open(page);
    await ui(page).openSettings();
    await ui(page).drawer.getByLabel("My teams' celebrations").selectOption('banner');
    await preview(page, 'team:nhl:9');
    await expect(page.locator('.fx-banner .fxt-pic')).toHaveCount(2);
    await expect(page.locator('.fx-big, .fxt-stage')).toHaveCount(0);
    await preview(page, 'team:nhl:29'); // the cannon is Columbus's picture
    await expect(page.locator('.fx-banner.fx-boom .fx-cannon')).toBeVisible();
    await expect(page.locator('.fxt-pic')).toHaveCount(0);
  });

  test('gives other teams a banner, the whole screen, or nothing special, as chosen', async ({ page }) => {
    await open(page);
    await preview(page, 'other');
    await expect(page.locator('.fx-small .fxt-pic')).toHaveCount(2);
    await page.evaluate(() => window.HP.settings.set({ celebrateOthers: 'full' }));
    await preview(page, 'other');
    await expect(page.locator('.fx-big.fx-themed')).toHaveCount(1);
    await page.evaluate(() => window.HP.settings.set({ celebrateOthers: 'banner', celebrateTeams: 'mine' }));
    await preview(page, 'other');
    await expect(page.locator('.fx-small .fx-title')).toHaveText('GOAL!');
    await expect(page.locator('.fxt-pic, .fxt-stage')).toHaveCount(0);
    await preview(page, 'fav');
    await expect(page.locator('.fx-big.fx-themed')).toHaveCount(1);
  });

  test('gives an opponent scoring on you no art', async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      const nhl = window.HP.leagues.nhl;
      const team = (id, score) => ({ ...nhl.teamById(id), score });
      window.HP.fx.celebrate([window.HP.fx.celebration({ type: 'score', side: 'away', points: 1 },
        { id: '9005', league: 'nhl', away: team('16', 2), home: team('29', 1) }, nhl, (id) => id === '29')]);
    });
    await expect(page.locator('.fx-against .fx-eyebrow')).toHaveText('Opponent scores');
    await expect(page.locator('.fxt-pic, .fxt-stage')).toHaveCount(0);
  });

  test('gives another team filling the screen as long as yours', async ({ page }) => {
    await open(page, { celebrateOthers: 'full' });
    await preview(page, 'other');
    await page.clock.runFor(6000); // past the scene's own length, so it has faded out
    await expect(page.locator('.fx-themed')).toHaveCount(1);
    await page.clock.runFor(2500);
    await expect(page.locator('.fx')).toHaveCount(0);
  });

  test('refits its stage when the screen turns', async ({ page }) => {
    await open(page);
    await preview(page, 'team:nhl:9');
    const scale = () => page.locator('.fx-themed').evaluate((el) => el.style.getPropertyValue('--s'));
    const wide = await scale();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(scale).toBe((390 / 960).toFixed(4));
    expect(wide).not.toBe(await scale());
  });

  test('can be switched off, cannon and all', async ({ page }) => {
    await open(page);
    await ui(page).openSettings();
    await ui(page).drawer.getByLabel('Team art').selectOption('off');
    await preview(page, 'team:nhl:29');
    await expect(page.locator('.fx-big .fx-title')).toHaveText('GOAL!');
    await expect(page.locator('.fx-beams')).toHaveCount(1);
    await expect(page.locator('.fx-cannon, .fxt, .fx-boom')).toHaveCount(0);
  });

  test('gives way to your team when another is filling the screen', async ({ page }) => {
    await open(page, { celebrateOthers: 'full' });
    await page.evaluate(() => {
      const nhl = window.HP.leagues.nhl;
      const team = (id, score) => ({ ...nhl.teamById(id), score });
      const goal = (home, mine) => window.HP.fx.celebration({ type: 'score', side: 'home', points: 1 },
        { id: '9005', league: 'nhl', away: team('16', 1), home: team(home, 3) }, nhl, (id) => mine && id === home);
      window.HP.fx.celebrate([goal('9', false)]);
      window.HP.fx.celebrate([goal('29', true)]);
    });
    await expect(page.locator('.fx-themed .fx-team')).toHaveText('Columbus Blue Jackets');
  });

  test('stays still for people who ask for reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page);
    await preview(page, 'team:nhl:9');
    await expect(page.locator('.fx-big.still .fx-title')).toHaveText('GOAL!');
    await expect(page.locator('.fxt, .fxt-pic')).toHaveCount(0);
  });

  test('still works, the standard way, if the art cannot load', async ({ page }) => {
    await page.route('**/js/fx-teams.js', (route) => route.abort());
    await ready(page);
    await page.waitForFunction(() => window.HP.fx);
    await preview(page, 'fav');
    await expect(page.locator('.fx-big .fx-beams')).toHaveCount(1);
  });
});

test.describe('previewing when you only follow a basketball team', () => {
  test.use({ savedSettings: { ...FOLLOW, favorites: { nba: { teams: ['23'], players: [] } }, mainTeam: 'nba:23' } });

  test('shows a hockey goal, since baskets are not celebrated', async ({ page }) => {
    await ready(page);
    await ui(page).openSettings();
    await ui(page).drawer.getByText('Preview', { exact: true }).click();
    await ui(page).drawer.getByRole('button', { name: 'Your team scores' }).click();
    await expect(page.locator('.fx .fx-title')).toHaveText('GOAL!');
    await expect(page.locator('.fx .fx-team')).toHaveText('Anaheim Ducks'); // the league's first team
  });
});

test.describe('a Blue Jackets goal when you follow someone else', () => {
  test.use({ savedSettings: { ...FOLLOW, favorites: { nhl: { teams: ['13'], players: [] } }, mainTeam: 'nhl:13' } });
  test('still fires the cannon, without confetti', async ({ page }) => {
    await page.addInitScript(() => {
      const p = CanvasRenderingContext2D.prototype, rect = p.fillRect, arc = p.arc;
      window.__bits = 0; window.__puffs = 0;
      p.fillRect = function (...a) { window.__bits++; return rect.apply(this, a); };
      p.arc = function (...a) { window.__puffs++; return arc.apply(this, a); };
    });
    await ready(page);
    await score(page, 'home', '3');
    await until(page, () => expect(page.locator('.fx-small.fx-boom')).toHaveCount(1, { timeout: 200 }));
    await page.clock.runFor(1000);
    await expect.poll(() => page.evaluate(() => window.__puffs)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.__bits)).toBe(0);
  });
});

test.describe('spoiler-free mode', () => {
  test.use({ savedSettings: { ...FOLLOW, hideScores: true } });
  test('celebrates nothing', async ({ page }) => {
    await ready(page);
    await score(page, 'home', '3');
    await page.clock.runFor(31000);
    await expect(page.locator('.fx')).toHaveCount(0);
  });
});

test.describe('reduced motion', () => {
  test.use({ savedSettings: FOLLOW, contextOptions: { reducedMotion: 'reduce' } });
  test('shows a still banner', async ({ page }) => {
    await ready(page);
    await score(page, 'home', '3');
    await page.clock.runFor(31000);
    await expect(page.locator('.fx.still .fx-title')).toBeVisible();
    await expect(page.locator('.fx-beams, .fx-lamp')).toHaveCount(0);
  });
});
