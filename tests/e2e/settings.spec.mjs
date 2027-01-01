import fs from 'node:fs';
import { test, expect, ui, expectAccessible } from './fixtures.mjs';

// The themes, read from the app's own list in js/core.js, and each one's light and dark version.
const LIST = [...fs.readFileSync(new URL('../../site/js/core.js', import.meta.url), 'utf8').match(/HP\.THEMES = \[([\s\S]*?)\n {2}\];/)[1].matchAll(/\{ id: '([a-z]+)'.*\}/g)];
const THEME_IDS = LIST.map((m) => m[1]);
const VERSIONS = LIST.flatMap(([line, id]) => ['light', 'dark'].map((mode) => ({ id, mode, css: (line.match(new RegExp(`${mode}Id: '([a-z-]+)'`)) || [])[1] || (mode === 'light' ? `${id}-light` : id) })));
/** Picks a theme and mode in the theme picker, then closes it. */
async function pick(page, id, mode) {
  const u = ui(page);
  await u.openThemes();
  if (mode) await u.themes.locator(`[data-act="theme-mode"][data-v="${mode}"]`).click();
  await u.themes.locator(`.theme-opt[data-v="${id}"]`).click();
  await page.keyboard.press('Escape');
  await expect(u.themes).toBeHidden();
}

const html = (page) => page.locator('html');
const setting = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('hp:settings:v1')));

