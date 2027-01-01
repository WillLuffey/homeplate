import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';
import { golfFinal, golfLive, ufcLast, nascarLast, eventsRespond } from '../fixtures/events.mjs';

const NOW = new Date('2026-01-16T01:30:00Z');
const text = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' '); };
/** Every card of a tab, loaded: { title: html }. */
async function cards(HP, tab, opts = {}) {
  const out = {};
  for (const c of HP.events.cards(tab, Object.assign({ h24: false, hide: false, run: HP.cache.run() }, opts))) out[c.title] = await c.load();
  return out;
}
const answers = (fn) => vi.stubGlobal('fetch', vi.fn(async (url) => ({ ok: true, status: 200, json: async () => fn(new URL(String(url))) })));

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
const start = () => { vi.useFakeTimers({ now: NOW, toFake: ['Date'] }); return loadHP(); };

describe('golf, tennis, UFC and NASCAR tabs', () => {
  it('are tabs with no teams or players, off until switched on', () => {
    const HP = loadHP();
    for (const id of ['golf', 'tennis', 'ufc', 'nascar']) {
      expect(HP.leagues[id]).toMatchObject({ special: true, teams: [] });
      expect(HP.leagues[id].teamById('1')).toBeNull();
      expect(HP.leagues[id].playerById('1')).toBeNull();
      expect(HP.events.has(id)).toBe(true);
      expect(HP.settings.get().leagues).not.toContain(id);
    }
    expect(HP.events.has('f1')).toBe(false);
  });
});

describe('golf leaderboard', () => {
  it('shares a position among equal scores and shows today and holes played while a round is on', () => {
    const e = loadHP().events.golfField(golfLive());
    expect(e.rows.map((r) => [r.pos, r.name, r.today, r.thru])).toEqual([
      ['1', 'Scottie Scheffler', '-2', '9'], ['T2', 'Rory McIlroy', '-2', 'F'], ['T2', 'Collin Morikawa', '', ''], ['4', 'Keegan Bradley', '', ''],
    ]);
  });
  it('gives a playoff winner 1st alone, and marks who missed the cut', () => {
    const e = loadHP().events.golfField(golfFinal());
    expect(e.rows.map((r) => [r.pos, r.name, r.cut])).toEqual([['1', 'Hideki Matsuyama', false], ['2', 'Tom Kim', false], ['3', 'Sungjae Im', false], ['', 'Max Homa', true]]);
  });
  it('draws the tournament being played, the next tournaments, and the dates of each', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'golf');
    expect(text(c['PGA Tour'])).toContain('Sony Open in Hawaii');
    expect(text(c['PGA Tour'])).toContain('Round 2');
    expect(text(c['PGA Tour'])).toContain('Thru');
    expect(text(c['PGA Tour schedule'])).toContain('The American Express');
    expect(text(c['PGA Tour schedule'])).toContain('Jan 22 – Jan 25');
    expect(text(c['PGA Tour schedule'])).not.toContain('Called Off Classic');
    expect(text(c['LPGA Tour'])).toContain('No leaderboard to show yet.');
  });
  it('falls back to the last finished tournament between events', async () => {
    const HP = start();
    answers((url) => (!url.search ? { events: [] } : { events: [golfFinal()] }));
    const c = await cards(HP, 'golf');
    expect(text(c['PGA Tour'])).toContain('The Sentry');
    expect(text(c['PGA Tour'])).toContain('CUT');
    expect(text(c['PGA Tour'])).not.toContain('Thru');
  });
  it('hides leaderboards in spoiler-free mode but keeps the schedule', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'golf', { hide: true });
    expect(Object.keys(c)).toEqual(['Leaderboards', 'PGA Tour schedule', 'LPGA Tour schedule']);
    expect(c.Leaderboards).toContain('data-id="sec:golf"');
  });
});

