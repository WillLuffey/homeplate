import { test, expect, ui, expectAccessible } from './fixtures.mjs';
import { espnEvent, espnRespond, WORLD } from '../fixtures/espn.mjs';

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
      await expect(live.locator('.tkt-line, .tkt-people, .tkt-tape')).toHaveCount(0);
      await expect(live.locator('.tkt-stat dt')).toHaveText(['After this']); // a date and an opponent give nothing away
      const list = live.locator('.tkt-stats');
      const wide = await live.evaluate((el) => el.getBoundingClientRect().width >= 620);
      await expect(list).toBeVisible({ visible: wide }); // no empty gap on a narrow ticket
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

test.describe('a ticket with a past result to hide', () => {
  test.use({ savedSettings: following('stub', { hideScores: true, favorites: { nhl: { teams: ['13'], players: [] } } }) });

  test('says the last result is hidden and leaves out form and the season series', async ({ page }) => {
    await page.goto('/');
    const next = card(page, 'New York Rangers');
    await expect(next.locator('.tkt-stats')).toContainText('Hidden');
    await expect(next.locator('.tkt-stats')).not.toContainText(/Season vs|[0-9]–[0-9]/);
    await expect(next.locator('.form-pip')).toHaveCount(0);
  });
});

test.describe('tickets with the widget’s own options', () => {
  test.use({ savedSettings: following('vintage', { widgetPrefs: { 'myteams.bg': 'clear', 'myteams.pad': 'small' } }) });

  test('vintage stays cream on a transparent widget, and Small padding leaves no gap around the strip', async ({ page }) => {
    await page.goto('/');
    const live = card(page, 'Columbus Blue Jackets');
    await expect(mine(page)).toHaveAttribute('data-surface', 'clear');
    await expect(live).toHaveCSS('background-color', 'rgb(243, 232, 204)');
    await expect(live).toHaveCSS('padding-top', '0px');
  });
});

test.describe('which team is the main one on a tear-off stub', () => {
  test.use({ savedSettings: following('stub', { mainTeam: 'nhl:29' }) });

  test('the other teams’ stars are outlines', async ({ page }) => {
    await page.goto('/');
    await expect(card(page, 'Edmonton Oilers').locator('button.hero-star')).toHaveCSS('color', 'rgba(0, 0, 0, 0)');
    await expect(card(page, 'Columbus Blue Jackets').locator('.hero-star.main')).not.toHaveCSS('color', 'rgba(0, 0, 0, 0)');
  });
});

/** The fake feed with each answer's games passed through `change` (which gets the list and the address). */
const feed = (page, change) => page.route(/^https:\/\/site(\.web)?\.api\.espn\.com\//, (route) => {
  const url = route.request().url();
  const { status, body } = espnRespond(url);
  const json = structuredClone(body);
  if (json.events) json.events = change(json.events, url);
  return route.fulfill({ status, json, headers: { 'access-control-allow-origin': '*' } });
});
const game = (id, day, away, home, state, score) => espnEvent({ id, day, time: '19:00', away, home, state, score, lines: score && [[score[0]], [score[1]]], status: state === 'post' ? 'Final' : `${day} 7:00 PM` });

test.describe('a ticket with meetings behind it', () => {
  test.use({ savedSettings: following('stub', { favorites: { nhl: { teams: ['29'], players: [] } } }) });

  test('before the game shows form, the last result and the season series', async ({ page }) => {
    const met = [game('9901', '2026-01-03', 'EDM', 'CBJ', 'post', [1, 4]), game('9902', '2026-01-05', 'CBJ', 'EDM', 'post', [2, 3])];
    // Tonight's game is over, so the next one (against the Oilers) is on the card.
    const over = game('9005', '2026-01-15', 'PIT', 'CBJ', 'post', [1, 2]);
    await feed(page, (events, url) => [...events.map((e) => (e.id === '9005' ? over : e)), ...(url.includes('/teams/29/schedule') ? met : [])]);
    await page.goto('/');
    const stats = card(page, 'Columbus Blue Jackets').locator('.tkt-stats');
    await expect(stats).toContainText('Season vs EDM');
    await expect(stats.locator('.tkt-stat', { hasText: 'Season vs EDM' }).locator('dd')).toHaveText('1–1');
    await expect(stats.locator('.tkt-stat', { hasText: 'Last game' })).toContainText('W 2–1 vs PIT');
    await expect(stats.locator('.form-pip:visible').first()).toBeVisible();
  });

  test('without probable starters names players to watch', async ({ page }) => {
    await feed(page, (events) => events.filter((e) => e.id !== '9005').map((e) => {
      e.competitions[0].competitors.forEach((c) => {
        delete c.probables;
        c.leaders = [{ shortDisplayName: 'G', leaders: [{ displayValue: '21', athlete: { id: '1', shortName: `${c.team.abbreviation} Scorer` } }] }];
      });
      return e;
    }));
    await page.goto('/');
    const people = card(page, 'Columbus Blue Jackets').locator('.tkt-people');
    await expect(people).toContainText('CBJ players to watch');
    await expect(people).toContainText('CBJ Scorer');
  });
});

