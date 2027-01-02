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
    expect(HP.events.cards('constructor', {})).toEqual([]);
  });
});

describe('golf leaderboard', () => {
  it('shares a position among equal scores and shows today and holes played while a round is on', () => {
    const e = loadHP().events.golfField(golfLive());
    expect(e.rows.map((r) => [r.pos, r.name, r.today, r.thru])).toEqual([
      ['1', 'Scottie Scheffler', '-2', '9'], ['T2', 'Rory McIlroy', '-2', 'F'], ['T2', 'Collin Morikawa', '', ''], ['4', 'Keegan Bradley', '', ''],
    ]);
  });
  it('does not call a player cut for not having teed off in the third round, or show an unfinished round as a score', () => {
    const live = golfLive();
    const comp = live.competitions[0];
    comp.status.period = 3;
    const hole = (n) => Array.from({ length: n }, () => ({}));
    const round = (period, value, holes) => ({ period, value, displayValue: value ? '-1' : '-', linescores: hole(holes) });
    comp.competitors[0].linescores = [round(1, 68, 18), round(2, 68, 18), round(3, 30, 8)];
    comp.competitors[1].linescores = [round(1, 69, 18), round(2, 69, 18), round(3, 0, 0)];
    const e = loadHP().events.golfField(live);
    expect(e.rows.filter((r) => r.cut)).toEqual([]);
    expect(e.rows[0]).toMatchObject({ thru: '8', today: '-1' });
    expect(e.rows[0].rounds.map((r) => r.n)).toEqual([1, 2]);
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
    expect(Object.keys(c)).toEqual(['Now and next', 'Leaderboards', 'PGA Tour schedule', 'LPGA Tour schedule']);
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
    expect(text(c['Last event'])).toContain('Delta Champ (won)');
    expect(c['Last event']).toMatch(/Delta Champ <img class="ev-flag" src="[^"]+countries\/500\/bra\.png" alt="Brazil"/);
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

describe('dates, saved copies and tables', () => {
  it('reads a real start time where the viewer is, and a midnight Eastern stamp as its own day', async () => {
    const HP = start();
    const at = (name, date) => ({ id: name, name, date, competitions: [{}] });
    answers((url) => (url.pathname.endsWith('standings') ? {} : { events: [at('Evening race', '2026-02-15T01:00Z'), at('Untimed race', '2026-02-28T05:00Z')] }));
    const c = await cards(HP, 'nascar');
    const local = new Date('2026-02-15T01:00Z').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    expect(text(c['Coming up'])).toContain(`Evening race${local}`);
    expect(text(c['Coming up'])).toContain('Untimed raceFeb 28');
  });
  it('shows the time of a match at midnight Eastern when ESPN says it is set, and only the day when not', async () => {
    const HP = start();
    const player = (name) => ({ athlete: { displayName: name } });
    const match = (id, date, timeValid) => ({ id, date, timeValid, status: { type: { state: 'pre' } }, competitors: [player(`${id} one`), player(`${id} two`)] });
    answers(() => ({ events: [{ id: 't', name: 'Open', groupings: [{ grouping: { slug: 'mens-singles' }, competitions: [match('set', '2026-01-20T05:00Z', true), match('unset', '2026-01-21T05:00Z', false)] }] }] }));
    const html = text((await cards(HP, 'tennis'))['ATP matches']);
    expect(html).toContain(HP.fmtGameTime({ date: '2026-01-20T05:00:00.000Z' }, false));
    expect(html).toMatch(/Jan 21unset one/);
  });
  it('keeps the short schedule and the full cards apart when both look ahead', async () => {
    const HP = start();
    answers((url) => (!url.search ? { events: [ufcLast()] } : eventsRespond(url)));
    await cards(HP, 'ufc'); // "Coming up" has saved the short form
    const again = HP.events.cards('ufc', { h24: false, hide: false, run: HP.cache.run() });
    await again.find((x) => x.title === 'Coming up').load();
    expect(text(await again.find((x) => x.title === 'Next event').load())).toContain('Alpha Main');
  });
  it('asks again after a minute for something live, even after a reload', async () => {
    const HP = start(); const fetch = mockEspnFetch();
    await cards(HP, 'golf');
    const asked = () => fetch.mock.calls.filter(([u]) => /golf\/pga\/scoreboard$/.test(String(u))).length;
    const again = loadHP({ clearStorage: false });
    vi.setSystemTime(NOW.getTime() + 2 * 60000);
    await cards(again, 'golf');
    expect(asked()).toBe(2);
  });
  it('sorts a golf leaderboard best first', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'golf');
    document.body.innerHTML = `<div class="card">${c['PGA Tour']}</div>`;
    HP.tables.enhance(document.body);
    [...document.querySelectorAll('[data-tsort]')].find((b) => b.textContent === 'Score').click();
    expect(document.querySelector('tbody tr').textContent).toContain('Scottie Scheffler');
    // holes played are not a score: the most come first
    [...document.querySelectorAll('[data-tsort]')].find((b) => b.textContent === 'Thru').click();
    expect(document.querySelector('tbody tr').textContent).toContain('Rory McIlroy');
    document.body.innerHTML = '';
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
    for (const bad of [null, {}, { events: 'x' }, { events: [null, {}] }, { children: [null] }]) {
      expect(HP.events.raceEvents(bad)).toEqual([]);
      expect(HP.events.fightEvents(bad)).toEqual([]);
      expect(HP.events.tennisEvents(bad, 'mens-singles')).toEqual([]);
      expect(HP.events.raceStandings(bad).rows).toEqual([]);
    }
    answers(() => ({}));
    const c = await cards(HP, 'nascar');
    expect(text(c['Next race'])).toContain('No race is on the calendar yet.');
    expect(text(c['Last race'])).toContain('No race results');
    expect(text(c["Drivers' standings"])).toContain('No standings yet');
  });
});

describe('photos, countdowns, featured cards and news', () => {
  const dom = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
  it('files a photo under the athlete number, over their initials, and takes flags only from ESPN', async () => {
    const HP = start(); mockEspnFetch();
    const c = await cards(HP, 'golf');
    const face = dom(c['PGA Tour']).querySelector('td.team .ev-face');
    expect(face.querySelector('img').getAttribute('src')).toBe('https://a.espncdn.com/combiner/i?img=/i/headshots/golf/players/full/101.png&w=96&h=70');
    expect(face.querySelector('i').dataset.i).toBe('SS');
    const golfer = (over) => HP.events.golfField({ competitions: [{ competitors: [Object.assign({ order: 1, athlete: { displayName: 'Cher', flag: { href: 'https://evil.example/x.png', alt: 'USA' } } }, over)] }] }).rows[0];
    expect(golfer({ id: '5' })).toMatchObject({ id: '5', flag: '', country: 'USA' });
    expect(golfer({ id: '../5' }).id).toBe('');
  });
  it('puts the top three of a leaderboard under their photos', async () => {
    const HP = start(); mockEspnFetch();
    const week = dom((await cards(HP, 'golf'))['Now and next']);
    expect([...week.querySelectorAll('.ev-podium b')].map((b) => b.textContent)).toEqual(['Scottie Scheffler', 'Rory McIlroy', 'Collin Morikawa']);
    expect(text(week.innerHTML)).toContain('LPGA Tour · next');
    const hidden = (await cards(HP, 'golf', { hide: true }))['Now and next'];
    expect(hidden).toContain('Sony Open in Hawaii');
    expect(hidden).not.toContain('Scheffler');
  });
  it('counts down to a set time with a ticking clock, and to a day with no time in days', async () => {
    const HP = start(); mockEspnFetch();
    expect(dom((await cards(HP, 'ufc'))['Next event']).querySelector('[data-countdown]').dataset.countdown).toBe('2026-01-17T22:00:00.000Z');
    // the LPGA's next tournament is Jan 29, two weeks after today
    const days = Math.round((Date.UTC(2026, 0, 29) - Date.UTC(NOW.getFullYear(), NOW.getMonth(), NOW.getDate())) / 86400000);
    expect(text((await cards(HP, 'golf'))['Now and next'])).toContain(`${days}days`);
  });
  it('faces off the main event and the featured tennis match, without results in spoiler-free mode', async () => {
    const HP = start(); mockEspnFetch();
    const main = dom((await cards(HP, 'ufc'))['Next event']);
    expect([...main.querySelectorAll('.ev-corner b')].map((b) => b.textContent)).toEqual(['Alpha Main', 'Bravo Main']);
    const live = (await cards(HP, 'tennis'))['Featured match'];
    expect(dom(live).querySelectorAll('.ev-corner')).toHaveLength(2);
    expect(live).toContain('chip live');
    const hidden = (await cards(HP, 'tennis', { hide: true }))['Featured match'];
    expect(hidden).toContain('Australian Open');
    expect(hidden).not.toContain('ev-corner');
  });
  it('merges both tours\u2019 headlines, newest first and once each, and leaves them out when ESPN news is off', async () => {
    const HP = start(); mockEspnFetch();
    const news = dom((await cards(HP, 'golf')).News);
    expect([...news.querySelectorAll('.h')].map((h) => h.textContent).sort()).toEqual(['A story both tours carry', 'lpga headline', 'pga headline']);
    expect(news.querySelector('a.news:last-child .h').textContent).toBe('A story both tours carry');
    expect(Object.keys(await cards(HP, 'golf', { news: false }))).not.toContain('News');
    expect(Object.keys(await cards(HP, 'ufc', { hide: true }))).not.toContain('News');
  });
  it('says so when the news cannot be had, or there is none', async () => {
    const HP = start();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })));
    const card = HP.events.cards('ufc', { h24: false, hide: false, run: HP.cache.run() }).find((c) => c.title === 'News');
    await expect(card.load()).rejects.toThrow();
    answers(() => ({}));
    expect(text((await cards(HP, 'nascar')).News)).toContain('No news right now.');
  });
  it('keeps a tournament on while later matches wait for their players', () => {
    const HP = loadHP();
    const side = (name) => ({ athlete: { displayName: name } });
    const match = (state, a, b) => ({ status: { type: { state } }, competitors: [side(a), side(b)] });
    const [e] = HP.events.tennisEvents({ events: [{ id: 't', name: 'Open', groupings: [{ grouping: { slug: 'mens-singles' }, competitions: [match('post', 'A', 'B'), match('pre', 'TBD', 'TBD')] }] }] }, 'mens-singles');
    expect(e.state).toBe('pre');
  });
  it('features a match that is due but not yet marked live', async () => {
    const HP = start();
    const side = (name) => ({ athlete: { displayName: name } });
    const match = (id, date) => ({ id, date, status: { type: { state: 'pre' } }, competitors: [side(`${id} one`), side(`${id} two`)] });
    answers(() => ({ events: [{ id: 't', name: 'Open', groupings: [{ grouping: { slug: 'mens-singles' }, competitions: [match('due', '2026-01-16T01:00Z'), match('later', '2026-01-17T01:00Z')] }] }] }));
    expect(text((await cards(HP, 'tennis'))['Featured match'])).toContain('due one');
  });
  it('still fills the top cards when one tour cannot be had', async () => {
    const HP = start();
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const u = new URL(String(url)), down = /lpga|wta/.test(u.pathname);
      return { ok: !down, status: down ? 500 : 200, json: async () => eventsRespond(u) };
    }));
    expect(text((await cards2(HP, 'golf', 'Now and next')))).toContain('Sony Open in Hawaii');
    expect(text((await cards2(HP, 'tennis', 'Featured match')))).toContain('ATP');
  });
  it('marks the winner in a face-off, keeps news focusable across redraws and draws art for a story with no picture', async () => {
    const HP = start();
    const live = ufcLast(); live.status.type = { state: 'in' };
    answers((url) => (url.pathname.endsWith('news') ? { articles: [{ headline: 'Bare', links: { web: { href: 'https://www.espn.com/a' } } }] } : url.search ? { events: [] } : { events: [live] }));
    const next = dom(await cards2(HP, 'ufc', 'Next event'));
    expect(next.querySelector('.ev-corner.won b').textContent).toBe('Delta Champ (won)');
    const news = dom(await cards2(HP, 'ufc', 'News', { art: () => '<span class="news-art"></span>' }));
    expect(news.querySelector('a.news').dataset.key).toBe('https://www.espn.com/a');
    expect(news.querySelector('a.news .news-art')).not.toBeNull();
  });
});
const cards2 = (HP, tab, title, opts = {}) => HP.events.cards(tab, { h24: false, hide: false, run: HP.cache.run(), ...opts }).find((c) => c.title === title).load();

