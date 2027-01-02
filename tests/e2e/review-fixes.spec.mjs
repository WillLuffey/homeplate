/* Bugs found by reviewing the whole app: each test here failed before its fix. */
import { test, expect, ui } from './fixtures.mjs';
import { espnRespond, NOW } from '../fixtures/espn.mjs';

const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));
const open = (page) => page.getByRole('button', { name: 'Customize HomePlate' }).click();

test.describe('upcoming playoff games', () => {
  test.use({ savedSettings: { view: 'nfl', standingsGroup: { nfl: 'playoffs' } } });
  test('show their start time in the bracket', async ({ page }) => {
    const team = (homeAway, id, abbreviation) => ({ homeAway, score: '0', team: { id: String(id), abbreviation, displayName: `${abbreviation} Team` } });
    const game = { id: '1', date: '2026-01-18T18:00Z', competitions: [{ notes: [{ headline: 'AFC Wild Card Playoffs' }], competitors: [team('away', 107, 'NE'), team('home', 102, 'DEN')], status: { type: { state: 'pre', shortDetail: '1/18 - 1:00 PM EST' } } }] };
    const conf = (name, abbr, id) => ({ name, standings: { season: 2025, entries: [{ team: { id, abbreviation: abbr, displayName: `${abbr} Team` }, stats: ['wins', 'losses', 'playoffSeed'].map((n) => ({ name: n, value: 1, displayValue: '1' })) }] } });
    const standings = { children: [conf('American Football Conference', 'DEN', '102'), conf('National Football Conference', 'SF', '201')] };
    await page.route(/\/football\/nfl\/(standings|scoreboard\?seasontype=3)/, (route) => {
      const url = new URL(route.request().url());
      const body = url.pathname.endsWith('standings') ? standings : { events: url.searchParams.get('week') === '1' ? [game] : [] };
      return route.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/');
    await expect(ui(page).widget('standings').getByRole('button', { name: /AFC · Sun, Jan 18 · \d{1,2}:00/ })).toBeVisible();
  });
});

test.describe('layout buttons on a page with no layout', () => {
  const mine = [{ cols: '1', items: [['games']] }];
  test.use({ savedSettings: { view: 'golf', leagues: ['nhl', 'golf'], layout: mine, layoutPresets: [{ name: 'Links', layout: [{ cols: '1', items: [['links']] }] }] } });
  for (const button of ['Reset layout', 'Use Links on Golf']) {
    test(`"${button}" leaves the other tabs' layout alone`, async ({ page }) => {
      await page.goto('/');
      const before = (await stored(page)).layout;
      await open(page);
      await page.getByRole('button', { name: button }).click();
      await expect(page.locator('.toast')).toContainText('has no layout of its own');
      expect((await stored(page)).layout).toEqual(before);
    });
  }
});

test.describe('deleting saved layouts by keyboard', () => {
  const layout = [{ cols: '1', items: [['games']] }];
  test.use({ savedSettings: { layoutPresets: ['Alpha', 'Bravo', 'Charlie'].map((name) => ({ name, layout })) } });
  test('moves focus to a button that deletes nothing', async ({ page }) => {
    await page.goto('/');
    await open(page);
    await page.getByRole('button', { name: 'Delete Bravo' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /^Use Charlie/ })).toBeFocused();
    await page.keyboard.press('Enter');
    expect((await stored(page)).layoutPresets.map((p) => p.name)).toEqual(['Alpha', 'Charlie']);
  });
});

test.describe('two tabs', () => {
  test('a change in one is kept when the other saves, and shows there', async ({ page, context }) => {
    await page.goto('/');
    const other = await context.newPage();
    await other.goto('/');
    await page.evaluate(() => window.HP.settings.set({ userName: 'Sam', newsCbs: false, theme: 'forest' }));
    await expect(other.locator('html')).toHaveAttribute('data-theme', 'forest');
    await ui(other).tab('NHL').click();
    expect(await stored(page)).toMatchObject({ userName: 'Sam', theme: 'forest', view: 'nhl' });
  });
});

test.describe('the team picker', () => {
  test('an error for a team no longer chosen does not replace the roster', async ({ page }) => {
    let fail;
    const held = new Promise((res) => { fail = res; });
    await page.route(/\/teams\/29\/roster/, async (route) => { await held; await route.fulfill({ status: 500, body: '', headers: { 'access-control-allow-origin': '*' } }); });
    await page.goto('/');
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('button', { name: 'Players', exact: true }).click();
    await page.locator('#picker-team').selectOption('6');
    await expect(page.locator('#roster')).not.toContainText('Loading');
    const roster = await page.locator('#roster').innerText();
    fail();
    await page.waitForTimeout(500);
    expect(await page.locator('#roster').innerText()).toBe(roster);
  });
});

test.describe('a stat line in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('leaves a goalie\'s wins and losses out of every table', async ({ page }) => {
    await page.route(/\/athletes\/\d+\/(overview|stats|splits)/, async (route) => {
      const { status, body } = espnRespond(route.request().url());
      const names = ['GP', 'WINS', 'L', 'OTL', 'SV%'];
      if (body.statistics?.labels) Object.assign(body.statistics, { labels: names, displayNames: names, splits: [{ displayName: 'Regular Season', stats: ['30', '18', '9', '2', '.912'] }] });
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/player/nhl/5001');
    const season = page.locator('#detail').getByRole('table', { name: 'Season stats' });
    await expect(season.getByRole('columnheader', { name: 'GP' })).toBeVisible();
    for (const name of ['WINS', 'L', 'OTL']) await expect(season.getByRole('columnheader', { name, exact: true })).toHaveCount(0);
  });
});

test.describe('the spray chart of a finished game', () => {
  test('can be asked for again after an answer with no hits', async ({ page }) => {
    let empty = true;
    await page.route(/statsapi\.mlb\.com\/.*feed\/live/, (route) => (empty
      ? route.fulfill({ json: { liveData: { plays: { allPlays: [] } } }, headers: { 'access-control-allow-origin': '*' } })
      : route.fallback()));
    await page.goto('/#/game/mlb/9301');
    const card = page.locator('#detail').getByRole('region', { name: 'Spray chart' });
    await card.getByRole('button', { name: 'Load spray chart' }).click();
    await expect(card).toContainText('no hit locations');
    empty = false;
    await card.getByRole('button', { name: 'Check again' }).click();
    await expect(card.locator('.sm-fig')).toHaveCount(2);
  });
});

test.describe('a setup link with another city', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['weather']] }], weather: { name: 'Columbus', region: '', lat: 39.96, lon: -83 } } });
  test('drops the forecast saved for the old one', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('weather').locator('.wx-temp')).toBeVisible();
    const keys = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes('weather:')));
    expect((await keys()).join()).toContain('39.96,-83');
    const link = await page.evaluate(async () => {
      const mine = window.HP.settings.export();
      window.HP.settings.import(JSON.stringify({ ...JSON.parse(mine), weather: { name: 'Boston', region: '', lat: 42.36, lon: -71.06 } }));
      const url = window.HP.transfer.link(await window.HP.transfer.code());
      window.HP.settings.import(mine);
      return url;
    });
    await page.goto(link);
    await page.getByRole('button', { name: 'Use this setup' }).click();
    await expect.poll(async () => (await keys()).join()).not.toContain('39.96,-83');
  });
});