test.describe('settings drawer', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('opens, closes with the X, Escape or the backdrop, and returns focus', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await expect(page.locator('#drawer-close')).toBeFocused();
    await expectAccessible(page, 'the settings menu', '#drawer');
    await page.getByRole('button', { name: 'Close settings' }).click();
    await expect(u.drawer).not.toHaveClass(/\bon\b/);
    await expect(page.getByRole('button', { name: 'Customize HomePlate' })).toBeFocused();

    await u.openSettings();
    await page.keyboard.press('Escape');
    await expect(u.drawer).not.toHaveClass(/\bon\b/);

    // The backdrop is only exposed beside the drawer; on a phone the drawer
    // (still sliding in, or covering the width) leaves nothing to click.
    await u.openSettings();
    if (page.viewportSize().width > 600) {
      await page.locator('#scrim').click({ position: { x: 10, y: 300 } });
      await expect(u.drawer).not.toHaveClass(/\bon\b/);
    }
  });

  test('switches keep their own width in the settings rows', async ({ page }) => {
    await ui(page).openSettings();
    const widths = await ui(page).drawer.locator('.field > .switch').evaluateAll((els) => els.map((e) => e.offsetWidth).filter(Boolean));
    expect(widths.length).toBeGreaterThan(3);
    expect(new Set(widths)).toEqual(new Set([42]));
  });

  test('About links to Support HomePlate in a new tab', async ({ page }) => {
    await ui(page).openSettings();
    const link = page.locator('#d-about').getByRole('link', { name: 'Support HomePlate' });
    await expect(link).toHaveAttribute('href', 'https://buymeacoffee.com/homeplate');
    const qr = page.locator('#d-about').getByRole('img', { name: 'QR code for the Support HomePlate link' });
    await qr.scrollIntoViewIfNeeded();
    await expect.poll(() => qr.evaluate((img) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  });

  test('About offers GitHub issue forms and an email for feedback', async ({ page }) => {
    await ui(page).openSettings();
    const box = page.locator('#d-feedback');
    const userAgent = await page.evaluate(() => navigator.userAgent);
    for (const [name, template] of [['Report a bug', 'bug_report.yml'], ['Request a feature', 'feature_request.yml']]) {
      const link = box.getByRole('link', { name });
      const url = new URL(await link.getAttribute('href'));
      expect(url.origin + url.pathname).toBe('https://github.com/willluffey/homeplate/issues/new');
      expect(url.searchParams.get('template')).toBe(template);
      expect(fs.existsSync(new URL(`../../.github/ISSUE_TEMPLATE/${template}`, import.meta.url))).toBe(true);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
    const bug = new URL(await box.getByRole('link', { name: 'Report a bug' }).getAttribute('href'));
    expect(bug.searchParams.get('browser')).toBe(userAgent);
    expect(bug.searchParams.get('where')).toBe('Other'); // the test server is not homeplate.page
    const mail = await box.getByRole('link', { name: 'Email feedback' }).getAttribute('href');
    expect(mail).toMatch(/^mailto:feedback@homeplate\.page\?subject=HomePlate%20feedback&body=/);
    expect(decodeURIComponent(mail)).toContain(userAgent);
    await expectAccessible(page, 'the feedback section', '#drawer');
  });

  test('the footer Feedback button opens Customize at Feedback, and the address can be copied', async ({ page }) => {
    await page.evaluate(() => { window.copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.copied.push(t); } } }); });
    const button = page.locator('.foot').getByRole('button', { name: 'Feedback' });
    await button.click();
    await expect(page.locator('#drawer')).toHaveClass(/\bon\b/);
    await expect(page.locator('#d-feedback').getByRole('link', { name: 'Report a bug' })).toBeInViewport();
    await expect(page.locator('#d-feedback').getByRole('link', { name: 'Report a bug' })).toBeFocused();
    await page.locator('#d-feedback').getByRole('button', { name: 'Copy address' }).click();
    await expect(page.locator('#toast, .toast').first()).toContainText('Address copied');
    expect(await page.evaluate(() => window.copied)).toEqual(['feedback@homeplate.page']);
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
  });

  test('with no clipboard (a page served over plain http) the address is shown to copy by hand', async ({ page }) => {
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }));
    await page.locator('.foot').getByRole('button', { name: 'Feedback' }).click();
    await page.locator('#d-feedback').getByRole('button', { name: 'Copy address' }).click();
    await expect(page.locator('#toast, .toast').first()).toContainText('Copy this address: feedback@homeplate.page');
  });

  test('picking a theme applies it at once and keeps it after a reload', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    await expect(u.themes.locator('.theme-opt')).toHaveCount(THEME_IDS.length);
    await expect(u.themes.locator('.theme-opt[data-v="midnight"]')).toBeFocused();
    await expectAccessible(page, 'the theme picker', '#themes');
    await u.themes.getByRole('button', { name: 'Light', exact: true }).click();
    await expect(html(page)).toHaveAttribute('data-theme', 'daylight');
    await expect(u.themes.getByRole('button', { name: 'Light', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(html(page)).toHaveCSS('color-scheme', 'light');
    await expectAccessible(page, 'the theme picker, light', '#themes');
    await u.themes.locator('.theme-opt[data-v="forest"]').click();
    await expect(html(page)).toHaveAttribute('data-theme', 'turf');
    await expect(u.themes.locator('.theme-opt[data-v="forest"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(u.themes.locator('.theme-opt[data-v="forest"]')).toBeFocused();
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.getByRole('button', { name: 'Close theme picker' }).click();
    await expect(u.themes).toBeHidden();
    await expect(page.getByRole('button', { name: 'Theme', exact: true })).toBeFocused();

    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'turf');
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(bg);
  });

  test('the picker opens from Customize, and Escape or the backdrop closes only the picker', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    const current = u.drawer.getByRole('button', { name: /Change theme/ });
    await expect(current).toContainText('Classic · Dark');
    await current.click();
    await u.themes.locator('.theme-opt[data-v="violet"]').click();
    await page.keyboard.press('Escape');
    await expect(u.themes).toBeHidden();
    await expect(u.drawer).toHaveClass(/\bon\b/);
    await expect(current).toContainText('Violet · Dark');
    await expect(current).toBeFocused();

    await current.click();
    await page.mouse.click(2, 2);
    await expect(u.themes).toBeHidden();
    await expect(u.drawer).toHaveClass(/\bon\b/);
  });

  test('switching light or dark redraws the logos of an open team page', async ({ page }) => {
    const u = ui(page);
    await page.goto('/#/team/nhl/29');
    const dark = page.locator('#detail img.logo[src*="/500-dark/"]');
    await expect(dark.first()).toBeAttached();
    await u.openThemes();
    await u.themes.getByRole('button', { name: 'Light', exact: true }).click();
    await expect(dark).toHaveCount(0);
  });

  test('Team Colors shows the team\'s accent in the picker', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    await u.themes.locator('.theme-opt[data-v="team"]').click();
    const accent = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim().toLowerCase());
    await expect(u.themes.getByLabel('Accent color')).toHaveValue(accent);
  });

  test('a theme saved before light and dark were separate looks the same', async ({ page }) => {
    await page.evaluate(() => localStorage.setItem('hp:settings:v1', JSON.stringify({ ...JSON.parse(localStorage.getItem('hp:settings:v1')), theme: 'paper', mode: undefined })));
    await page.reload();
    await expect(html(page)).toHaveAttribute('data-theme', 'paper');
    expect(await setting(page)).toMatchObject({ theme: 'arena', mode: 'light' });
  });

  // One test per version of each theme, so the full accessibility scans run in parallel (and on different shards)
  // instead of one after another. The count test keeps the list below from drifting from the app's.
  test('the themes tested are the themes offered', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    expect(await u.themes.locator('.theme-opt').evaluateAll((els) => els.map((e) => e.dataset.v))).toEqual(THEME_IDS);
  });

  for (const { id, mode, css } of VERSIONS) {
    test(`the ${id} theme, ${mode}, gives readable text`, { tag: '@theme' }, async ({ page }) => {
      await pick(page, id, mode);
      await expect(html(page)).toHaveAttribute('data-theme', css);
      // Every bit of text on the dashboard, including muted text, chips and buttons.
      await expectAccessible(page, `the dashboard in the ${id} theme, ${mode}`);
      const ratio = await page.evaluate(() => {
        const rgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
          .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const cs = getComputedStyle(document.querySelector('.card:not(.bigclock)')); // the clock sets its own colors
        const fg = lum(rgb(cs.color));
        const bgc = cs.backgroundColor.startsWith('rgba(0, 0, 0, 0)') ? getComputedStyle(document.body).backgroundColor : cs.backgroundColor;
        const bg = lum(rgb(bgc));
        return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
      });
      expect(ratio, `contrast for theme ${id}, ${mode}`).toBeGreaterThanOrEqual(4.5);
    });
  }

  test('Team Colors follows the main favorite team', async ({ page }) => {
    const u = ui(page);
    await pick(page, 'team');
    await u.openSettings();
    const cbj = await page.evaluate(() => document.documentElement.style.getPropertyValue('--bg'));
    expect(cbj).toMatch(/^#[0-9a-f]{6}$/);

    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    await ui(page).picker.locator('.team-opt[data-id="29"]').click(); // unfollow Columbus
    await ui(page).picker.locator('.team-opt[data-id="6"]').click(); // follow Edmonton
    await page.getByRole('button', { name: 'Done' }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--bg'))).not.toBe(cbj);
  });

  test('custom accent color and reset', async ({ page }) => {
    const u = ui(page);
    await u.openThemes();
    await u.themes.getByLabel('Accent color').fill('#ff00aa');
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--accent'))).toBe('#ff00aa');
    expect((await setting(page)).accent).toBe('#ff00aa');
    await u.themes.getByRole('button', { name: 'Use theme color' }).click();
    await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--accent'))).toBe('');
  });

  test('look and feel options change the page', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await u.drawer.locator('select[data-set="density"]').selectOption('compact');
    await u.drawer.locator('select[data-set="radius"]').selectOption('sharp');
    await u.drawer.locator('select[data-set="font"]').selectOption('mono');
    await u.drawer.locator('select[data-set="background"]').selectOption('grid');
    await expect(html(page)).toHaveAttribute('data-density', 'compact');
    await expect(html(page)).toHaveAttribute('data-radius', 'sharp');
    await expect(html(page)).toHaveAttribute('data-font', 'mono');
    await expect(html(page)).toHaveAttribute('data-bg', 'grid');

    await u.drawer.locator('input[data-set="showLogos"]').uncheck();
    await expect(u.gameRow('9005').locator('.badge').first()).toHaveText('PIT');
    await expect(u.gameRow('9005').locator('img.logo')).toHaveCount(0);
  });

  test('name, top bar clock and 24-hour time', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('textbox', { name: 'Your name' }).fill('Will');
    await expect(page.locator('#greet-h')).toHaveText('Good evening, Will');

    await u.drawer.locator('select[data-set="timeFormat"]').selectOption('24');
    await expect(page.locator('#clock-t')).toHaveText(/^20:3\d$/);
    await expect(u.gameRow('9007')).toContainText('21:00');

    await u.drawer.locator('input[data-set="showClock"]').uncheck();
    await expect(page.locator('#clock')).toBeHidden();

    await page.reload();
    await expect(page.locator('#clock')).toBeHidden();
    await expect(ui(page).gameRow('9007')).toContainText('21:00');
  });

  test('days before today sets where today sits in the date strip', async ({ page }) => {
    const u = ui(page);
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await page.getByRole('button', { name: 'Games options' }).click();
    await page.locator('select[data-set="daysBack"]').selectOption('0');
    await expect(u.games.locator('[data-act="date-pick"]')).toHaveCount(7);
    await expect(u.games.locator('[data-act="date-pick"]').first()).toHaveAttribute('data-v', '20260115');
    expect((await setting(page)).daysBack).toBe(0);
  });
});

