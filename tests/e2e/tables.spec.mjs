import { test, expect, expectAccessible, ui } from './fixtures.mjs';

const column = (table, label) => table.evaluate((t, l) => {
  const i = [...t.tHead.rows[0].cells].findIndex((c) => c.textContent.trim() === l);
  return [...t.tBodies[0].rows].map((r) => r.cells[i].textContent);
}, label);

test('a standings heading sorts the widget, reverses, then returns to the default order', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  await st.locator('#st-group').selectOption('all');
  const before = await column(st.locator('table'), 'GP');
  const teams = () => st.locator('tbody tr .team span[title]').allTextContents();
  const start = await teams();
  const head = st.locator('th').filter({ hasText: /^L$/ });
  const losses = async () => (await column(st.locator('table'), 'L')).map(Number);

  await head.getByRole('button').click(); // fewest first
  await expect(head).toHaveAttribute('aria-sort', 'ascending');
  await expect(head.getByRole('button')).toBeFocused();
  const up = await losses();
  expect(up).toEqual([...up].sort((a, b) => a - b));
  await expect(st.locator('select[data-wpref="standings.sort:nhl"]')).toHaveValue('L');

  await page.reload();
  await expect(head).toHaveAttribute('aria-sort', 'ascending'); // kept on this device
  await head.getByRole('button').click();
  await expect(head).toHaveAttribute('aria-sort', 'descending');
  const down = await losses();
  expect(down).toEqual([...down].sort((a, b) => b - a));

  await head.getByRole('button').click();
  await expect(head).toHaveAttribute('aria-sort', 'none');
  expect(await teams()).toEqual(start);
  expect(before).toHaveLength(start.length);
});

test('the info button beside Full screen opens the key, which survives sorting and closes with Escape', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  const info = st.getByRole('button', { name: 'Key to abbreviations and marks' });
  const key = st.locator('.st-key');
  await expect(key).toBeHidden();
  await info.click();
  await expect(key).toContainText('Losses in overtime or a shootout');
  await expect(key).toContainText('In a playoff spot');
  await expectAccessible(page, 'standings with its key open', '[data-w="standings"]');
  await page.keyboard.press('Escape');
  await expect(key).toBeHidden();
  await expect(info).toBeFocused();
  // Full screen has its own button, and Escape closes the key before the view.
  await st.getByRole('button', { name: /full screen/ }).click();
  const full = page.locator('#wfull');
  await full.getByRole('button', { name: 'Key to abbreviations and marks' }).click();
  await expect(full.locator('.st-key')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(full.locator('.st-key')).toBeHidden();
  await expect(full).toBeVisible();
});

test('player tables sort by their headings and have a key', async ({ page }) => {
  await page.goto('/#/player/nhl/5001');
  const splits = page.locator('#detail table[aria-label="Splits"]');
  await splits.getByRole('button', { name: 'PTS' }).click();
  expect(await column(splits, 'PTS')).toEqual(['27.0', '26.0', '22.2']);
  const season = page.getByRole('region', { name: 'Season stats' });
  await season.getByRole('button', { name: 'Key to abbreviations and marks' }).click();
  await expect(season.locator('.st-key')).toContainText('Games Played');
  await expectAccessible(page, 'a player page with a key open', '#detail');
  // The career total is not a season: it stays at the bottom.
  const career = page.locator('#detail table[aria-label="Career Totals"]');
  await career.getByRole('button', { name: 'GP' }).click();
  expect(await column(career, 'GP')).toEqual(['70', '40', '110']);
});

test('standings headings are still buttons after a reload', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  await st.getByRole('button', { name: 'PTS', exact: true }).click();
  await page.reload();
  await expect(st.getByRole('button', { name: 'PTS', exact: true })).toBeVisible();
});

test('keyboard focus stays on a key and on a sort button when a player page redraws', async ({ page }) => {
  await page.goto('/#/player/nhl/5001');
  const splits = page.locator('#detail table[aria-label="Splits"]');
  const career = page.getByRole('region', { name: 'Career Totals' });
  await expect(career).toBeVisible();
  for (const target of [splits.getByRole('button', { name: 'PTS' }), page.getByRole('region', { name: 'Season stats' }).getByRole('button', { name: 'Key to abbreviations and marks' })]) {
    await target.focus();
    await page.evaluate(() => window.HP.detail.show(window.HP.detail.current(), { refresh: true }));
    await expect(target).toBeFocused();
  }
});

test('an open key does not come back on its own after going Back', async ({ page }) => {
  await page.goto('/');
  await ui(page).tab('NHL').click();
  const st = ui(page).widget('standings');
  await st.getByRole('button', { name: 'Key to abbreviations and marks' }).click();
  await expect(st.locator('.st-key')).toBeVisible();
  await page.goBack();
  await expect(page).not.toHaveURL(/nhl/);
  await expect(st.locator('tbody tr').first()).toBeVisible();
  await expect(page.locator('.st-key:popover-open')).toHaveCount(0);
  await page.goForward();
  await expect(page).toHaveURL(/nhl/);
  await expect(st.locator('tbody tr').first()).toBeVisible();
  await expect(page.locator('.st-key:popover-open')).toHaveCount(0);
});

