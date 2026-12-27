/* Visual details: dropdown sizing, card headers, story cards, team tints and the layout of a game page. */
import { test, expect, expectAccessible } from './fixtures.mjs';
import { espnRespond } from '../fixtures/espn.mjs';

const box = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; });

/** Answers one game's summary with the fake feed's, changed by `edit`. */
const editSummary = (page, id, edit) => page.route(new RegExp(`/summary\\?event=${id}`), (route) => {
  const { status, body } = espnRespond(route.request().url());
  edit(body);
  return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
});

/** The period names drawn under a chart. */
const periodLabels = (page, chart) => page.locator('#detail').getByRole('region', { name: chart }).locator('svg text').filter({ hasNotText: /%$|^[+-]?\d+$/ });

/** How big a chart label is on screen, in CSS pixels, once the drawing is scaled. */
const labelPx = (svg) => svg.evaluate((el) => parseFloat(getComputedStyle(el.querySelector('.wp-lbl')).fontSize) * el.getBoundingClientRect().width / el.viewBox.baseVal.width);

const CLEAR_TONIGHT = { layout: [{ cols: '1', items: [['tonight', 'standings', 'news']] }], widgetPrefs: { 'tonight.header': 'hide', 'tonight.bg': 'clear' } };

test.describe('dashboard details', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['leaders', 'myteams']] }] } });

  test('a dropdown is as wide as what it shows, not the whole row', async ({ page }) => {
    await page.goto('/nhl');
    const selects = page.locator('[data-w="leaders"] .st-pick select');
    await expect(selects.first()).toBeVisible();
    for (const s of await selects.all()) expect((await box(s)).w).toBeLessThan(260);
    await selects.first().selectOption({ index: 0 });
    await expectAccessible(page, 'themed dropdowns', '[data-w="leaders"]');
  });

  test('a live team card is marked by an even outline all round and a glow', async ({ page }) => {
    await page.goto('/nhl');
    const style = await page.locator('.hero.live').evaluate((el) => { const s = getComputedStyle(el); return { shadow: s.boxShadow, top: s.borderTopColor, left: s.borderLeftColor }; });
    expect(style.shadow).toContain('0px 0px 0px 1px');
    expect(style.shadow).not.toContain('inset');
    expect(style.top).toBe(style.left);
    await page.locator('.hero.live').hover();
    await expect.poll(() => page.locator('.hero.live').evaluate((el) => getComputedStyle(el).borderTopColor)).toBe(style.top);
  });

  for (const theme of ['contrast', 'contrast-dark']) {
    test.describe(theme, () => {
      test.use({ savedSettings: { theme } });
      test('a live team card keeps its outline where cards have no shadow', async ({ page }) => {
        await page.goto('/nhl');
        const shadow = await page.locator('.hero.live').evaluate((el) => getComputedStyle(el).boxShadow);
        expect(shadow).toContain('0px 0px 0px 1px');
      });
    });
  }
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, savedSettings: CLEAR_TONIGHT });

  test('a news header keeps its title and full screen button on one line, with the filter below', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-w="news"]');
    const title = await box(card.locator('.card-h h2'));
    const full = await box(card.locator('[data-act="open-full"]'));
    const filter = await box(card.locator('.news-filter'));
    expect(full.y).toBeLessThan(title.bottom);
    expect(filter.y).toBeGreaterThanOrEqual(full.bottom);
  });

  test('Watch tonight with no title or card leaves no stray button under it', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-w="tonight"]');
    await expect(card.locator('.row').first()).toBeVisible();
    await expect(card.locator('[data-act="open-full"]')).toBeHidden();
    expect((await box(card)).bottom - (await box(card.locator('.row').last())).bottom).toBeLessThan(8);
  });

  test('a followed team keeps its highlight on the pinned name of a clear card', async ({ page }) => {
    await page.goto('/');
    await page.locator('[data-w="standings"] tr.fav').first().waitFor();
    const same = await page.locator('[data-w="standings"]').evaluate((w) => {
      w.dataset.surface = 'clear';
      const cell = (row) => getComputedStyle(row.querySelector('td')).backgroundColor;
      return cell(w.querySelector('tr.fav')) === cell(w.querySelector('tbody tr:not(.fav)'));
    });
    expect(same).toBe(false);
  });

  test('a standings table keeps the team names in place while it slides', async ({ page }) => {
    await page.goto('/');
    const wrap = page.locator('[data-w="standings"] .st-wrap');
    const team = wrap.locator('tbody td:first-child').first();
    await expect(team).toBeVisible();
    const before = await box(team);
    expect(await wrap.evaluate((el) => { el.scrollLeft = el.scrollWidth; return el.scrollLeft; }), 'the table is wide enough to slide').toBeGreaterThan(0);
    expect((await box(team)).x).toBeCloseTo(before.x, 0);
  });

  for (const [game, chart] of [['nba/9101', 'Win probability'], ['nhl/9005', 'Scoring timeline']]) {
    test(`the ${chart.toLowerCase()} labels stay readable`, async ({ page }) => {
      await page.goto(`/#/game/${game}`);
      const svg = page.locator('#detail').getByRole('region', { name: chart }).locator('svg.wp-svg');
      await expect(svg).toBeVisible();
      expect(await labelPx(svg)).toBeGreaterThanOrEqual(11);
    });
  }
});