describe('sparse and unusual feeds on the event tabs', () => {
  /** Every card of a tab, drawn from one scoreboard answer (and one for news and standings). */
  const draw = async (tab, events, { other = {}, ...opts } = {}) => {
    const HP = start();
    answers((url) => (/news$|standings$/.test(url.pathname) ? other : { events }));
    return cards(HP, tab, opts);
  };
  const st = (state) => ({ type: { state } });
  const named = (displayName, extra = {}) => ({ athlete: { displayName, ...extra } });

  it('draws a golfer with one name, no number, no flag and no score', async () => {
    const field = [{ order: 1, ...named('Tiger', { flag: { alt: 'USA' } }), score: { displayValue: '-3' }, linescores: [{ period: 1, value: 68, linescores: [] }] }, { order: 2, ...named('No Score') }];
    const done = await draw('golf', [{ id: 'g', name: 'Open', status: st('post'), competitions: [{ status: st('post'), competitors: field }] }]);
    expect(done['PGA Tour']).toContain('data-i="T"');
    expect(done['PGA Tour']).toContain('<small class="muted">USA</small>');
    const live = await draw('golf', [{ id: 'g', name: 'Open', status: st('in'), competitions: [{ status: st('in'), competitors: field }] }]);
    expect(text(live['Now and next'])).toContain('Tiger');
  });
  it('draws a match with no round, court or status words, and a tournament with no matches', async () => {
    const m = (state, extra = {}) => ({ id: state, date: '2026-01-16T03:00Z', status: st(state), competitors: [named('One', {}), named('Two')], ...extra });
    const out = await draw('tennis', [{ id: 't', name: 'Open', groupings: [{ grouping: { slug: 'mens-singles' }, competitions: [m('in'), m('post'), m('pre', { date: 'soon' })] }] }]);
    expect(text(out['ATP matches'])).toContain('Live');
    expect(text(out['ATP matches'])).toContain('Final');
    const empty = await draw('tennis', [{ id: 't', name: 'Later Open' }]);
    expect(text(empty['Featured match'])).toContain('Later Open');
  });
  it('draws a fight card with no records or weights, one with no fights, and none at all', async () => {
    const bout = (state) => ({ status: st(state), competitors: [named('Red'), named('Blue')] });
    const live = await draw('ufc', [{ id: 'u', name: 'Card', status: st('in'), competitions: [bout('in'), bout('post')] }]);
    expect(text(live['Next event'])).toContain('Fight card');
    const bare = await draw('ufc', [{ id: 'u', name: 'Card', date: '2026-02-01T00:00Z', competitions: [] }]);
    expect(bare['Next event']).not.toContain('ev-versus');
    expect(bare['Next event']).toContain('data-countdown');
    const none = await draw('ufc', []);
    expect(text(none['Next event'])).toContain('No fight card to show.');
    expect(text(none['Last event'])).toContain('No fight card to show.');
  });
  it('counts down one day, and nothing for a day that is today, past or not given', async () => {
    const race = (date) => draw('nascar', [{ id: 'r', name: 'Race', date, competitions: [{}] }]).then((c) => dom(c['Next race']));
    expect(text((await race('2026-01-16T05:00Z')).innerHTML)).toMatch(/1day(?!s)/);
    for (const date of ['2026-01-15T05:00Z', '2026-01-10T20:00Z', '']) expect((await race(date)).querySelector('.cd-clock'), date).toBeNull();
  });
  it('reads standings and headlines that leave things out', async () => {
    const standings = { children: [{ standings: { entries: [{ athlete: { name: 'Only Name' }, stats: [{ name: 'rank', value: 1 }] }] } }] };
    const table = await draw('nascar', [], { other: standings });
    expect(text(table["Drivers' standings"])).toContain('Only Name');
    expect(table["Drivers' standings"]).not.toContain('season</p>');
    const news = await draw('nascar', [], { other: { articles: [{ type: 'Media', headline: 'Clip', links: { web: { href: 'http://www.espn.com/clip' } } }, { headline: 'Older', links: { web: { href: 'https://www.espn.com/old' } } }] } });
    expect(news.News).toContain('href="https://www.espn.com/clip"');
    expect(text(news.News)).toContain('Clip');
  });
});
const dom = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };

describe('a saved schedule that still calls a finished event upcoming', () => {
  const ev = (id, state, date) => ({ id, name: `Event ${id}`, date, status: { type: { state } }, competitions: [{ status: { type: { state } } }] });
  it.each([['ufc', 'Next event', 'No fight card to show.'], ['nascar', 'Next race', 'No race is on the calendar yet.']])('%s does not show it as next', async (tab, title, none) => {
    const HP = start();
    answers((u) => ({ events: [ev('1', u.search.includes('dates=') ? 'pre' : 'post', '2026-01-15T20:00Z')] }));
    const next = HP.events.cards(tab, { h24: false, hide: false, run: HP.cache.run() }).find((c) => c.title === title);
    expect(text(await next.load())).toContain(none);
  });
});