test.describe('a ticket for a team with no game coming', () => {
  test.use({ savedSettings: following('vintage', { mainTeam: 'nhl:21', favorites: { nhl: { teams: ['21'], players: [] } } }) });

  test('keeps the record and place on the stub', async ({ page }) => {
    await page.goto('/');
    const leafs = card(page, WORLD.nhl.teams.TOR[1]);
    await expect(leafs.locator('.tkt-stats')).toContainText('Record');
    await expect(leafs.locator('.tkt-stats')).toContainText('Atlantic');
    await expect(leafs.locator('.tkt-people')).toHaveCount(0);
  });
});

test.describe('a tear-off stub in a light team color', () => {
  test.use({ savedSettings: following('stub', { favorites: { nba: { teams: ['9'], players: [] } } }) });

  test('writes its band in dark ink', async ({ page }) => {
    await page.goto('/');
    await expect(card(page, 'Golden State Warriors').locator('.lbl .tn')).toHaveCSS('color', 'rgb(11, 13, 18)');
  });
});

test.describe('a wide ticket', () => {
  test.use({ viewport: { width: 1440, height: 900 }, savedSettings: following('stub', { favorites: { nhl: { teams: ['29'], players: [] } } }) });
  const many = Array.from({ length: 8 }, (_, i) => game(`99${10 + i}`, `2026-01-0${i + 1}`, 'WSH', 'CBJ', 'post', [1, 4]));

  test('compares both teams, lists ten results and names the game after this one', async ({ page }) => {
    await feed(page, (events, url) => [...events, ...(url.includes('/teams/29/schedule') ? many : [])]);
    await page.goto('/');
    const live = card(page, 'Columbus Blue Jackets');
    const tape = live.getByRole('table', { name: 'Team comparison' });
    await expect(tape).toBeVisible();
    await expect(tape).toContainText('Place');
    await expect(tape).toContainText('Goal diff');
    await expect(tape.getByRole('row', { name: /^Place/ })).toHaveText(/^Place\d+(st|nd|rd|th)\d+(st|nd|rd|th)$/); // one division, so it goes unnamed
    await expect(live.locator('.tkt-stat.tkt-wide')).toContainText('Tomorrow vs EDM');
    // Narrower, the extras step aside and the header keeps to one line.
    const height = async () => (await live.locator('.lbl').boundingBox()).height;
    const wide = await height();
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(tape).toBeHidden();
    await expect(live.locator('.tkt-stat.tkt-wide')).toBeHidden();
    expect(Math.abs((await height()) - wide)).toBeLessThan(8);
  });

  test('before a game shows ten results, and five when narrow', async ({ page }) => {
    const over = game('9005', '2026-01-15', 'PIT', 'CBJ', 'post', [1, 2]);
    await feed(page, (events, url) => [...events.map((e) => (e.id === '9005' ? over : e)), ...(url.includes('/teams/29/schedule') ? many : [])]);
    await page.goto('/');
    const form = card(page, 'Columbus Blue Jackets').locator('.tkt-form');
    await expect(form.locator('.form-pip:visible')).toHaveCount(10);
    await expect(form.locator('dt')).toHaveText(/last 10/i, { useInnerText: true });
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(form.locator('.form-pip:visible')).toHaveCount(5);
    await expect(form.locator('dt')).toHaveText(/last 5/i, { useInnerText: true });
  });

  test('names each team’s division when they differ', async ({ page }) => {
    const west = game('9005', '2026-01-15', 'EDM', 'CBJ', 'pre');
    await feed(page, (events) => events.map((e) => (e.id === '9005' ? west : e)));
    await page.goto('/');
    await expect(card(page, 'Columbus Blue Jackets').getByRole('row', { name: /^Place/ })).toContainText('Pacific');
  });

  test('keeps the side stub’s results inside the ticket at any width', async ({ page }) => {
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, heroTicket: 'side' })); });
    const over = game('9005', '2026-01-15', 'PIT', 'CBJ', 'post', [1, 2]);
    await feed(page, (events, url) => [...events.map((e) => (e.id === '9005' ? over : e)), ...(url.includes('/teams/29/schedule') ? many : [])]);
    await page.goto('/');
    const ticket = card(page, 'Columbus Blue Jackets');
    for (const width of [360, 565, 800, 1130, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const strip = ticket.locator('.tkt-form .form:visible');
      await expect(strip).toHaveCount(1);
      const right = async (l) => { const b = await l.boundingBox(); return b.x + b.width; };
      expect(await right(strip), `at ${width}px`).toBeLessThanOrEqual(await right(ticket));
    }
  });

  test('shares one tear line between tickets when a game is missing facts, and fills in its records', async ({ page }) => {
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, heroTicket: 'stub', favorites: { nhl: { teams: ['29', '6'], players: [] } } })); });
    // As ESPN's team schedules give a game still to come: no records and no channels.
    const bare = game('9100', '2026-01-17', 'PIT', 'CBJ', 'pre');
    for (const c of bare.competitions[0].competitors) delete c.records;
    delete bare.competitions[0].broadcasts;
    await feed(page, (events, url) => (url.includes('/teams/29/schedule') ? [game('9099', '2026-01-03', 'EDM', 'CBJ', 'post', [1, 4]), bare] : events.filter((e) => e.id !== '9005')));
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await expect(card(page, 'Columbus Blue Jackets').locator('.hero-team small').first()).toHaveText(/^\d+-\d+-\d+$/);
    const tops = () => mine(page).locator('.tkt-stub').evaluateAll((stubs) => stubs.map((s) => Math.round(s.getBoundingClientRect().top)));
    await expect.poll(async () => { const [a, b] = await tops(); return Math.abs(a - b); }).toBe(0);
    await page.setViewportSize({ width: 390, height: 900 }); // one above the other: each takes only its own height
    await expect.poll(() => mine(page).locator('.tkt-main').evaluateAll((mains) => mains.every((m) => { const set = m.getBoundingClientRect().height; const min = m.style.minHeight; m.style.minHeight = ''; const own = m.getBoundingClientRect().height; m.style.minHeight = min; return Math.abs(set - own) < 1; }))).toBe(true);
  });

  for (const [title, played, want] of [
    ['writes a filled-in hockey record in full, and none for a team missing from the standings', [['9099', '2026-01-03', 'EDM', 'CBJ', 'post', [1, 4]]], [/^\d+-\d+-0$/, '']],
    ['fills in no records before a game is played, when the standings may still be last season’s', [], ['', '']],
  ]) {
    test(title, async ({ page }) => {
      const bare = game('9100', '2026-01-17', 'PIT', 'CBJ', 'pre');
      for (const c of bare.competitions[0].competitors) delete c.records;
      await page.route(/^https:\/\/site(\.web)?\.api\.espn\.com\//, (route) => {
        const url = route.request().url();
        const { status, body } = espnRespond(url);
        const json = structuredClone(body);
        if (json.events) json.events = url.includes('/teams/29/schedule') ? [...played.map((g) => game(...g)), bare] : json.events.filter((e) => e.id !== '9005');
        // The Penguins have no overtime losses, and the Blue Jackets have no row.
        const tables = (node) => {
          if (node.standings) node.standings.entries = node.standings.entries.filter((e) => e.team.id !== '29');
          for (const e of node.standings?.entries || []) if (e.team.id === '16') Object.assign(e.stats.find((x) => x.name === 'otLosses'), { value: 0, displayValue: '0' });
          (node.children || []).forEach(tables);
        };
        if (url.includes('/standings')) tables(json);
        return route.fulfill({ status, json, headers: { 'access-control-allow-origin': '*' } });
      });
      await page.goto('/');
      await expect(card(page, 'Columbus Blue Jackets').locator('.hero-team small')).toHaveText(want);
    });
  }

  test('leaves the comparison out when a team’s record is hidden', async ({ page }) => {
    await page.addInitScript(() => { const s = JSON.parse(localStorage.getItem('hp:settings:v1')); localStorage.setItem('hp:settings:v1', JSON.stringify({ ...s, spoilerTeams: ['nhl:16'] })); });
    await page.goto('/');
    await expect(card(page, 'Columbus Blue Jackets')).toBeVisible();
    await expect(mine(page).locator('.tkt-tape')).toHaveCount(0);
  });
});
