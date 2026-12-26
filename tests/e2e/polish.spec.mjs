/* Visual details: dropdown sizing, card headers, story cards, team tints and the layout of a game page. */
import { test, expect, expectAccessible } from './fixtures.mjs';

const box = (loc) => loc.evaluate((el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom }; });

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

  test('a live team card is marked by a stripe and a glow, not a ring all round', async ({ page }) => {
    await page.goto('/nhl');
    const shadow = await page.locator('.hero.live').evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).toContain('4px 0px 0px 0px inset');
    expect(shadow).not.toContain('0px 0px 0px 1px');
  });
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
    await expect(d.locator('.dt-play')).toHaveCount(10);
  });

  test('a short card with no partner takes the whole row', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#/game/nhl/9005'); // three short cards: team stats, leaders, scoring
    const d = page.locator('#detail');
    const scoring = d.getByRole('region', { name: 'Scoring', exact: true });
    await expect(scoring).toBeVisible();
    expect((await box(scoring)).w).toBeCloseTo((await box(d.locator('.dt-pair'))).w, 0);
    await expectAccessible(page, 'game page', '#detail');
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
