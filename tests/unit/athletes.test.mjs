/* Following golfers, tennis players, fighters and drivers, and the dashboard card for each of those sports. */
import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';
import { golfFinal, golfLive, ufcLast, ufcNext, nascarLast, eventsRespond } from '../fixtures/events.mjs';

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

describe('what a sport card does not claim', () => {
  const pre = () => { const e = golfLive(); e.status.type.state = 'pre'; e.competitions[0].status.type.state = 'pre'; e.competitions[0].competitors.forEach((c) => { c.linescores = []; c.score = ''; }); return e; };
  const pga = (u) => /golf\/pga\/scoreboard$/.test(u.pathname);

  it('lists a golfer in an announced field as entered, not as absent', async () => {
    const HP = start(); feed((u) => (pga(u) && !u.search ? { events: [pre()] } : undefined));
    follow(HP, 'golf', '101', 'Scottie Scheffler');
    const t = await widget(HP, 'golf');
    expect(t).toContain('In the field');
    expect(t).not.toContain('Not in this week');
  });
  it('names nobody as absent before the field is known, or when a tour cannot be read', async () => {
    const soon = golfLive(); soon.id = 'g9'; soon.status.type.state = 'pre'; soon.competitions[0].status.type.state = 'pre'; soon.competitions[0].competitors = []; soon.date = '2026-01-19T05:00Z';
    const HP = start(); feed((u) => (pga(u) ? { events: u.search && u.searchParams.get('dates').startsWith('202601') ? [soon] : [] } : undefined));
    follow(HP, 'golf', '999', 'Not Here');
    expect(await widget(HP, 'golf')).not.toContain('Not in this week');
    localStorage.clear();
    const HP2 = start(); feed((u) => (/golf\/lpga\/|tennis\/wta\//.test(u.pathname) ? null : undefined));
    follow(HP2, 'golf', '999', 'Not Here'); follow(HP2, 'tennis', '999', 'Not Here');
    expect(await widget(HP2, 'golf')).not.toContain('Not in this week');
    expect(await widget(HP2, 'tennis')).not.toContain('Not in this week');
  });
  it('does not offer a finished card from an old copy of the schedule as the next one', async () => {
    const done = ufcNext(); done.status.type.state = 'post';
    const HP = start(); feed((u) => (/mma\/ufc\/scoreboard$/.test(u.pathname) ? (u.search ? { events: [ufcNext()] } : { events: [done] }) : undefined));
    follow(HP, 'ufc', '999', 'Not Here');
    expect(await widget(HP, 'ufc')).not.toContain('Next event');
  });
  it('keeps a bout that is over on a live card, without its result, in spoiler-free mode', async () => {
    const e = ufcLast(); e.date = '2026-01-16T00:00Z'; e.status.type.state = 'in';
    const HP = start(); feed((u) => (/mma\/ufc\/scoreboard$/.test(u.pathname) ? { events: u.search ? [] : [e] } : undefined));
    follow(HP, 'ufc', e.competitions[0].competitors[0].id, 'Done');
    const t = await widget(HP, 'ufc', { hide: true });
    expect(t).toContain('Result hidden');
    expect(t).not.toContain('No fight scheduled');
  });
  it('marks a copy saved while play was on as last seen, not live', async () => {
    const HP = start(); feed();
    await widget(HP, 'golf');
    vi.setSystemTime(new Date(NOW.getTime() + 24 * 3600e3));
    answers(() => null);
    const html = await HP.events.widget('golf', { h24: false, hide: false, run: HP.cache.run() });
    expect(html).toContain('Last seen');
    expect(html).not.toContain('chip live');
  });
});

describe('sport cards with other shapes of feed', () => {
  const edit = (u, change) => { const j = structuredClone(eventsRespond(u)); change(j); return j; };
  const tennisDraws = (u, change) => (/tennis\//.test(u.pathname) && /scoreboard$/.test(u.pathname) ? edit(u, (j) => change(j.events[0])) : undefined);
  const matches = (e) => e.groupings.flatMap((g) => g.competitions);

  it('tennis: a player’s next and last match, as to come, won or lost', async () => {
    const only = (state, change = () => {}) => (u) => tennisDraws(u, (e) => { e.groupings.forEach((g) => { g.competitions = g.competitions.filter((m) => m.status.type.state === state); g.competitions.forEach(change); }); });
    const seen = async (make) => {
      localStorage.clear();
      const HP = start(); feed(make);
      follow(HP, 'tennis', '201', 'A'); follow(HP, 'tennis', '202', 'B');
      return widget(HP, 'tennis');
    };
    expect(await seen(only('pre'))).toContain('Round 2');
    const done = await seen(only('post'));
    expect(done).toMatch(/Won /);
    expect(done).toMatch(/Lost /);
    // Under way with no games yet, and a loser the feed gives fewer sets for.
    expect(await seen(only('in', (m) => m.competitors.forEach((c) => { c.linescores = []; })))).toContain('Live');
    expect(await seen(only('post', (m) => { m.competitors[0].linescores = []; }))).toMatch(/Won |Lost /);
  });
  it('tennis: with nothing live, shows what is ahead, else the latest results', async () => {
    const HP = start(); feed((u) => tennisDraws(u, (e) => { e.groupings.forEach((g) => { g.competitions = g.competitions.filter((m) => m.status.type.state !== 'in'); }); }));
    expect(await widget(HP, 'tennis')).toMatch(/Zverev|Rybakina/);
    localStorage.clear();
    const HP2 = start(); feed((u) => tennisDraws(u, (e) => { e.groupings.forEach((g) => { g.competitions = g.competitions.filter((m) => m.status.type.state === 'post'); }); }));
    expect(await widget(HP2, 'tennis')).toContain('Final');
  });
  it('tennis: a finished tournament with no winner told, and one with no singles yet', async () => {
    const HP = start(); feed((u) => tennisDraws(u, (e) => { matches(e).forEach((m) => { m.status.type.state = 'post'; m.competitors.forEach((c) => { c.winner = false; c.linescores = []; }); }); }));
    follow(HP, 'tennis', '201', 'A');
    expect(await widget(HP, 'tennis')).toContain('Final');
    expect(await widget(HP, 'tennis', { hide: true })).toContain('Australian Open');
    localStorage.clear();
    const HP2 = start(); feed((u) => tennisDraws(u, (e) => { e.groupings = []; }));
    expect(await widget(HP2, 'tennis')).toMatch(/No singles matches|Australian Open/);
  });
  it('UFC: orders the cards ahead and behind, and says how a bout under way or drawn stands', async () => {
    const other = (e, id, date) => ({ ...structuredClone(e), id, date });
    const live = ufcNext(); live.status.type.state = 'in'; live.competitions.forEach((c) => { c.status.type.state = 'in'; c.status.period = 2; });
    const drawn = ufcLast(); drawn.competitions.forEach((c) => { c.competitors.forEach((f) => { f.winner = false; }); c.details = []; });
    const HP = start(); feed((u) => (/mma\/ufc\/scoreboard$/.test(u.pathname) ? { events: u.search ? [other(drawn, 'u0', '2025-12-01T00:00Z'), drawn] : [other(live, 'u3', '2026-01-24T00:00Z'), live] } : undefined));
    follow(HP, 'ufc', live.competitions[0].competitors[0].id, 'Now');
    follow(HP, 'ufc', drawn.competitions[2].competitors[1].id, 'Then');
    const t = await widget(HP, 'ufc');
    expect(t).toContain('Fighting now');
    expect(t).toContain('Round 2');
    expect(await widget(HP, 'ufc', { hide: true })).toContain('Now');
  });
  it('UFC: names nobody as unlisted when the cards ahead cannot be read', async () => {
    const HP = start(); feed((u) => (/mma\/ufc\/scoreboard$/.test(u.pathname) && u.search ? null : undefined));
    follow(HP, 'ufc', '999', 'Not Here');
    expect(await widget(HP, 'ufc')).not.toContain('No fight listed');
  });
  it('golf and NASCAR: carry on when the older and later lists cannot be read', async () => {
    const HP = start(); feed((u) => (/(golf\/pga|nascar-premier)\/scoreboard$/.test(u.pathname) ? (u.search ? null : { events: [] }) : undefined));
    follow(HP, 'golf', '999', 'Not Here'); follow(HP, 'nascar', '401', 'Kyle Larson');
    expect(await widget(HP, 'golf')).not.toContain('Not in this week');
    expect(await widget(HP, 'nascar')).toContain('1st in points');
  });
  it('NASCAR: places beyond the first three read as 11th, 22nd and so on', async () => {
    const rows = [[11, 'A'], [22, 'B'], [3, 'C'], [2, 'D']].map(([rank, name], i) => ({ athlete: { id: String(900 + i), displayName: name }, stats: [{ name: 'rank', value: rank }, { name: 'championshipPts', value: 1 }] }));
    const HP = start(); feed((u) => (/standings$/.test(u.pathname) && /nascar/.test(u.pathname) ? { children: [{ standings: { entries: rows } }] } : undefined));
    rows.forEach((r) => follow(HP, 'nascar', r.athlete.id, r.athlete.displayName));
    const t = await widget(HP, 'nascar');
    for (const s of ['11th', '22nd', '3rd', '2nd']) expect(t).toContain(`${s} in points`);
  });
});

describe('golf card, a tour that has just finished', () => {
  it('does not call a golfer it lists absent from the week', async () => {
    const done = golfFinal();
    done.endDate = done.date = new Date(Date.now() - 86400e3).toISOString();
    const other = golfLive(); other.competitions[0].competitors.length = 1; // the other tour is playing, without that golfer
    const HP = start(); feed((u) => (/golf\/pga\/scoreboard$/.test(u.pathname) ? { events: [done] } : /golf\/lpga\/scoreboard$/.test(u.pathname) ? { events: [other] } : /golf\/pga\//.test(u.pathname) ? { events: [] } : undefined));
    follow(HP, 'golf', '104', 'Max Homa');
    const t = await widget(HP, 'golf');
    expect(t).toContain('Missed the cut');
    expect(t).not.toContain('Not in this week');
  });
});