test.describe('favorite games first', () => {
  test.use({ savedSettings: { favorites: { nhl: { teams: ['13'], players: [] } } } });

  test('puts a favorite game on top, and can be turned off', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    const order = () => u.gameIds();
    await expect.poll(order).toEqual(['9007', '9005', '9004', '9006']);
    await u.openSettings();
    await u.drawer.locator('input[data-set="favoritesFirst"]').uncheck();
    await expect.poll(order).toEqual(['9005', '9007', '9004', '9006']); // live, upcoming, final, postponed
  });
});

test.describe('spoiler-free mode', () => {
  test.use({ savedSettings: { hideScores: true } });

  test('hides scores everywhere until you reveal a game', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await expect(u.widget('myteams').locator('.hero-score')).toHaveText('• – •');
    await expect(u.gameRow('9004').locator('.sc').first()).toHaveText('–');
    await expect(u.widget('schedule')).not.toContainText('4–1');

    const row = u.gameRow('9004');
    await row.locator('.game-main').click();
    await expect(row.locator('.detail')).not.toContainText('Scoring');
    await row.getByRole('button', { name: /Reveal score/ }).click();
    await expect(u.gameRow('9004').locator('.sc')).toHaveText(['2', '3']);
    await expect(u.gameRow('9004').locator('.detail')).toContainText('Scoring');
    // Other games stay hidden.
    await expect(u.gameRow('9005').locator('.sc').first()).toHaveText('–');
  });

  test('hides greeting score, standings and news until revealed, and keeps greeting when editing userName', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    // The line about the live game replaces a general one once My teams has loaded: wait for it, or `before` is the general one.
    await expect(page.locator('#greet-p')).toContainText('Blue Jackets');
    await expect(page.locator('#greet-p')).not.toHaveText(/\d-\d|lead|trail|beat|won|lost/i);
    const before = await page.locator('#greet-p').innerText();
    expect(before.length).toBeGreaterThan(0);
    await u.openSettings();
    await u.drawer.locator('input[data-set="userName"]').fill('Alex');
    await expect(page.locator('#greet-p')).toHaveText(before);
    await page.keyboard.press('Escape');
    await expect(u.widget('standings')).toContainText('Standings are hidden in spoiler-free mode.');
    await u.widget('standings').getByRole('button', { name: 'Show standings' }).click();
    await expect(u.widget('standings').locator('table.st')).toBeVisible();
  });
});