describe('tennis', () => {
  it("takes each tour's own singles draw, leaving out matches with no players yet", async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'tennis');
    const atp = text(c['ATP matches']);
    expect(atp).toContain('Live now');
    expect(atp).toContain('Coming up');
    expect(atp).toContain('Latest results');
    expect(atp).toContain('Jannik Sinner');
    expect(atp).not.toContain('Sabalenka');
    expect(atp).not.toContain('TBD');
    expect(text(c['WTA matches'])).toContain('Aryna Sabalenka');
    expect(c['ATP matches']).toContain('<span class="ev-set">6<sup>4</sup></span>'); // the loser's tiebreak points
    expect(text(c['ATP rankings'])).toContain('11,000 pts');
  });
  it('lists only the tournaments in spoiler-free mode', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'tennis', { hide: true });
    expect(text(c['ATP tournaments'])).toContain('Australian Open');
    expect(Object.values(c).join('')).not.toContain('Sinner');
  });
  it('says so when nothing is on', async () => {
    const HP = start();
    answers(() => ({}));
    const c = await cards(HP, 'tennis');
    expect(text(c['ATP matches'])).toContain('No singles matches on right now.');
    expect(text(c['ATP rankings'])).toContain('Nothing listed right now.');
  });
});

describe('UFC', () => {
  it('lists a card from the main event down, with how each fight ended', () => {
    const [e] = loadHP().events.fightEvents({ events: [ufcLast()] });
    expect(e.fights.map((f) => [f.fighters[0].name, f.method, f.round])).toEqual([['Delta Champ', 'Decision', 5], ['Arm Bar', 'Submission', 2], ['Quick Finish', 'KO/TKO', 1]]);
  });
  it('shows the next card, the last one and what is coming', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'ufc');
    expect(text(c['Next event'])).toContain('Alpha Main');
    expect(text(c['Next event'])).toContain('20-1-0');
    expect(text(c['Last event'])).toContain('KO/TKO · R1 0:58');
    expect(text(c['Last event'])).toContain('Delta Champ Brazil (won)');
    expect(text(c['Coming up'])).toContain('T-Mobile Arena, Las Vegas, NV');
  });
  it('gives nothing away in spoiler-free mode, even while a card is on', async () => {
    const HP = start();
    const live = ufcLast(); live.status.type = { state: 'in' };
    answers((url) => (!url.search ? { events: [live] } : { events: [] }));
    const c = await cards(HP, 'ufc', { hide: true });
    expect(c['Next event']).not.toMatch(/\(won\)|KO\/TKO|25-2-0/);
    expect(c.Results).toContain('data-id="sec:ufc"');
  });
  it('looks further ahead when nothing is listed as next', async () => {
    const HP = start();
    answers((url) => (!url.search ? { events: [] } : eventsRespond(url)));
    expect(text((await cards(HP, 'ufc'))['Next event'])).toContain('Alpha vs. Bravo');
  });
});

describe('NASCAR', () => {
  it('shows the next race, the last finishing order and the standings in order', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'nascar');
    expect(text(c['Next race'])).toContain('Daytona 500');
    expect(text(c['Last race'])).toMatch(/Phoenix.*Ryan Blaney.*Kyle Larson/);
    expect(text(c["Drivers' standings"])).toMatch(/2025 season.*Kyle Larson2501.*Christopher Bell2452/);
  });
  it('shows the running order during a race, but not in spoiler-free mode', async () => {
    const HP = start();
    const live = nascarLast(); live.competitions[0].status.type.state = 'in'; live.status.type.state = 'in';
    answers((url) => (url.pathname.endsWith('standings') ? {} : { events: [live] }));
    expect(text((await cards(HP, 'nascar'))['Next race'])).toContain('Ryan Blaney');
    const hidden = await cards(HP, 'nascar', { hide: true });
    expect(hidden['Next race']).not.toContain('Blaney');
    expect(Object.keys(hidden)).toEqual(['Next race', 'Results and standings', 'Coming up']);
  });
  it('copes with empty or odd answers', async () => {
    const HP = loadHP();
    for (const bad of [null, {}, { events: 'x' }, { events: [null, {}] }, { children: [null] }, { rankings: [null] }]) {
      expect(HP.events.raceEvents(bad)).toEqual([]);
      expect(HP.events.fightEvents(bad)).toEqual([]);
      expect(HP.events.tennisEvents(bad, 'mens-singles')).toEqual([]);
      expect(HP.events.raceStandings(bad).rows).toEqual([]);
      expect(HP.events.rankings(bad)).toEqual([]);
    }
    answers(() => ({}));
    const c = await cards(HP, 'nascar');
    expect(text(c['Next race'])).toContain('No race is on the calendar yet.');
    expect(text(c['Last race'])).toContain('No race results');
    expect(text(c["Drivers' standings"])).toContain('No standings yet');
  });
});