test.describe('searching for a city', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['weather']] }] } });
  test('a slow older answer never changes what a press picks', async ({ page }) => {
    let release;
    const held = new Promise((res) => { release = res; });
    await page.route(/geocoding-api\.open-meteo\.com/, async (route) => {
      const name = new URL(route.request().url()).searchParams.get('name');
      if (name === 'Old') await held;
      await route.fulfill({ json: { results: [{ name: `${name}town`, latitude: name === 'Old' ? 1 : 2, longitude: 3 }] }, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/');
    const box = page.locator('#weather-q');
    await box.fill('Old');
    await box.press('Enter');
    await box.fill('New');
    await box.press('Enter');
    const result = ui(page).widget('weather').getByRole('button', { name: /Newtown/ });
    await expect(result).toBeVisible();
    const answered = page.waitForResponse(/name=Old/);
    release();
    await answered;
    await result.click();
    await expect.poll(async () => (await stored(page)).weather?.name).toBe('Newtown');
  });
});

test.describe('another tab changing settings', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['links']] }] } });
  const change = (page, patch) => page.evaluate((p) => window.HP.settings.set(p), patch);

  test('hides the score on an open game page', async ({ page, context }) => {
    await page.goto('/#/game/nhl/9003');
    await expect(page.locator('#detail .dt-score').first()).toHaveText('4');
    const other = await context.newPage();
    await other.goto('/');
    await change(other, { hideScores: true });
    await expect(page.locator('#detail .dt-score').first()).toHaveText('•');
  });

  test('keeps what is being typed, and the keyboard there', async ({ page, context }) => {
    await page.goto('/');
    const other = await context.newPage();
    await other.goto('/');
    await page.locator('#link-name').fill('Half typed');
    await change(other, { userName: 'Sam' });
    await expect.poll(() => page.evaluate(() => window.HP.settings.get().userName)).toBe('Sam');
    await expect(page.locator('#link-name')).toHaveValue('Half typed');
    await expect(page.locator('#link-name')).toBeFocused();
  });

  test('a new link loses characters that cannot be seen at once', async ({ page }) => {
    await page.goto('/');
    await page.locator('#link-name').fill('\u202EBank\u200B');
    await page.locator('#link-url').fill('example.com');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect.poll(async () => (await stored(page)).links.map((l) => l.name)).toEqual(['Bank']);
  });
});