test.describe('a spoiler-free team', () => {
  test.use({ savedSettings: { spoilerTeams: ['nhl:29'] } });

  test('goes last whichever way its hidden numbers are sorted', async ({ page }) => {
    await page.goto('/');
    const st = ui(page).widget('standings');
    await st.locator('#st-group').selectOption('all');
    const head = st.locator('th').filter({ hasText: /^L$/ });
    const masked = st.locator('tbody tr').last();
    for (const dir of ['ascending', 'descending']) {
      await head.getByRole('button').click();
      await expect(head).toHaveAttribute('aria-sort', dir);
      await expect(masked).toContainText('CBJ');
      await expect(masked).toContainText('–');
    }
  });
});

test.describe('college', () => {
  test.use({ savedSettings: { layout: [{ cols: '1-1-1', items: [['standings'], ['rankings'], []] }], favorites: { ncaam: { teams: ['153'], players: [] } } } });
  test('records are ordered by winning percentage, and saved rankings can still be sorted', async ({ page }) => {
    await page.goto('/');
    await ui(page).tab('NCAAM').click();
    const st = ui(page).widget('standings');
    await st.getByRole('button', { name: 'Overall', exact: true }).click();
    const share = (await column(st.locator('table'), 'Overall')).map((r) => { const [w, l] = r.split('-').map(Number); return w / (w + l); });
    expect(share).toEqual([...share].sort((a, b) => b - a));

    const record = ui(page).widget('rankings').getByRole('button', { name: 'Record' });
    await record.click();
    // A later visit is drawn from saved data first. The heading keeps keyboard focus when the fresh answer redraws it.
    let release;
    const gate = new Promise((r) => { release = r; });
    await page.route(/mens-college-basketball\/rankings/, async (route) => { await gate; await route.fallback(); });
    await page.clock.setSystemTime(new Date('2026-01-15T23:30:00-05:00')); // hours later: old enough to ask again, recent enough to show
    await page.reload();
    await expect(record).toBeVisible();
    await record.focus();
    const old = await record.elementHandle();
    release();
    await page.waitForFunction((el) => !el.isConnected, old);
    await expect(record).toBeFocused();
  });
});

test('an order picked from a full-screen column still shows on the card, and Team follows the names shown', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  await st.getByRole('button', { name: 'Team', exact: true }).click();
  const names = await st.locator('tbody tr .team span[title]').allTextContents();
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));

  await st.getByRole('button', { name: /full screen|expand|larger/i }).first().click();
  const full = page.locator('#wfull');
  await full.getByRole('button', { name: 'GF', exact: true }).click();
  await page.locator('#wfull-close').click();
  await expect(st.locator('select[data-wpref="standings.sort:nhl"]')).toHaveValue('GF');
  await expect(st.getByRole('button', { name: 'Reset sorting to default' })).toBeVisible();
});

test('the F1 last race sorts a held position as no change', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.HP.settings.set({ leagues: ['nhl', 'f1'] }));
  await page.reload();
  await ui(page).tab('F1').click();
  const table = page.getByRole('region', { name: 'Last race' }).locator('table');
  const move = table.getByRole('button', { name: /Places gained/ });
  await move.click();
  // One driver gained a place, one held, one lost: holding sits between, not at the bottom with the blanks.
  await expect(table.locator('tbody tr .team')).toContainText(['Verstappen', 'Antonelli', 'Piastri']);
});

test.describe('leaders beside a short column', () => {
  test.use({ savedSettings: { layout: [{ cols: '1-1', items: [['leaders'], ['links']] }], view: 'nhl', widgetPrefs: { 'leaders.height': 'row' } } });
  test('a card matching a short row still shows its players', async ({ page }) => {
    await page.goto('/');
    const card = ui(page).widget('leaders');
    await expect(card.locator('.ld-row').first()).toBeVisible();
    expect((await card.boundingBox()).height).toBeGreaterThanOrEqual(480);
  });
});

test('a key left open does not come back after changing tabs', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  const info = st.getByRole('button', { name: 'Key to abbreviations and marks' });
  for (const leave of [(t) => t.click(), (t) => t.press('Enter')]) {
    await info.click();
    await expect(st.locator('.st-key')).toBeVisible();
    await leave(ui(page).tab('NHL'));
    await expect(page.locator('.st-key:popover-open')).toHaveCount(0);
    await leave(ui(page).tab('My Sports'));
    await expect(st.locator('tbody tr').first()).toBeVisible();
    await expect(page.locator('.st-key:popover-open')).toHaveCount(0);
  }
});

test('a team logo in the standings opens the team page, on the card and in full screen', async ({ page }) => {
  await page.goto('/');
  const st = ui(page).widget('standings');
  const name = await st.locator('tbody tr .team [data-nav] >> nth=1').getAttribute('data-nav');
  await st.locator('tbody tr .st-logo').first().click();
  await expect(page).toHaveURL(new RegExp(`#/${name.split('|').join('/')}$`));
  await page.goBack();
  await st.getByRole('button', { name: /full screen/ }).click();
  const full = page.locator('#wfull');
  await full.locator('tbody tr .st-logo').first().click();
  await expect(page).toHaveURL(new RegExp(`#/${name.split('|').join('/')}$`));
  await expect(full).toBeHidden();
});
