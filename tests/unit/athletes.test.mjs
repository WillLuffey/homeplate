/* Following golfers, tennis players, fighters and drivers, and the dashboard card for each of those sports. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';
import { golfFinal, ufcLast, ufcNext, nascarLast, eventsRespond } from '../fixtures/events.mjs';

const NOW = new Date('2026-01-16T01:30:00Z');
const text = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' '); };
const answers = (fn) => vi.stubGlobal('fetch', vi.fn(async (url) => { const j = fn(new URL(String(url))); return j ? { ok: true, status: 200, json: async () => j } : { ok: false, status: 503, json: async () => ({}) }; }));
const feed = (over = () => undefined) => answers((u) => { const o = over(u); return o === undefined ? eventsRespond(u) : o; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); localStorage.clear(); });
const start = () => { vi.useFakeTimers({ now: NOW, toFake: ['Date'] }); const HP = loadHP(); HP.settings.sanitize(); return HP; };
const follow = (HP, tab, id, name) => HP.favs.togglePlayer(tab, { id, name });
const widget = async (HP, tab, opts = {}) => text(await HP.events.widget(tab, Object.assign({ h24: false, hide: false, run: HP.cache.run() }, opts)));

describe('following athletes', () => {
  it('works for the four event sports, turns the tab on and is kept when settings are cleaned', () => {
    const HP = start();
    for (const tab of ['golf', 'tennis', 'ufc', 'nascar']) {
      follow(HP, tab, '7', 'Someone');
      HP.settings.sanitize();
      expect(HP.favs.isPlayer(tab, '7')).toBe(true);
      expect(HP.settings.get().leagues).toContain(tab);
      follow(HP, tab, '7', 'Someone');
      expect(HP.favs.isPlayer(tab, '7')).toBe(false);
    }
    follow(HP, 'f1', '7', 'Someone');
    expect(HP.favs.players('f1')).toEqual([]);
    expect(HP.followable(HP.leagues.nhl)).toBe(true);
    expect(HP.followable(undefined)).toBe(false);
  });
  it('survives an export and import', () => {
    const HP = start();
    follow(HP, 'golf', '101', 'Scottie Scheffler');
    const saved = HP.settings.export();
    HP.settings.reset(); HP.settings.import(saved);
    expect(HP.favs.players('golf')).toMatchObject([{ id: '101', name: 'Scottie Scheffler', teamId: '' }]);
  });
  it('finds athletes in ESPN search, by tour or default league, and asks by sport when narrowed', async () => {
    const HP = start(); const fetchMock = mockEspnFetch();
    expect((await HP.findPlayers('scheffler', 20, () => false, ['golf']))[0]).toMatchObject({ lg: 'golf', id: '101' });
    expect(String(fetchMock.mock.calls[0][0])).toContain('&sport=golf');
    expect((await HP.findPlayers('alpha', 20, () => false, ['ufc']))[0]).toMatchObject({ lg: 'ufc', id: '301' });
  });
});

describe('golf card', () => {
  it('shows the leaders with nobody followed', async () => {
    const HP = start(); feed();
    const t = await widget(HP, 'golf');
    expect(t).toContain('Sony Open in Hawaii');
    expect(t).toMatch(/Scottie Scheffler.*Rory McIlroy.*Collin Morikawa/);
    expect(t).not.toContain('Keegan Bradley');
    expect(t).toContain('LPGA Tour · next');
  });
  it('shows followed golfers, their day, and who is not playing', async () => {
    const HP = start(); feed();
    follow(HP, 'golf', '102', 'Rory McIlroy'); follow(HP, 'golf', '104', 'Keegan Bradley'); follow(HP, 'golf', '999', 'Not Here');
    const t = await widget(HP, 'golf');
    expect(t).toContain('T2 · -2 today, finished');
    expect(t).toContain('4 · Yet to play');
    expect(t).not.toContain('Scottie Scheffler');
    expect(t).toContain("Not in this week's fields: Not Here");
  });
  it('shows a finished tournament with a missed cut when none is being played', async () => {
    const HP = start(); feed((u) => (/golf\/pga\/scoreboard$/.test(u.pathname) ? { events: [golfFinal()] } : undefined));
    follow(HP, 'golf', '104', 'Max Homa');
    expect(await widget(HP, 'golf')).toMatch(/The Sentry.*Final.*Missed the cut/);
  });
  it('gives no positions in spoiler-free mode', async () => {
    const HP = start(); feed();
    follow(HP, 'golf', '102', 'Rory McIlroy');
    const t = await widget(HP, 'golf', { hide: true });
    expect(t).toContain('Results are hidden');
    expect(t).not.toContain('McIlroy');
  });
  it('says so when there is nothing on, and fails when ESPN does', async () => {
    const HP = start(); answers(() => ({ events: [] }));
    expect(await widget(HP, 'golf')).toContain('No tournaments to show right now.');
    localStorage.clear();
    const HP2 = start(); answers(() => null);
    await expect(HP2.events.widget('golf', { run: HP2.cache.run() })).rejects.toThrow();
    expect(await HP2.events.widget('nhl', {})).toBe('');
  });
});

describe('tennis card', () => {
  it('shows live matches with nobody followed', async () => {
    const HP = start(); feed();
    expect(await widget(HP, 'tennis')).toMatch(/Live.*Taylor Fritz/);
  });
  it('shows each followed player’s live, next or last match', async () => {
    const HP = start(); feed();
    follow(HP, 'tennis', '201', 'Somebody'); follow(HP, 'tennis', '999', 'Not Here');
    const t = await widget(HP, 'tennis');
    expect(t).toContain("Not in this week's draws: Not Here");
    expect(t).toMatch(/vs /);
  });
  it('shows only the tournament in spoiler-free mode', async () => {
    const HP = start(); feed();
    const t = await widget(HP, 'tennis', { hide: true });
    expect(t).toContain('Australian Open');
    expect(t).not.toContain('Fritz');
  });
  it('says so when there is nothing on', async () => {
    const HP = start(); answers(() => ({ events: [] }));
    expect(await widget(HP, 'tennis')).toContain('No tournaments on right now.');
    expect(await widget(HP, 'tennis', { hide: true })).toContain('No tournaments on right now.');
  });
});

describe('UFC card', () => {
  it('shows the next event and its main event', async () => {
    const HP = start(); feed();
    expect(await widget(HP, 'ufc')).toMatch(/Next event.*Alpha vs\. Bravo.*Alpha Main.*Bravo Main/);
  });
  it('shows a followed fighter’s next bout, else their last result', async () => {
    const HP = start(); feed();
    const last = ufcLast().competitions[0].competitors[0], next = ufcNext().competitions[0].competitors[0];
    follow(HP, 'ufc', next.id, 'Next One'); follow(HP, 'ufc', '999', 'Not Here');
    expect(await widget(HP, 'ufc')).toMatch(/Alpha Mainvs Bravo Main · .*No fight listed: Not Here/);
    expect(last.id).toBeTruthy();
  });
  it('tells how a followed fighter’s last bout ended, but not in spoiler-free mode', async () => {
    const HP = start(); feed((u) => (/mma\/ufc\/scoreboard$/.test(u.pathname) ? (u.search ? (u.searchParams.get('dates').startsWith('202511') || u.searchParams.get('dates').startsWith('202512') ? { events: [ufcLast()] } : { events: [] }) : { events: [] }) : undefined));
    follow(HP, 'ufc', '301', 'Winner');
    expect(await widget(HP, 'ufc')).toMatch(/Won · /);
    const t = await widget(HP, 'ufc', { hide: true });
    expect(t).toContain('No fight scheduled: Winner');
    expect(t).not.toContain('Won ·');
  });
  it('says so when no events are listed', async () => {
    const HP = start(); answers(() => ({ events: [] }));
    expect(await widget(HP, 'ufc')).toContain('No events are listed yet.');
  });
});

describe('NASCAR card', () => {
  it('shows the next race and the top of the standings with nobody followed', async () => {
    const HP = start(); feed();
    const t = await widget(HP, 'nascar');
    expect(t).toMatch(/Next race.*Daytona 500/);
    expect(t).toMatch(/2025 standings.*Kyle Larson.*1st in points · 2501.*Christopher Bell.*2nd in points/);
  });
  it('shows a followed driver’s place in the points and in the last race', async () => {
    const HP = start(); feed();
    follow(HP, 'nascar', '401', 'Kyle Larson'); follow(HP, 'nascar', '999', 'Not Here');
    const t = await widget(HP, 'nascar');
    expect(t).toContain('1st in points · 2501');
    expect(t).toContain('Last race P2');
    expect(t).not.toContain('Christopher Bell');
  });
  it('shows the running order while a race is on', async () => {
    const live = () => { const e = nascarLast(); e.status.type.state = 'in'; e.competitions[0].status.type.state = 'in'; return { events: [e] }; };
    const HP = start(); feed((u) => (/nascar-premier\/scoreboard$/.test(u.pathname) && !u.search ? live() : undefined));
    expect(await widget(HP, 'nascar')).toMatch(/Racing now.*Ryan Blaney.*P1/);
    follow(HP, 'nascar', '402', 'William Byron');
    expect(await widget(HP, 'nascar')).toContain('Running P3');
    const t = await widget(HP, 'nascar', { hide: true });
    expect(t).not.toContain('P3');
    expect(t).toContain('Results are hidden');
  });
  it('says so when no race is listed, and does without standings that fail', async () => {
    const HP = start(); answers((u) => (/standings$/.test(u.pathname) ? null : { events: [] }));
    expect(await widget(HP, 'nascar')).toContain('No race is on the calendar yet.');
    expect(await widget(HP, 'nascar', { hide: true })).toContain('No race is on the calendar yet.');
  });
});