test.describe('a ranked record in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('is left out of League ranks', async ({ page }) => {
    await page.route(/\/athletes\/5001$/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.athlete.statsSummary.statistics.unshift({ shortDisplayName: 'Wins-Losses-Overtime Losses', displayValue: '7-11-1', rankDisplayValue: 'Tied-40th' });
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/player/nhl/5001');
    const ranks = page.locator('#detail').getByRole('region', { name: 'League ranks' });
    await expect(ranks).toContainText('PPG');
    await expect(ranks).not.toContainText('7-11-1');
  });
});

const withStatus = (page, name) => page.route(/site(\.web)?\.api\.espn\.com\/.*hockey\/nhl\/(scoreboard|summary)/, (route) => {
  const { status, body } = espnRespond(route.request().url());
  const comps = [...(body.events || []).filter((e) => e.id === '9005').map((e) => e.competitions[0]), ...(body.header?.id === '9005' ? body.header.competitions : [])];
  comps.forEach((c) => { c.status.type = { ...c.status.type, name, state: 'post', shortDetail: 'Suspended', description: 'Suspended' }; });
  return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
});

test.describe('a halted game in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('keeps its score and details back until asked', async ({ page }) => {
    await withStatus(page, 'STATUS_SUSPENDED');
    await page.goto('/#/game/nhl/9005');
    const detail = page.locator('#detail');
    await expect(detail.getByRole('button', { name: 'Reveal score & details' })).toBeVisible();
    await expect(detail.getByRole('group', { name: 'Line score' })).toHaveCount(0);
    await expect(detail.getByRole('region', { name: 'Scoring' })).toHaveCount(0);
  });
});

test.describe('a game not yet started in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('does not say how the series stands', async ({ page }) => {
    await page.goto('/#/game/nhl/9007');
    await expect(page.locator('#detail .dt-meta')).toBeVisible();
    await expect(page.locator('#detail .dt-meta')).not.toContainText('Season series');
    await page.locator('#detail').getByRole('button', { name: 'Show recent results' }).click();
    await expect(page.locator('#detail .dt-meta')).toContainText('Season series');
  });
});

test.describe('a player with no log or news in spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });
  test('can still show wins and losses', async ({ page }) => {
    await page.route(/\/athletes\/\d+\/(overview|stats|splits)/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      if (body.statistics?.labels) Object.assign(body.statistics, { labels: ['GP', 'W'], displayNames: ['GP', 'W'], splits: [{ displayName: 'Regular Season', stats: ['30', '18'] }] });
      delete body.gameLog; delete body.rotowire; delete body.news;
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/player/nhl/5001');
    const detail = page.locator('#detail');
    await detail.getByRole('button', { name: /Show wins/ }).click();
    await expect(detail.getByRole('table', { name: 'Season stats' }).getByRole('columnheader', { name: 'W', exact: true })).toBeVisible();
  });
});

