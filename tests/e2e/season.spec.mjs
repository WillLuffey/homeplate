import { test, expect, ui } from './fixtures.mjs';
import fs from 'node:fs';

test.describe('schedule export (.ics)', () => {
  test('Settings can save the upcoming games of your teams as a calendar file, with no outside request', async ({ page, strayRequests }) => {
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Data', exact: true }).click();
    const [download] = await Promise.all([page.waitForEvent('download'), u.drawer.getByRole('button', { name: 'Download schedule (.ics)' }).click()]);
    expect(download.suggestedFilename()).toBe('homeplate-schedule.ics');
    const text = fs.readFileSync(await download.path(), 'utf8');
    expect(text.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(text).toMatch(/SUMMARY:.+ at .+/);
    expect(text).toContain('@homeplate.page');
    expect(text).not.toContain('STATUS_IN_PROGRESS');
    expect(strayRequests).toEqual([]);
  });
});

test.describe('schedule export with no teams', () => {
  test.use({ savedSettings: { favorites: { nhl: { teams: [], players: [] } } } });
  test('says to follow a team first and downloads nothing', async ({ page }) => {
    let downloads = 0;
    page.on('download', () => { downloads++; });
    await page.goto('/');
    const u = ui(page);
    await u.openSettings();
    await u.drawer.getByRole('button', { name: 'Data', exact: true }).click();
    await u.drawer.getByRole('button', { name: 'Download schedule (.ics)' }).click();
    await expect(page.locator('#toast, .toast').first()).toContainText('Follow a team first');
    expect(downloads).toBe(0);
  });
});

test.describe('playoff math on a conference table', () => {
  const entry = (i, w, l) => ({ team: { id: String(900 + i), abbreviation: `T${i}`, displayName: `Team ${i}` }, stats: [['gamesPlayed', w + l], ['wins', w], ['losses', l], ['otLosses', 0], ['ties', 0], ['points', 2 * w], ['winPercent', w / (w + l)], ['pointDifferential', 0]].map(([name, value]) => ({ name, type: name.toLowerCase(), value, displayValue: String(value) })) });
  const body = { children: [{ name: 'Eastern Conference', children: [
    { name: 'Atlantic Division', standings: { entries: [entry(1, 30, 8), entry(2, 28, 10), entry(3, 26, 12), entry(4, 20, 18), entry(5, 10, 28)] } },
    { name: 'Metro Division', standings: { entries: [entry(6, 29, 9), entry(7, 27, 11), entry(8, 25, 13), entry(9, 22, 16), entry(10, 12, 26)] } },
  ] }] };
  test.use({ savedSettings: { leagues: ['nhl'], layout: [{ cols: '1-1', items: [['standings'], ['games']] }], favorites: { nhl: { teams: [], players: [] } }, standingsGroup: { nhl: 'p:Eastern Conference' } } });
  test('shows magic numbers for the top eight by points, and not on a division table', async ({ page }) => {
    await page.route(/\/apis\/v2\/sports\/hockey\/nhl\/standings/, (r) => r.fulfill({ json: body, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    const st = ui(page).widget('standings');
    await expect(st.locator('.st-math')).toContainText('Playoff math');
    await expect(st.locator('.st-math')).toContainText('top 8');
    await expect(st.locator('.st-math')).toContainText(/T\d+: (still alive|eliminated|magic number|clinched)/);
    await st.locator('#st-group').selectOption('g:Atlantic');
    await expect(st.locator('.st-math')).toHaveCount(0);
  });
});
