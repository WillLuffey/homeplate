/* Component harness: one dashboard widget at a time, in a real browser, with fixed fake data.

   The widgets live inside js/app.js and are drawn by the real page, so the harness is the real
   page with the settings that show only one widget (a one-section layout) and a scripted
   answer from "ESPN" for each state a widget can be in:

     ready    the fake season in tests/fixtures/espn.mjs
     loading  ESPN never answers: the placeholder a visitor with nothing saved sees
     empty    ESPN answers with no games, news, standings and so on
     error    ESPN answers 503
     long     the fake season with very long names, headlines and links, and a long unbroken word

   Everything else (frozen clock at the fake season's NOW, blocked stray hosts, failing on uncaught
   errors) comes from tests/e2e/fixtures.mjs. The tests live in this folder and only import
   that one file from outside it, so the folder can move. */
import fs from 'node:fs';
import { test, expect } from '../e2e/fixtures.mjs';
import { NOW, espnRespond } from '../fixtures/espn.mjs';
import { OPEN_METEO_API as OPEN_METEO } from '../fixtures/openmeteo.mjs';
import { MLB_API, mlbRespond } from '../fixtures/mlb.mjs';

export { test, expect };

const API = /^https:\/\/site(\.web)?\.api\.espn\.com\//;
const CORS = { 'access-control-allow-origin': '*' };
const IMG = /^https:\/\/([a-z0-9.-]*espncdn\.com|espnmedia-cdn\.akamaized\.net)\//;
/** Every ESPN image (team logos, headshots, story photos) is this grey badge, so the pictures show where images go
    and a layout that loses its logos is noticed. The shared fixture's 1 pixel image would leave only blank gaps. */
const BADGE = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" fill="#7d8799"/><circle cx="48" cy="48" r="30" fill="#c9d0dc"/></svg>';

/** The widgets and what each one can be asked. `states` lists the states that look different for this widget. */
export const WIDGETS = {
  myteams: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  games: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  schedule: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  standings: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  players: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  news: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  greeting: { states: ['ready', 'long'] },
  clock: { states: ['ready'] },
  upcoming: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  countdown: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  rankings: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  leaders: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  links: { states: ['ready', 'empty', 'long'] },
  calendar: { states: ['ready', 'loading', 'empty'] },
  weather: { states: ['ready', 'loading', 'empty', 'error', 'long'] }, // empty: no city picked yet (the search box)
  tonight: { states: ['ready', 'loading', 'empty', 'error'] },
  yesterday: { states: ['ready', 'loading', 'empty', 'error'] },
  search: { states: ['ready'] },
  season: { states: ['ready', 'loading', 'empty', 'error'] },
  golf: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  tennis: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  ufc: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
  nascar: { states: ['ready', 'loading', 'empty', 'error', 'long'] },
};
/** The widgets with placement options (Align text and Vertical align in a widget's options), and which each takes.
    `at` is the part of the widget whose text or digits move with Align. */
export const PLACEMENT = {
  greeting: { options: ['align', 'valign'], at: '.greet' },
  clock: { options: ['align', 'valign'], at: '.bigclock' },
  countdown: { options: ['align', 'valign'], at: '.cd, .empty' },
  links: { options: ['valign'] },
  upcoming: { options: ['valign'] },
};
export const THEMES = { light: 'daylight', dark: 'midnight' };
/** Every clock style the picker offers, read from the app, so a new style is covered the day it is added. */
export const CLOCK_STYLE_IDS = [...fs.readFileSync(new URL('../../site/js/app.js', import.meta.url), 'utf8').match(/const CLOCK_STYLES = \[(.*?)\];/)[1].matchAll(/\['([a-z]+)',/g)].map((m) => m[1]);
/** Shows the grey badge for every ESPN image on this page. */
export const badgeImages = (page) => page.route(IMG, (r) => r.fulfill({ status: 200, body: BADGE, contentType: 'image/svg+xml' }));

const LONG_WORD = 'Supercalifragilisticexpialidocious'.repeat(3);
const LONG_TEXT = 'A very long name that keeps going well past the width of any card and has to wrap, shrink or be cut off somewhere sensible';

/** The same JSON with every name, headline and description made very long. */
export function stretch(value, key = '') {
  if (Array.isArray(value)) return value.map((v) => stretch(v, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, stretch(v, k)]));
  if (typeof value !== 'string') return value;
  if (['headline', 'description'].includes(key)) return `${value}: ${LONG_TEXT}. ${LONG_WORD}`;
  if (['displayName', 'fullName', 'shortName', 'location', 'name', 'shortDisplayName'].includes(key) && !/^STATUS_|^[A-Z]{2,4}$/.test(value) && value.length > 3) return `${value} ${LONG_TEXT}`;
  return value;
}

