import { test, expect, ui, expectAccessible } from './fixtures.mjs';

test.describe('accessibility and mobile ergonomics', () => {
  test('skip link becomes visible on focus and moves focus without changing the hash', async ({ page }) => {
    await page.goto('/');
    const skip = page.locator('a.skip-link');
    await skip.focus();
    const box = await skip.boundingBox();
    expect(box.width).toBeGreaterThan(80);
    expect(box.height).toBeGreaterThan(24);
    const beforeHash = await page.evaluate(() => location.hash);
    await page.keyboard.press('Enter');
    await expect(page.locator('#main')).toBeFocused();
    expect(await page.evaluate(() => location.hash)).toBe(beforeHash);

    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).not.toHaveText('Loading…');
    await skip.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#dt-h')).toBeFocused();
    await expect(page.locator('#detail')).toBeVisible();
  });

  test('form controls carry id or name across dashboard, edit options, drawer and stats pages', async ({ page }) => {
    const missing = () => page.evaluate(() => [...document.querySelectorAll('input, select, textarea')]
      .filter((el) => !el.id && !el.name)
      .map((el) => el.outerHTML.slice(0, 120)));

    await page.goto('/');
    await expect(ui(page).widget('standings').locator('#st-group')).toBeVisible();
    expect(await missing(), 'dashboard controls').toEqual([]);

    await ui(page).openSettings();
    expect(await missing(), 'settings drawer controls').toEqual([]);
    await page.keyboard.press('Escape');

    await page.locator('#edit-layout').click();
    const deskTopH = Math.round((await page.locator('.top').boundingBox()).height);
    const deskTrayTop = await page.locator('.edit-tray').evaluate((e) => parseFloat(getComputedStyle(e).top));
    expect(deskTrayTop).toBeGreaterThanOrEqual(deskTopH);
    await ui(page).widget('standings').getByRole('button', { name: /options/i }).click();
    expect(await missing(), 'widget options controls').toEqual([]);
    await page.locator('#edit-layout').click();

    await page.goto('/#/stats/nhl/offensive');
    await expect(page.locator('#detail .dt-full')).toBeVisible();
    expect(await missing(), 'stats page controls').toEqual([]);
  });

  test('above-the-fold logos load eagerly while standings logos stay lazy', async ({ page }) => {
    await page.goto('/');
    const heroLogo = ui(page).widget('myteams').locator('.hero img.logo').first();
    await expect(heroLogo).toBeAttached();
    expect(await heroLogo.getAttribute('loading')).toBeNull();
    expect(await heroLogo.getAttribute('decoding')).toBe('async');

    const tonightLogo = ui(page).widget('tonight').locator('img.logo').first();
    if (await tonightLogo.count()) {
      expect(await tonightLogo.getAttribute('loading')).toBeNull();
      expect(await tonightLogo.getAttribute('decoding')).toBe('async');
    }

    const standLogo = ui(page).widget('standings').locator('img.logo').first();
    await expect(standLogo).toBeAttached();
    expect(await standLogo.getAttribute('loading')).toBe('lazy');
    expect(await standLogo.getAttribute('decoding')).toBe('async');

    await page.goto('/#/game/nhl/9005');
    const dtLogo = page.locator('#detail .dt-hero img.logo').first();
    await expect(dtLogo).toBeAttached();
    expect(await dtLogo.getAttribute('loading')).toBeNull();
    expect(await dtLogo.getAttribute('decoding')).toBe('async');

    await page.goto('/#/team/nhl/29');
    const teamLogo = page.locator('#detail .dt-hero img.logo').first();
    await expect(teamLogo).toBeAttached();
    expect(await teamLogo.getAttribute('loading')).toBeNull();

    await page.goto('/#/player/nhl/5001');
    const playerLogo = page.locator('#detail .dt-hero img.logo').first();
    await expect(playerLogo).toBeAttached();
    expect(await playerLogo.getAttribute('loading')).toBeNull();

    await page.goto('/#/game/ncaam/9201');
    await expect(page.locator('#dt-h')).not.toHaveText('Loading…');
    await expect(page.locator('#detail .dt-hero .rank').first()).toBeVisible();
    const rankedLogo = page.locator('#detail .dt-hero img.logo').first();
    expect(await rankedLogo.getAttribute('loading')).toBeNull();
  });

  test('scrollable table wrappers, headings, closed drawer visibility, and desktop targets', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('myteams').locator('h2')).toHaveText('My teams');
    await expect(page.locator('#drawer')).toHaveCSS('visibility', 'hidden');

    const stWrap = ui(page).widget('standings').locator('.st-wrap');
    await expect(stWrap).toHaveAttribute('tabindex', '0');
    await expect(stWrap).toHaveAttribute('role', 'group');
    await expect(stWrap).toHaveAttribute('aria-label', /standings/i);

    const sortBtns = await ui(page).widget('standings').locator('.dt-sort').evaluateAll((els) => els.map((e) => {
      const r = e.getBoundingClientRect();
      return { text: e.textContent.trim(), w: r.width, h: r.height };
    }));
    expect(sortBtns.length).toBeGreaterThan(0);
    for (const b of sortBtns) {
      expect(b.w, `sort button "${b.text}" width`).toBeGreaterThanOrEqual(24);
      expect(b.h, `sort button "${b.text}" height`).toBeGreaterThanOrEqual(24);
    }

    await expectAccessible(page, 'dashboard accessibility pass');
    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).not.toHaveText('Loading…');
    await expectAccessible(page, 'game detail accessibility pass', '#detail');
  });
});

