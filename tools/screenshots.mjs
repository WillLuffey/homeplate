/* Retakes the pictures in docs/screenshots/ from the fake ESPN feed (tests/fixtures/espn.mjs), so they show sample data.
   Team logos are the real ones, loaded from ESPN's image server while the pictures are taken, so this needs the network.
   Run `npm run serve` in another terminal first, then `npm run screenshots`. Set SITE_URL to use another address. */
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { NOW, espnRespond } from '../tests/fixtures/espn.mjs';

const SITE = process.env.SITE_URL || 'http://localhost:4173';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'screenshots');
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
const SHOTS = [
  { name: 'dashboard-midnight', theme: 'midnight', w: 1440, h: 900, path: '/' },
  { name: 'dashboard-daylight', theme: 'daylight', w: 1440, h: 900, path: '/' },
  { name: 'nhl-tab-team-colors', theme: 'team', w: 1440, h: 900, path: '/nhl' },
  { name: 'phone', theme: 'violet', w: 390, h: 844, path: '/' },
];

const up = await fetch(SITE).then((r) => r.ok, () => false);
if (!up) throw new Error(`Nothing answers at ${SITE}. Start it with \`npm run serve\` first.`);
// Chromium ignores HTTPS_PROXY by itself, so pass it on for the logos; the local site is reached directly.
const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, proxy });
for (const s of SHOTS) {
  let logos = 0;
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, timezoneId: 'America/New_York' });
  await ctx.route(/^https?:\/\//, (route) => {
    const url = route.request().url();
    if (new URL(url).origin === new URL(SITE).origin) return route.continue();
    if (/^https:\/\/site(\.web)?\.api\.espn\.com\//.test(url)) {
      const { status, body } = espnRespond(url);
      return route.fulfill({ status, json: body, headers: { 'access-control-allow-origin': '*' } });
    }
    if (url.startsWith('https://a.espncdn.com/i/teamlogos/')) return route.continue();
    if (/espncdn\.com|espnmedia-cdn\.akamaized\.net|cbsistatic\.com/.test(url)) return route.fulfill({ status: 200, body: PNG, contentType: 'image/png' });
    return route.abort();
  });
  const page = await ctx.newPage();
  page.on('response', (r) => { if (r.url().includes('/i/teamlogos/') && r.ok()) logos++; });
  await page.clock.install({ time: NOW });
  await page.addInitScript((v) => localStorage.setItem('hp:settings:v1', JSON.stringify(v)), {
    theme: s.theme, greetingWidget: true, mainTeam: 'nhl:29', favorites: { nhl: { teams: ['29'], players: [] } }, gamesFilter: 'all', widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto', 'clock.color': 'accent' }, gamesLive: true,
  });
  await page.goto(SITE + s.path);
  await page.waitForTimeout(1500);
  await page.clock.runFor(3000);
  await page.waitForTimeout(1000);
  if (!logos) throw new Error(`No team logo loaded from a.espncdn.com for ${s.name}; check the network.`);
  await page.screenshot({ path: path.join(OUT, s.name + '.png') });
  await ctx.close();
}
await browser.close();