/** What ESPN says when there is nothing to say, for every feed the app reads. */
export function emptyBody(rawUrl) {
  const p = new URL(rawUrl).pathname;
  if (/\/scoreboard$/.test(p) || /\/schedule$/.test(p)) return { events: [] };
  if (/\/standings$/.test(p)) return { children: [] };
  if (/\/news$/.test(p)) return { articles: [] };
  if (/\/leaders$/.test(p)) return { leaders: { categories: [] } };
  if (/\/rankings$/.test(p)) return { rankings: [] };
  if (/\/roster$/.test(p)) return { athletes: [] };
  if (/\/summary$/.test(p)) return { plays: [] };
  return {};
}

/** Settings that give every widget something to show: one favorite team and player, a college
    league for the rankings, and some quick links. */
export function widgetSettings(id, theme, extra = {}) {
  return {
    theme: THEMES[theme] || theme,
    view: 'home', gamesFilter: 'all', leagues: ['nhl', 'ncaam'], mainTeam: 'nhl:29',
    showClock: false, greetingWidget: true, // greetingWidget: older saves get a greeting added on top; these are not older saves
    favorites: {
      nhl: { teams: ['29'], players: [{ id: '5001', name: 'Sam Skater', teamId: '29', pos: 'C', jersey: '11', headshot: 'https://a.espncdn.com/i/headshots/nhl/players/full/5001.png' }] },
    },
    layout: [{ cols: '1', items: [[id]] }],
    widgetPrefs: { 'clock.style': 'scoreboard', 'clock.bg': 'auto' },
    links: [
      { name: 'ESPN', url: 'https://www.espn.com/' }, { name: 'NHL', url: 'https://www.nhl.com/' },
      { name: 'Blue Jackets tickets', url: 'https://example.com/tickets' }, { name: 'Standings', url: 'https://example.com/standings' },
    ],
    ...extra,
  };
}

/**
 * Open the page showing only widget `id` in `state`, on `theme` ('light' or 'dark'), in a window
 * `width` px wide. Resolves to the widget's card once it has settled.
 *   - `freeze`: stop the page's clock so nothing moves (for screenshots).
 *   - `settings`: changes to the default settings above (a widget's own choices, say).
 */