test.describe('widgets', () => {
  test.beforeEach(async ({ page }) => { await page.goto('/'); });

  test('the settings menu sends layout changes to edit mode', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await expect(u.drawer.locator('.witem', { hasText: 'News' })).toHaveCount(0); // no second widget list to keep in sync
    await u.drawer.getByRole('button', { name: 'Rearrange dashboard' }).click();
    await expect(u.drawer).not.toHaveClass(/\bon\b/);
    await expect(page.locator('#edit-tray')).toBeVisible();
    await expect(page.locator('.edit-bar:visible')).toHaveCount(9);
  });

  test('hiding every sidebar widget gives Games the full width', async ({ page }) => {
    await page.getByRole('button', { name: 'Rearrange dashboard' }).click();
    for (const name of ['Team schedule', 'Standings', 'League leaders']) await page.getByRole('button', { name: `Remove ${name}` }).click();
    await page.getByRole('button', { name: 'Done' }).click();
    const sec = page.locator('#layout .section').nth(2);
    await expect(sec.locator('.col')).toHaveCount(1);
    const w = await ui(page).games.boundingBox();
    const all = await page.locator('#layout').boundingBox();
    expect(Math.round(w.width)).toBe(Math.round(all.width));
  });

  test('the settings menu jumps to a section', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 720 }); // from 1200px the menu is in columns, without jump buttons
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    expect(await u.drawer.locator('.drawer-nav button').allTextContents()).toEqual(['Teams', 'Layout', 'Look', 'Scores', 'Alerts', 'Celebrations', 'News', 'Home page', 'Data', 'About']);
    await u.drawer.getByRole('button', { name: 'Data', exact: true }).click();
    await expect(u.drawer.getByRole('button', { name: 'Export settings' })).toBeInViewport();
  });

  for (const width of [1100, 320]) {
    test(`every settings section button is in view at ${width}px wide, and the heading lands below them`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      const u = ui(page);
      await u.openSettings();
      const nav = u.drawer.locator('.drawer-nav');
      for (const b of await nav.getByRole('button').all()) await expect(b).toBeInViewport({ ratio: 1 });
      await nav.getByRole('button', { name: 'News', exact: true }).click();
      const gap = () => page.evaluate(() => document.querySelector('#d-news h3').getBoundingClientRect().top - document.querySelector('.drawer-nav').getBoundingClientRect().bottom);
      await expect.poll(gap).toBeGreaterThanOrEqual(0);
      await expect.poll(gap).toBeLessThan(60);
    });
  }

  test('the settings menu uses three columns on a large screen and one below that', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    const lefts = () => u.drawer.locator('.drawer-col').evaluateAll((els) => new Set(els.map((e) => Math.round(e.offsetLeft))).size);
    expect(await lefts()).toBe(3);
    await expect(u.drawer.locator('.drawer-nav')).toBeHidden();
    await expectAccessible(page, 'the wide settings menu', '#drawer');
    await page.setViewportSize({ width: 800, height: 900 });
    expect(await lefts()).toBe(1);
    await expect(u.drawer.locator('.drawer-nav')).toBeVisible();
    // The last section of a column still has its dividing line when the columns are stacked.
    expect(await u.drawer.locator('#d-layout').evaluate((e) => getComputedStyle(e).borderBottomWidth)).toBe('1px');
  });

  test('hints under Alerts and Celebrations follow auto-refresh and spoiler-free mode', async ({ page }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    const alerts = u.drawer.locator('#d-alerts'), fx = u.drawer.locator('#d-fx');
    await u.drawer.getByRole('checkbox', { name: 'Auto-refresh live games' }).dispatchEvent('click');
    await expect(alerts).toContainText('Turn on auto-refresh first.');
    await u.drawer.getByRole('checkbox', { name: 'Auto-refresh live games' }).dispatchEvent('click');
    await expect(alerts).not.toContainText('Turn on auto-refresh first.');
    await u.drawer.getByRole('checkbox', { name: 'Hide scores', exact: true }).dispatchEvent('click');
    await expect(alerts).toContainText('Lead changes are off while scores are hidden.');
    await expect(fx).toContainText('Off while scores are hidden');
  });

  test('narrow desktop exposes the overflow tabs button and opens the menu', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 720 });
    await page.goto('/');
    await expect(page.locator('#tabs-all')).toBeVisible();
    await page.locator('#tabs-all').click();
    await expect(page.locator('#tabs-menu')).toBeVisible();
  });

  test('picker search keeps caret position when editing mid-string', async ({ page }) => {
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Add or remove teams' }).click();
    const q = page.locator('#picker-q');
    await q.fill('bost');
    await q.evaluate((el) => { el.focus(); el.setSelectionRange(1, 1); });
    await page.keyboard.type('x');
    expect(await q.inputValue()).toBe('bxost');
    expect(await q.evaluate((el) => el.selectionStart)).toBe(2);
    await page.keyboard.press('Escape');
    await expect(u.drawer.getByRole('button', { name: 'Add or remove teams' })).toBeFocused();
  });

  test('standings can show a division, a conference or the whole league', async ({ page }) => {
    const st = ui(page).widget('standings');
    const pick = st.locator('#st-group');
    const teams = () => st.locator('tbody tr td.team').allInnerTexts();
    await expect(pick.locator('option')).toHaveText(['Metropolitan', 'Atlantic', 'Pacific', 'Eastern Conference', 'Western Conference', 'Entire NHL', 'Playoff series']);
    await expect(st.locator('tbody tr')).toHaveCount(8);
    await expect(st.locator('tr.fav')).toContainText('CBJ');

    await pick.selectOption({ label: 'Eastern Conference' });
    await expect(st.locator('tbody tr')).toHaveCount(10);
    await pick.selectOption({ label: 'Entire NHL' });
    await expect(st.locator('tbody tr')).toHaveCount(11);
    expect((await teams())[0]).toContain('EDM'); // most points

    // The choice is remembered.
    await page.reload();
    await expect(ui(page).widget('standings').locator('#st-group')).toHaveValue('all');
  });

});

