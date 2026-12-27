/* Retakes the pictures in docs/screenshots/ from the fake ESPN feed (tests/fixtures/espn.mjs), so they show sample data.
   Each picture is a new dashboard (the default layout and look) with a few teams followed.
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
  { name: 'dashboard-midnight', theme: 'midnight', mode: 'dark', w: 1440, h: 900, path: '/' },
  { name: 'dashboard-daylight', theme: 'midnight', mode: 'light', w: 1440, h: 900, path: '/' },
  { name: 'nhl-tab-team-colors', theme: 'team', mode: 'dark', w: 1440, h: 900, path: '/nhl' },
  { name: 'phone', theme: 'violet', mode: 'dark', w: 390, h: 844, path: '/' },
];

const up = await fetch(SITE).then((r) => r.ok, () => false);
if (!up) throw new Error(`Nothing answers at ${SITE}. Start it with \`npm run serve\` first.`);
// Chromium ignores HTTPS_PROXY by itself, so pass it on for the logos; the site itself is reached directly.
const env = process.env.HTTPS_PROXY || process.env.https_proxy;
const via = env ? new URL(env.includes('://') ? env : `http://${env}`) : null;
const proxy = via ? { server: via.origin, username: decodeURIComponent(via.username), password: decodeURIComponent(via.password), bypass: `localhost,127.0.0.1,${new URL(SITE).hostname}` } : undefined;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, proxy });
for (const s of SHOTS) {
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
  await page.clock.install({ time: NOW });
  // Open once with nothing saved, so the page sets up a new dashboard, then follow the teams and load the picture's page.
  await page.goto(SITE);
  await page.evaluate((patch) => window.HP.settings.set(patch), {
    theme: s.theme, mode: s.mode, mainTeam: 'nhl:29', favorites: { nhl: { teams: ['29'], players: [] }, nba: { teams: ['18'], players: [] } },
  });
  await page.goto(SITE + s.path);
  await page.waitForTimeout(1500);
  await page.clock.runFor(3000);
  await page.waitForTimeout(1000);
  // Every logo in the picture must have loaded: the page swaps a failed one for a lettered badge.
  const complete = await page.waitForFunction(() => {
    const shown = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
    const logos = [...document.querySelectorAll('img.logo')].filter(shown);
    return logos.length > 0 && logos.every((i) => i.complete && i.naturalWidth > 1) && ![...document.querySelectorAll('span.badge')].some(shown);
  }, null, { polling: 100, timeout: 15000 }).then(() => true, () => false);
  if (!complete) throw new Error(`A team logo did not load from a.espncdn.com for ${s.name}; check the network.`);
  await page.screenshot({ path: path.join(OUT, s.name + '.png') });
  await ctx.close();
}
await browser.close();