export async function mountWidget(page, id, { state = 'ready', theme = 'dark', width = 520, freeze = false, settings = {} } = {}) {
  const seed = widgetSettings(id, theme, settings);
  if (state === 'long') {
    seed.userName = LONG_WORD.slice(0, 30);
    seed.links = [
      { name: LONG_TEXT.slice(0, 40), url: 'https://example.com/a' }, { name: LONG_WORD.slice(0, 40), url: 'https://example.com/b' },
      { name: 'Short', url: 'https://example.com/c' }, { name: 'Another rather long link name', url: 'https://example.com/d' },
    ];
  }
  if (state === 'empty' && id === 'links') seed.links = [];
  if (id === 'weather' && state !== 'empty') seed.weather = { name: state === 'long' ? LONG_WORD.slice(0, 40) : 'Columbus', region: state === 'long' ? LONG_TEXT.slice(0, 60) : 'Ohio, United States', lat: 39.96, lon: -83 };
  if (id === 'weather') seed.widgetPrefs = { ...seed.widgetPrefs, 'weather.unit': 'f' }; // so pictures and text don't depend on the machine's language
  await page.setViewportSize({ width, height: 900 });
  await page.addInitScript((s) => { if (!sessionStorage.getItem('hp-harness-seeded')) { localStorage.setItem('hp:settings:v1', JSON.stringify(s)); sessionStorage.setItem('hp-harness-seeded', '1'); } }, seed);
  await page.addInitScript(() => { try { sessionStorage.setItem('hp:seed', 'fixed'); } catch (e) { /* no storage */ } }); // the greeting picks its wording from this, so pictures stay the same

  await badgeImages(page);
  if (id === 'weather' && state === 'loading') await page.route(OPEN_METEO, () => new Promise(() => {}));
  else if (id === 'weather' && state === 'error') await page.route(OPEN_METEO, (r) => r.fulfill({ status: 503, body: 'down', headers: CORS }));
  if (id === 'war' && state === 'loading') await page.route(MLB_API, () => new Promise(() => {}));
  else if (id === 'war' && state === 'error') await page.route(MLB_API, (r) => r.fulfill({ status: 503, body: 'down', headers: CORS }));
  else if (id === 'war' && state === 'empty') await page.route(MLB_API, (r) => r.fulfill({ status: 200, json: { stats: [{ splits: [] }] }, headers: CORS }));
  else if (id === 'war' && state === 'long') await page.route(MLB_API, (r) => { const { status, body } = mlbRespond(r.request().url()); return r.fulfill({ status, json: stretch(body), headers: CORS }); });
  if (state === 'loading') await page.route(API, () => new Promise(() => {})); // never answers; the page is closed at the end of the test
  else if (state === 'error') await page.route(API, (r) => r.fulfill({ status: 503, body: 'down', headers: CORS }));
  else if (state === 'empty') await page.route(API, (r) => r.fulfill({ status: 200, json: emptyBody(r.request().url()), headers: CORS }));
  else if (state === 'long') {
    await page.route(API, (r) => { const { status, body } = espnRespond(r.request().url()); return r.fulfill({ status, json: stretch(body), headers: CORS }); });
  }

  if (freeze) await page.clock.pauseAt(new Date(NOW.getTime() + 1000));
  await page.goto('/');
  const card = page.locator(`[data-w="${id}"]`);
  await expect(card).toBeVisible();
  if (state === 'loading') await expect(card.locator('.sk-wrap')).toBeVisible();
  else {
    // The app asks a score feed twice, 0.7 seconds apart, before it reports an error: a stopped clock has to be moved past that wait.
    if (freeze && state === 'error') await expect.poll(async () => { await page.clock.runFor(700); return card.locator('.sk-wrap').count(); }).toBe(0);
    await expect(card.locator('.sk-wrap')).toHaveCount(0);
    await expect(card.locator('[data-body]')).not.toHaveAttribute('aria-busy', 'true');
    // Logos and photos in, fonts ready: the same "settled" that waiting for the network to go quiet gave, without its fixed half second.
    await page.waitForFunction(() => document.fonts.status === 'loaded' && [...document.images].every((i) => i.complete || i.getBoundingClientRect().top >= innerHeight)); // a lazy image below the fold never starts loading
  }
  return card;
}

/** Pixels a widget sticks out past its card (or the page) on the right: a long name that doesn't wrap or clip. */
export const overflow = (page, card) => card.evaluate((el) => {
  const box = el.getBoundingClientRect();
  const out = [];
  el.querySelectorAll('*').forEach((n) => {
    const r = n.getBoundingClientRect();
    if (!r.width || getComputedStyle(n).position === 'fixed') return;
    // An element inside a scroller (a wide table) may be wider than the card on purpose.
    for (let p = n.parentElement; p && p !== el; p = p.parentElement) if (/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowX) && p.getBoundingClientRect().right <= box.right + 1) return;
    if (r.right > box.right + 1) out.push(`${n.tagName.toLowerCase()}${n.className && typeof n.className === 'string' ? '.' + n.className.trim().split(/\s+/).join('.') : ''} sticks out ${Math.round(r.right - box.right)}px`);
  });
  return { page: document.documentElement.scrollWidth - document.documentElement.clientWidth, out };
});