test.describe('a player of a spoiler-free team whose columns are all results', () => {
  test.use({ savedSettings: { spoilerTeams: ['nhl:29', 'nhl:6', 'nhl:16'] } });
  test('says they are hidden, and offers them', async ({ page }) => {
    await page.route(/\/athletes\/\d+(\/(overview|stats|splits))?$/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      if (body.athlete) body.athlete.statsSummary.statistics.unshift({ shortDisplayName: 'Wins-Losses', displayValue: '7-11', rankDisplayValue: '4th' });
      if (body.statistics?.labels) Object.assign(body.statistics, { labels: ['W', 'L'], displayNames: ['W', 'L'], splits: [{ displayName: 'Regular Season', stats: ['18', '9'] }] });
      delete body.gameLog; delete body.rotowire; delete body.news;
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/player/nhl/5001');
    const detail = page.locator('#detail');
    await expect(detail).toContainText('These stats are hidden');
    await expect(detail).toContainText('hidden for this team');
    await detail.getByRole('button', { name: /Show wins/ }).click();
    await expect(detail.getByRole('table', { name: 'Season stats' })).toBeVisible();
  });
});

test.describe('a second leg not yet played', () => {
  const withAggregate = (page) => page.route(/hockey\/nhl\/(scoreboard|summary)/, (route) => {
    const { status, body } = espnRespond(route.request().url());
    const comps = [...(body.events || []).filter((e) => e.id === '9007').map((e) => e.competitions[0]), ...(body.header?.id === '9007' ? body.header.competitions : [])];
    comps.forEach((c) => { c.series = [{ competitors: c.competitors.map((x, i) => ({ id: x.id || x.team.id, aggregateScore: i + 1 })) }]; });
    return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
  });
  test('shows the first leg to someone who has not asked for spoiler-free mode', async ({ page }) => {
    await withAggregate(page);
    await page.goto('/#/game/nhl/9007');
    await expect(page.locator('#detail .dt-meta')).toContainText('Agg:');
  });
  test.describe('in spoiler-free mode', () => {
    test.use({ savedSettings: { hideScores: true } });
    test('keeps it back', async ({ page }) => {
      await withAggregate(page);
      await page.goto('/#/game/nhl/9007');
      await expect(page.locator('#detail .dt-meta')).toBeVisible();
      await expect(page.locator('#detail .dt-meta')).not.toContainText('Agg:');
    });
  });
});

test.describe('a setup link with another search engine', () => {
  test('says so before it replaces anything', async ({ page }) => {
    await page.goto('/');
    const link = await page.evaluate(async () => {
      const mine = window.HP.settings.export();
      window.HP.settings.import(JSON.stringify({ ...JSON.parse(mine), widgetPrefs: { 'search.engine': 'espn' } }));
      const url = window.HP.transfer.link(await window.HP.transfer.code());
      window.HP.settings.import(mine);
      return url;
    });
    await page.goto(link);
    await expect(page.getByText('Web search will use ESPN')).toBeVisible();
  });
});

test.describe('quick links', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['links']] }] } });
  test('an address too long to keep is refused at once', async ({ page }) => {
    await page.goto('/');
    await page.locator('#link-url').fill(`example.com/${'a'.repeat(2100)}`);
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.locator('.toast')).toContainText('too long');
    expect((await stored(page)).links || []).toEqual([]);
  });

  test('a name that starts with an emoji draws it whole', async ({ page }) => {
    await page.goto('/');
    await page.locator('#link-name').fill('😀 fun');
    await page.locator('#link-url').fill('example.com');
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.locator('.ql-ico')).toHaveText('😀');
  });

  test('typing survives another tab saving just after coming back', async ({ page, context }) => {
    await page.goto('/');
    const other = await context.newPage();
    await other.goto('/');
    const hide = (hidden) => page.evaluate((v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, hidden);
    await hide(true);
    await page.clock.fastForward(70000);
    await hide(false);
    await page.locator('#link-url').fill('espn.co');
    await other.evaluate(() => window.HP.settings.set({ userName: 'Sam' }));
    await expect.poll(() => page.evaluate(() => window.HP.settings.get().userName)).toBe('Sam');
    await expect(page.locator('#link-url')).toHaveValue('espn.co');
  });
});