test.describe('on a tablet', () => {
  test.use({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, savedSettings: CLEAR_TONIGHT });

  test('the Watch tonight full screen button sits at the end of the first row', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('[data-w="tonight"]');
    const row = await box(card.locator('.row').first());
    const full = card.locator('[data-act="open-full"]');
    await expect(full).toBeVisible();
    const b = await box(full);
    expect(b.y).toBeLessThan(row.bottom);
    expect((await box(card.locator('.row').first().locator('.dt-chev'))).right).toBeLessThanOrEqual(b.x);
  });
});

test.describe('Escape on an open dropdown', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['standings']] }] } });

  const open = async (page, select) => {
    await select.click();
    await expect.poll(() => select.evaluate((s) => s.matches(':open'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect.poll(() => select.evaluate((s) => s.matches(':open'))).toBe(false);
  };

  test('closes the list and leaves the stats page open', async ({ page }) => {
    await page.goto('/#/stats/nba/offense');
    await open(page, page.locator('#detail select').first());
    await expect(page.locator('#detail')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#detail')).toBeHidden();
  });

  test('closes the list and leaves the full screen widget open', async ({ page }) => {
    await page.goto('/nhl');
    await page.locator('[data-w="standings"] [data-act="open-full"]').click();
    await open(page, page.locator('#wfull select').first());
    await expect(page.locator('#wfull')).toBeVisible();
  });
});

test.describe('a game page', () => {
  test('names only as many innings under a timeline as there is room for', async ({ page }) => {
    const nth = (n) => `${n}${['st', 'nd', 'rd'][n - 1] || 'th'} Inning`;
    await editSummary(page, 9003, (body) => { // the home side scores once an inning for twenty innings, and never trails
      body.plays = Array.from({ length: 20 }, (_, i) => ({ id: `r${i}`, period: { number: i + 1, displayValue: nth(i + 1) }, awayScore: 0, homeScore: i + 1, scoringPlay: true, text: `Run ${i + 1}` }));
    });
    await page.goto('/#/game/nhl/9003');
    const labels = periodLabels(page, 'Scoring timeline');
    await expect(labels.first()).toHaveText('1st');
    expect(await labels.count()).toBeLessThan(14);
    const xs = await labels.evaluateAll((els) => els.map((e) => e.x.baseVal[0].value));
    xs.slice(1).forEach((x, i) => expect(x - xs[i]).toBeGreaterThanOrEqual(46));
  });

  test('thins the period names of a very long win probability chart', async ({ page }) => {
    await editSummary(page, 9101, (body) => { // fourteen periods
      body.plays = Array.from({ length: 14 }, (_, i) => ({ id: `w${i}`, period: { number: i + 1, displayValue: `${i + 1}` }, text: `Play ${i}` }));
      body.winprobability = body.plays.map((p, i) => ({ homeWinPercentage: 0.4 + (i % 3) / 10, playId: p.id }));
    });
    await page.goto('/#/game/nba/9101');
    await expect(periodLabels(page, 'Win probability').first()).toBeVisible();
    await expect(periodLabels(page, 'Win probability')).toHaveCount(7);
  });

  test('lists a star whose team the feed leaves out', async ({ page }) => {
    await editSummary(page, 9003, (body) => {
      body.header.competitions[0].status.featuredAthletes = [{ name: 'firstStar', displayName: 'First Star', athlete: { displayName: 'Loose Skater' } }];
    });
    await page.goto('/#/game/nhl/9003');
    await expect(page.locator('#detail').getByRole('region', { name: 'Three stars' })).toContainText('First Star: Loose Skater');
  });

  test('keeps the zero of a one-sided timeline on its line', async ({ page }) => {
    await page.goto('/#/game/nhl/9003'); // the home team never led
    const svg = page.locator('#detail').getByRole('region', { name: 'Scoring timeline' }).locator('svg');
    await expect(svg).toBeVisible();
    const gap = await svg.evaluate((el) => Math.abs(el.querySelector('.wp-mid').y1.baseVal.value - [...el.querySelectorAll('text')].find((t) => t.textContent === '0').y.baseVal[0].value));
    expect(gap).toBeLessThanOrEqual(10);
  });

  const titles = (page) => page.locator('#detail .dt-grid').getByRole('heading', { level: 2 }).allTextContents();

  test('puts the box score above the play list, which starts with ten plays', async ({ page }) => {
    await page.goto('/#/game/nhl/9005');
    const d = page.locator('#detail');
    await expect(d.getByRole('region', { name: 'Box score' })).toBeVisible();
    const order = await titles(page);
    expect(order.indexOf('Box score')).toBeLessThan(order.indexOf('Play by play'));
    await page.goto('/#/game/nhl/9001'); // a game with shot maps: they come before the box score
    await expect(d.getByRole('region', { name: 'Shot map' })).toBeVisible();
    const finished = await titles(page);
    expect(finished.indexOf('Shot map')).toBeLessThan(finished.indexOf('Box score'));
    await page.goto('/#/game/nhl/9005');
    await expect(d.locator('.dt-play')).toHaveCount(10);
  });

  test('short cards stack in two columns without a hole under the short one', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/game/nhl/9003'); // finished: team stats, leaders, three stars, scoring
    const d = page.locator('#detail');
    const cards = d.locator('.dt-pair .dt-card');
    await expect(cards).toHaveCount(4);
    await expect(d.locator('.dt-pair .dt-ld').first()).toBeVisible();
    const boxes = await Promise.all((await cards.all()).map(box));
    const columns = [...new Set(boxes.map((b) => Math.round(b.x)))];
    expect(columns).toHaveLength(2);
    const gap = await d.locator('.dt-pair').evaluate((el) => parseFloat(getComputedStyle(el).columnGap));
    for (const x of columns) { // each card starts one gap under the one above it
      const col = boxes.filter((b) => Math.round(b.x) === x).sort((a, b) => a.y - b.y);
      col.slice(1).forEach((b, i) => expect(b.y - col[i].y - col[i].h).toBeCloseTo(gap, 0));
    }
    const next = await box(d.locator('.dt-pair + *'));
    expect(next.y - Math.max(...boxes.map((b) => b.y + b.h))).toBeCloseTo(gap, 0); // no doubled space before the next card
    await expectAccessible(page, 'game page', '#detail');
  });

  test('a short card with no partner takes the whole row', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await editSummary(page, '9003', (body) => {
      body.boxscore = { teams: [], players: [] };
      body.leaders = [];
      body.header.competitions[0].status.featuredAthletes = [];
    });
    await page.goto('/#/game/nhl/9003'); // only the scoring list is left
    const d = page.locator('#detail');
    const scoring = d.getByRole('region', { name: 'Scoring', exact: true });
    await expect(scoring).toBeVisible();
    await expect(d.locator('.dt-pair .dt-card')).toHaveCount(1);
    expect((await box(scoring)).w).toBeCloseTo((await box(d.locator('.dt-pair'))).w, 0);
  });

  test('a lone Last 10 strip sits in the middle', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/game/nhl/9003');
    const l10 = page.locator('#detail .dt-l10');
    const side = l10.locator('.dt-l10-side').filter({ has: page.locator('.form') });
    await expect(side).toHaveCount(1);
    const a = await box(l10), b = await box(side);
    expect(Math.abs((b.x - a.x) - (a.right - b.right))).toBeLessThan(2);
  });
});

test.describe('story cards', () => {
  test.use({ viewport: { width: 1440, height: 900 }, savedSettings: { layout: [{ cols: '1', items: [['news']] }] } });

  test('a story with no picture gets a drawn one of the same shape', async ({ page }) => {
    await page.goto('/nhl');
    const art = page.locator('[data-w="news"] .news-art').first();
    await expect(art).toBeVisible();
    const b = await box(art);
    expect(b.w / b.h).toBeCloseTo(16 / 9, 1);
  });

  test('a picture that fails to load is replaced by a drawn one', async ({ page }) => {
    await page.goto('/nhl');
    const img = page.locator('[data-w="news"] .news img').first();
    await expect(img).toBeAttached();
    const card = page.locator('[data-w="news"] .news').filter({ has: page.locator('img') }).first();
    const headline = await card.locator('.h').textContent();
    await img.evaluate((el) => el.dispatchEvent(new Event('error')));
    await expect(page.locator('[data-w="news"] .news').filter({ hasText: headline }).locator('.news-art')).toBeVisible();
  });
});