test.describe('welcome first-visit eager logos', () => {
  test.use({ savedSettings: false });
  test('first visible team logos load eagerly', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Pick teams' }).click();
    const first = page.locator('#welcome .team-opt img.logo').first();
    await expect(first).toBeAttached();
    expect(await first.getAttribute('loading')).toBeNull();
    expect(await first.getAttribute('decoding')).toBe('async');
  });
});

test.describe('mobile sticky offsets and coarse touch targets', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('syncs --top-h so detail bar and edit tray clear the compact mobile header with 44px targets', async ({ page }) => {
    await page.goto('/');
    const topBox = await page.locator('.top').boundingBox();
    expect(topBox.height).toBeLessThanOrEqual(105);
    const varH = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')));
    expect(Math.abs(varH - Math.round(topBox.height))).toBeLessThanOrEqual(1);

    for (const sel of ['.top .icon-btn', '#tabs .tab', '#tabs-all']) {
      const heights = await page.locator(sel).evaluateAll((els) => els.filter((e) => e.offsetParent !== null).map((e) => e.getBoundingClientRect().height));
      expect(heights.length, sel).toBeGreaterThan(0);
      for (const h of heights) expect(h, `${sel} height`).toBeGreaterThanOrEqual(44);
    }

    await expectAccessible(page, 'mobile dashboard');

    await page.goto('/#/game/nhl/9005');
    await expect(page.locator('#dt-h')).not.toHaveText('Loading…');
    const dtInfo = await page.locator('#detail .dt-bar').evaluate((e) => {
      const cs = getComputedStyle(e);
      return { top: cs.top, pos: cs.position };
    });
    expect(dtInfo.pos).toBe('sticky');
    expect(Math.abs(parseFloat(dtInfo.top) - Math.round(topBox.height))).toBeLessThanOrEqual(1);
    await expectAccessible(page, 'mobile game detail', '#detail');
  });
});