test.describe('another tab saving', () => {
  const other = async (context) => { const p = await context.newPage(); await p.goto('/'); return p; };

  test('leaves the caret where it was in Your name', async ({ page, context }) => {
    await page.goto('/');
    const second = await other(context);
    await open(page);
    const name = page.locator('[data-set="userName"]');
    await name.pressSequentially('abc');
    await expect.poll(() => second.evaluate(() => window.HP.settings.get().userName)).toBe('abc');
    await second.evaluate(() => window.HP.settings.set({ showClock: !window.HP.settings.get().showClock }));
    await expect.poll(() => page.evaluate(() => window.HP.settings.get().showClock)).toBe(await second.evaluate(() => window.HP.settings.get().showClock));
    await name.pressSequentially('def');
    await expect(name).toHaveValue('abcdef');
  });

  test('is reflected in an open team picker', async ({ page, context }) => {
    await page.goto('/');
    const second = await other(context);
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    const first = page.locator('#picker-grid [data-act="toggle-team"][aria-pressed="false"]').first();
    const id = await first.getAttribute('data-id');
    const lg = await page.locator('[data-act="picker-league"][aria-pressed="true"]').getAttribute('data-v');
    await second.evaluate(([l, i]) => window.HP.favs.toggleTeam(l, i), [lg, id]);
    await expect(page.locator(`#picker-grid [data-act="toggle-team"][data-id="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  });

  test('takes away an Undo that would put the old layout back', async ({ page, context }) => {
    await page.goto('/');
    const second = await other(context);
    await open(page);
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await expect(page.locator('.toast.undo-state')).toBeVisible();
    await second.evaluate(() => window.HP.settings.set({ layout: [{ cols: '1', items: [['clock']] }] }));
    await expect(page.locator('.toast.undo-state')).toHaveCount(0);
  });

  test('keeps what is typed into the stream sync form', async ({ page, context }) => {
    await page.route(/\/summary\?event=9005/, (route) => {
      const { status, body } = espnRespond(route.request().url());
      body.plays = [{ id: '1', type: { text: 'Period Start' }, period: { number: 2, displayValue: '2nd Period' }, clock: { displayValue: '0:00' }, text: 'Start of the 2nd', awayScore: 1, homeScore: 1, wallclock: new Date(Date.parse(NOW) - 14 * 60000).toISOString() }];
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    });
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#detail .dt-score').first()).toBeVisible();
    const second = await other(context);
    await page.locator('#detail').getByRole('button', { name: 'Sync to your stream' }).click();
    const sec = page.locator('.dt-sync [name="sec"]');
    await sec.fill('45');
    await second.evaluate(() => window.HP.settings.set({ userName: 'Sam' }));
    await expect.poll(() => page.evaluate(() => window.HP.settings.get().userName)).toBe('Sam');
    await expect(sec).toHaveValue('45');
    await expect(sec).toBeFocused();
  });
});

test.describe('another tab saving, with the players picker or a page layout open', () => {
  const other = async (context) => { const p = await context.newPage(); await p.goto('/'); return p; };

  test('keeps the keyboard on the same player', async ({ page, context }) => {
    await page.goto('/');
    const second = await other(context);
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('button', { name: 'Players', exact: true }).click();
    const player = page.locator('#roster .pp').nth(1);
    await player.focus();
    await second.evaluate(() => window.HP.favs.toggleTeam('nhl', '6'));
    await expect.poll(() => page.evaluate(() => window.HP.favs.isTeam('nhl', '6'))).toBe(true);
    await expect(player).toBeFocused();
  });

  test('takes away the Undo of a page layout reset', async ({ page, context }) => {
    await page.goto('/#/team/nhl/29');
    const second = await other(context);
    await page.getByRole('button', { name: 'Rearrange this page' }).click();
    const reset = page.locator('#detail').getByRole('button', { name: 'Reset', exact: true });
    await reset.click();
    await page.locator('.toast.undo-state').getByRole('button', { name: 'Undo' }).click();
    await reset.click();
    await expect(page.locator('.toast.undo-state')).toBeVisible();
    await second.evaluate(() => window.HP.settings.set({ userName: 'Sam' }));
    await expect(page.locator('.toast.undo-state')).toHaveCount(0);
  });
});

test.describe('another tab saving while the picker search has the keyboard', () => {
  test('leaves the caret where it was', async ({ page, context }) => {
    await page.goto('/');
    const second = await context.newPage();
    await second.goto('/');
    await ui(page).openSettings();
    await ui(page).drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    const box = page.locator('#picker-q');
    await box.fill('ton');
    await box.evaluate((el) => el.setSelectionRange(1, 1));
    await second.evaluate(() => window.HP.favs.toggleTeam('nhl', '6'));
    await expect.poll(() => page.evaluate(() => window.HP.favs.isTeam('nhl', '6'))).toBe(true);
    await expect(box).toBeFocused();
    expect(await box.evaluate((el) => el.selectionStart)).toBe(1);
  });
});