// Text contrast is checked above (and by axe). Axe cannot judge shapes, so the playoff dot and line get their own check:
// non-text marks need 3:1 against what they sit on (WCAG 1.4.11).
test.describe('playoff marks stay visible in every theme', () => {
  for (const { id, mode } of VERSIONS) {
    test(`the ${id} theme, ${mode}`, async ({ page }) => {
      await page.goto('/');
      const u = ui(page);
      await pick(page, id, mode);
      const st = u.widget('standings');
      await expect(st.locator('tr.cut')).toHaveCount(1);
      const r = await page.evaluate(() => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        const rgb = (s) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = s; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3); }; // any CSS color, including color-mix results
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
          .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
        const ratio = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
        const card = document.querySelector('.card:has(table.st)');
        const surface = getComputedStyle(card).backgroundColor;
        const cut = getComputedStyle(card.querySelector('tr.cut td'));
        const dot = getComputedStyle(card.querySelector('table i.po'));
        return {
          line: ratio(cut.boxShadow.match(/(?:rgba?|color)\([^)]*\)/)[0], surface),
          ring: ratio(dot.boxShadow.match(/(?:rgba?|color)\([^)]*\)/)[0], surface),
          border: cut.borderTopStyle,
        };
      });
      expect(r.border, 'a dashed cell border restarts in every cell and looks bent').not.toBe('dashed');
      expect(r.line, `line contrast in ${id}`).toBeGreaterThanOrEqual(3);
      expect(r.ring, `dot ring contrast in ${id}`).toBeGreaterThanOrEqual(3);
    });
  }
});