test.describe('clock widget options coverage', () => {
  test.use({ savedSettings: { widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto', 'clock.color': 'custom', 'clock.seconds': 'true' } } });
  test('checked switch and custom color input have names and render visible', async ({ page }) => {
    await page.goto('/');
    await page.locator('#edit-layout').click();
    const optsBtn = ui(page).widget('clock').locator('[data-act="widget-opts"]');
    await optsBtn.click();
    await expect(page.locator('input[name="clock.seconds"]')).toBeChecked();
    await expect(page.locator('input[name="clock.colorHex"]')).toBeVisible();
    const missing = await page.evaluate(() => [...document.querySelectorAll('input, select, textarea')].filter((el) => !el.id && !el.name).length);
    expect(missing).toBe(0);
    await page.locator('select[name="clock.color"]').selectOption('style');
    await page.locator('input[name="clock.seconds"]').uncheck();
    await optsBtn.click();
    await optsBtn.click();
    await expect(page.locator('input[name="clock.seconds"]')).not.toBeChecked();
    await expect(page.locator('input[name="clock.colorHex"]')).toBeHidden();
  });
});

test.describe('rankings and season selects (multi-league)', () => {
  test.use({ savedSettings: { layout: [{ cols: '1-1', items: [['rankings'], ['season']] }], leagues: ['nhl', 'ncaaf', 'ncaam'], widgetPrefs: { 'rankings.league': 'ncaam' } } });
  test('renders named selects across multiple leagues and lg-tag on a single college tab', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('select[name="rankings.league"]')).toBeVisible();
    await expect(page.locator('select[name^="rankings.poll:"]')).toBeVisible();
    await expect(page.locator('select[name^="season.league:"]')).toBeVisible();
    const rWrap = ui(page).widget('rankings').locator('.st-wrap');
    await expect(rWrap).toHaveAttribute('tabindex', '0');
    await expect(rWrap).toHaveAttribute('role', 'group');

    await ui(page).tab('NCAAM').click();
    await expect(ui(page).widget('rankings').locator('.lg-tag')).toHaveText('NCAAM');
  });
});

test.describe('season select (single league)', () => {
  test.use({ savedSettings: { layout: [{ cols: '1', items: [['season']] }], leagues: ['nhl'] } });
  test('renders lg-tag when only one league is available', async ({ page }) => {
    await page.goto('/');
    await expect(ui(page).widget('season').locator('.lg-tag')).toHaveText('NHL');
  });
});

test.describe('browser notifications switch', () => {
  test.use({ savedSettings: { alertBrowser: true } });
  test('checked browser notifications checkbox keeps its name attribute', async ({ page }) => {
    await page.addInitScript(() => { window.Notification = Object.assign(function Notification() {}, { permission: 'granted' }); });
    await page.goto('/');
    await ui(page).openSettings();
    await expect(page.locator('input[name="alertBrowser"]')).toBeChecked();
  });
});

test.describe('compact list hero logos', () => {
  test.use({ savedSettings: { heroStyle: 'list', favorites: { nhl: { teams: ['29'], players: [] }, ncaam: { teams: ['349'], players: [] } } } });
  test('loads compact list row logos eagerly across multiple leagues', async ({ page }) => {
    await page.goto('/');
    const logos = ui(page).widget('myteams').locator('.hl-row img.logo');
    await expect(logos).toHaveCount(2);
    for (const attrs of await logos.evaluateAll((els) => els.map((e) => ({ loading: e.getAttribute('loading'), decoding: e.getAttribute('decoding') })))) {
      expect(attrs.loading).toBeNull();
      expect(attrs.decoding).toBe('async');
    }
  });
});

test('the header tabs are links to their sports, with the open one marked', async ({ page, context }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Leagues' });
  await expect(nav.getByRole('tab')).toHaveCount(0);
  const nhl = nav.getByRole('link', { name: 'NHL', exact: true });
  await expect(nhl).toHaveAttribute('href', '/nhl');
  await expect(nav.getByRole('link', { name: 'My Sports' })).toHaveAttribute('href', './#home');
  await nhl.focus();
  await page.keyboard.press('ArrowRight'); // arrows no longer switch tab (and fetch) on the way past
  await expect(page).toHaveURL(/\/$/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/nhl$/);
  await expect(nhl).toHaveAttribute('aria-current', 'page');
  await expect(nhl).toBeFocused();
  await expect(nav.locator('[aria-current]')).toHaveCount(1);
  await page.setViewportSize({ width: 1280, height: 800 }); // the pinned My Sports keeps its selected fill
  await nav.getByRole('link', { name: 'My Sports' }).click();
  const fill = (name) => nav.getByRole('link', { name, exact: true }).evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect.poll(async () => (await fill('My Sports')) === (await page.evaluate(() => { const d = document.body.appendChild(document.createElement('i')); d.style.background = 'var(--surface2)'; const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }))).toBe(true);
  await nav.getByRole('link', { name: 'NHL', exact: true }).click();
  const opened = context.waitForEvent('page');
  await nav.getByRole('link', { name: 'NBA', exact: true }).click({ modifiers: ['ControlOrMeta'] }); // the browser's own new tab
  await (await opened).close();
  await expect(page).toHaveURL(/\/nhl$/);
});

test('the Glow background is a fixed layer behind the page, and no button in a form submits by accident', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-w]').first().waitFor();
  await page.evaluate(() => { document.documentElement.dataset.bg = 'glow'; });
  const layer = await page.evaluate(() => { const s = getComputedStyle(document.body, '::before'); return [s.position, s.zIndex, s.backgroundImage.includes('radial-gradient'), getComputedStyle(document.body).backgroundAttachment]; });
  expect(layer).toEqual(['fixed', '-1', true, 'scroll']);
  expect(await page.locator('form button:not([type])').count()).toBe(0);
});

test('tabbing through the header brings each tab fully clear of the pinned ones', async ({ page }) => {
  for (const width of [390, 960, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/ncaam');
    await page.locator('#tabs [aria-current]').waitFor();
    const tabs = page.locator('#tabs a.tab');
    const count = await tabs.count();
    await tabs.first().focus();
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 1; i < count; i++) {
        await page.keyboard.press(key);
        const covered = await page.evaluate(() => {
          const el = document.activeElement, r = el.getBoundingClientRect();
          return [r.left + 8, r.left + r.width / 2, r.right - 8].filter((x) => !el.contains(document.elementFromPoint(x, r.top + r.height / 2))).length;
        });
        expect(covered, `${await page.evaluate(() => document.activeElement.textContent)} at ${width}px, ${key}`).toBe(0);
      }
    }
  }
});
