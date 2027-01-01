import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';
import { NOW, WORLD, espnEvent } from '../fixtures/espn.mjs';

let HP, fetch;
const LG = (id) => HP.leagues[id];
beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  HP = loadHP();
  fetch = mockEspnFetch();
});
afterEach(() => vi.useRealTimers());

const urls = () => fetch.mock.calls.map(([u]) => String(u));
const jan = (d) => new Date(2026, 0, d, 12);

describe('league registry', () => {
  it('registers every league', () => {
    expect(Object.keys(HP.leagues).sort()).toEqual([...['arg', 'bundesliga', 'efl', 'epl', 'eredivisie', 'laliga', 'lib', 'ligamx', 'ligue1', 'mlb', 'mls', 'nba', 'ncaaf', 'ncaam', 'ncaaw', 'ncaamh', 'ncaawh', 'ncaaml', 'ncaawl', 'nfl', 'nhl', 'nll', 'nwsl', 'pll', 'por', 'seriea', 'ucl', 'uel', 'wc', 'wnba', 'f1', 'golf', 'tennis', 'ufc', 'nascar']].sort());
    expect(LG('ncaam')).toMatchObject({ college: true, sport: 'basketball', short: 'NCAAM' });
    expect(LG('nhl')).toMatchObject({ college: false, sport: 'hockey', name: 'NHL' });
  });
  it.each(['nfl', 'nba', 'mlb', 'nhl', 'wnba', 'mls', 'epl', 'laliga', 'bundesliga', 'seriea', 'ligue1', 'ucl', 'nwsl', 'ligamx', 'eredivisie', 'uel', 'efl', 'wc', 'arg', 'por', 'lib', 'ncaaf', 'ncaam', 'ncaaw', 'ncaamh', 'ncaawh', 'ncaaml', 'ncaawl', 'nll'])('%s has a clean team list', (id) => {
    const L = LG(id);
    expect(L.teams.length).toBeGreaterThan(10);
    expect(new Set(L.teams.map((t) => t.id)).size).toBe(L.teams.length);
    for (const t of L.teams) {
      expect(t.name).toBeTruthy();
      expect(t.abbr).toBeTruthy();
      expect(t.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(t.color2).toMatch(/^#[0-9a-f]{6}$/i);
      if (t.logo) expect(HP.safeUrl(t.logo)).toBe(t.logo);
      expect(L.teamById(t.id)).toBe(t);
    }
    expect(L.teamById('__proto__')).toBeUndefined();
  });
  it('knows team names and groups', () => {
    expect(LG('nhl').teamById(29)).toMatchObject({ name: 'Columbus Blue Jackets', short: 'Blue Jackets', group: 'Metropolitan' });
    expect(LG('ncaam').teamById('150')).toMatchObject({ name: 'Duke Blue Devils', short: 'Duke', group: 'Atlantic Coast' });
  });
});

describe('lacrosse', () => {
  const answer = (body) => fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => structuredClone(body) }));
  const ids = ['pll', 'nll', 'ncaaml', 'ncaawl'];

  it.each([['pll', 'pll'], ['nll', 'nll'], ['ncaaml', 'mens-college-lacrosse'], ['ncaawl', 'womens-college-lacrosse']])('%s reads its own ESPN feed, quarter by quarter, with no game page link', async (id, path) => {
    const event = espnEvent(WORLD.nhl.games[0], 'nhl');
    answer({ events: [event] });
    const [g] = await LG(id).scoreboard(new Date(event.date));
    expect(urls()[0]).toContain(`/lacrosse/${path}/scoreboard?dates=`);
    expect(g.link).toBe('');
    expect([0, 3, 4, 5].map((i) => LG(id).periodLabel(i))).toEqual(['1', '4', 'OT', '2OT']);
  });

  it('has the PLL\'s eight clubs in two conferences', () => {
    expect(LG('pll').teams).toHaveLength(8);
    expect(new Set(LG('pll').teams.map((t) => t.group))).toEqual(new Set(['Eastern', 'Western']));
  });

  it.each(ids)('%s offers nothing about single players, and asks ESPN for none of it', async (id) => {
    const L = LG(id);
    expect(L).toMatchObject({ noPlayers: true, sport: 'lacrosse', statGroups: null });
    expect(await L.leaders()).toEqual([]);
    expect(await L.teamStats(L.teams[0].id)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(['ncaaml', 'ncaawl'])('%s has no standings, and asks for none', async (id) => {
    expect(LG(id).noStandings).toBe(true);
    expect(await LG(id).standings()).toEqual({ groups: [], season: 0 });
    expect(fetch).not.toHaveBeenCalled();
    const items = HP.settings.defaultLayout(id).flatMap((s) => s.items.flat());
    expect(items).not.toContain('standings');
    expect(items).not.toContain('leaders');
  });

  it('keeps the standings card on a pro tab, without a leaders one', () => {
    const items = HP.settings.defaultLayout('nll').flatMap((s) => s.items.flat());
    expect(items).toContain('standings');
    expect(items).not.toContain('leaders');
  });

  it('takes its season dates from the days with games', async () => {
    answer({ leagues: [{ season: { displayName: '2026-27' }, calendarType: 'day', calendar: ['2026-11-27T08:00Z', 'junk', '2027-04-25T07:00Z'] }] });
    const s = await LG('nll').season();
    expect(s.label).toBe('2026-27');
    expect(s.phases).toEqual([{ kind: 'regular', start: Date.parse('2026-11-27T08:00Z'), end: Date.parse('2027-04-25T07:00Z') + 86400e3 }]);
  });

  it('gives no season dates for the PLL, or without a list of days', async () => {
    expect(LG('pll').noSeasonDates).toBe(true);
    expect(LG('nll').noSeasonDates).toBe(false);
    answer({ leagues: [{ calendarType: 'day', calendar: ['2026-02-27T08:00Z', '2026-12-13T08:00Z'] }] });
    expect(await LG('pll').season()).toBeNull();
    answer({});
    expect(await LG('ncaaml').season()).toBeNull();
  });

  it('measures a quarter by the league: 12 minutes in the PLL, 15 elsewhere', () => {
    const g = { state: 'in', period: 1, clock: '6:00' };
    expect(HP.gameProgress(g, LG('pll')).segs[0].done).toBe(0.5);
    expect(HP.gameProgress(g, LG('nll')).segs[0].done).toBe(0.6);
    expect(HP.gameProgress({ ...g, period: 5 }, LG('nll')).segs[4].done).toBeNull();
  });
});

describe('college hockey', () => {
  const answer = (body) => fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => structuredClone(body) }));

  it.each([['ncaamh', 'mens'], ['ncaawh', 'womens']])('%s reads its own ESPN feed, with no game page link', async (id, who) => {
    answer({ events: [{ id: '1', date: jan(15).toISOString(), competitions: [{ status: { type: { state: 'post', completed: true } }, competitors: [
      { homeAway: 'home', score: '3', team: { id: '213', abbreviation: 'PSU' } }, { homeAway: 'away', score: '2', team: { id: '349', abbreviation: 'ARMY' } },
    ] }] }] });
    const [game] = await LG(id).scoreboard(jan(15));
    expect(game).toMatchObject({ league: id, link: '' });
    expect(urls()[0]).toContain(`/hockey/${who}-college-hockey/scoreboard?dates=20260115&limit=500`);
    expect(urls()[0]).not.toContain('groups=');
  });

  it('shows overall records and win percentage, the columns ESPN has', async () => {
    const stats = [{ name: 'overall', type: 'total', displayValue: '5-11-1' }, { name: 'winPercent', type: 'winpercent', displayValue: '.313', value: 0.313 }];
    answer({ children: [{ name: 'Atlantic Hockey America', standings: { entries: [{ team: { id: '178', abbreviation: 'A', displayName: 'A' }, stats }] } }] });
    const L = LG('ncaamh');
    expect(L.standingCols.map(([label]) => label)).toEqual(['Overall', 'PCT']);
    expect(L.standingMore).toEqual([]);
    const { groups } = await L.standings();
    expect(groups[0].rows[0].cells).toEqual(['5-11-1', '.324']);
  });

  it('ranks its tables by overall record, a tie counting half, and quotes no place in them', async () => {
    const row = (id, record) => ({ team: { id, abbreviation: id, displayName: id }, stats: [{ name: 'overall', type: 'total', displayValue: record }] });
    answer({ children: [{ name: 'Big Ten', standings: { entries: [row('a', '5-11-1'), row('b', '14-2-2'), row('c', '0-0-0'), row('d', '11-5-0'), row('e', '10-4-2'), row('f', '0-7-0')] } }] });
    const st = await LG('ncaamh').standings();
    expect(st.unplaced).toBe(true);
    expect(st.groups[0].rows.map((r) => r.teamId)).toEqual(['b', 'd', 'e', 'a', 'f', 'c']);
    expect(st.groups[0].rows.at(-1).cells).toEqual(['0-0-0', '-']);
    expect(st.groups[0].rows[0].cells).toEqual(['14-2-2', '.833']);
  });

  it('gives its schools the colors they have in other college sports', () => {
    expect(LG('ncaamh').teamById('103').color).toBe(LG('ncaam').teamById('103').color);
    expect(LG('ncaamh').teamById('103').color).not.toBe('#5b6472');
  });

  it('seeds its tab without a leaders card, and drops saved players of it', () => {
    const items = (tab) => HP.settings.defaultLayout(tab).flatMap((s) => s.items.flat());
    expect(items('ncaawh')).not.toContain('leaders');
    expect(items('nhl')).toContain('leaders');
  });

  it('asks for the season without a division group', async () => {
    answer({});
    await LG('ncaamh').season();
    expect(urls()).toEqual(['https://site.web.api.espn.com/apis/v2/sports/hockey/mens-college-hockey/standings']);
  });

  it('offers nothing about single players, and asks ESPN for none of it', async () => {
    const L = LG('ncaamh');
    expect(L).toMatchObject({ noPlayers: true, college: true, sport: 'hockey', statGroups: null });
    expect(L.statGroupFrom('goalies')).toBe('');
    expect(await L.leaders()).toEqual([]);
    expect(await L.shotLeaders('213')).toEqual([]);
    expect(await L.teamStats('213')).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
    expect(LG('nhl').noPlayers).toBe(false);
  });
});

describe('period labels', () => {
  it.each([
    ['nhl', [0, 2, 3, 4], ['1', '3', 'OT', '2OT']],
    ['nba', [0, 3, 4, 5], ['1', '4', 'OT', '2OT']],
    ['ncaam', [0, 1, 2], ['1', '2', 'OT']],
    ['mlb', [0, 8, 9, 11], ['1', '9', '10', '12']],
    ['mls', [0, 1, 2], ['1', '2', 'ET']],
    ['epl', [0, 1, 2], ['1', '2', 'ET']],
  ])('%s', (id, idx, want) => {
    expect(idx.map((i) => LG(id).periodLabel(i))).toEqual(want);
  });
  it('labels a hockey shootout column SO', () => {
    const g = { status: 'Final/SO', away: { linescores: ['1', '1', '0', '0', '0'] }, home: { linescores: ['0', '1', '1', '0', '1'] } };
    expect(LG('nhl').periodLabel(3, g)).toBe('OT');
    expect(LG('nhl').periodLabel(4, g)).toBe('SO');
  });
  it('labels soccer extra time halves and penalty shootouts', () => {
    const aet = { status: 'AET', away: { linescores: ['0', '0', '0', '1'] }, home: { linescores: ['0', '0', '0', '0'] } };
    expect([0, 1, 2, 3].map((i) => LG('wc').periodLabel(i, aet))).toEqual(['1', '2', 'ET1', 'ET2']);
    const pens = { status: 'FT-Pens', away: { linescores: ['0', '1', '0', '1', '4'] }, home: { linescores: ['0', '0', '0', '1', '5'] } };
    expect([0, 1, 2, 3, 4].map((i) => LG('ligamx').periodLabel(i, pens))).toEqual(['1', '2', 'ET1', 'ET2', 'PEN']);
  });
});

describe('scoreboard', () => {
  it('normalizes ESPN events into games', async () => {
    const games = await LG('nhl').scoreboard(jan(15));
    const live = games.find((g) => g.id === '9005');
    expect(live).toMatchObject({
      league: 'nhl', state: 'in', status: '08:12 - 2nd', period: 2, clock: '08:12',
      home: { id: '29', abbr: 'CBJ', name: 'Columbus Blue Jackets', short: 'Blue Jackets', score: 2, record: '24-15-5', rank: null, linescores: ['1', '1'] },
      away: { id: '16', abbr: 'PIT', score: 1 },
      venue: 'Blue Jackets Arena, Testville',
      broadcasts: ['ESPN+'],
      link: 'https://www.espn.com/nhl/game/_/gameId/9005',
    });
    expect(live.home.leaders[0]).toEqual({ label: 'PTS', value: '2', name: 'CBJ Leader' });
  });
  it('reads channels in the shape team schedules use', async () => {
    fetch.mockImplementation(async () => {
      const event = espnEvent(WORLD.nhl.games.find((g) => g.id === '9007'), 'nhl');
      event.competitions[0].broadcasts = [{ media: { shortName: 'ESPN+' } }, { media: { shortName: 'MSG' } }, {}];
      return { ok: true, status: 200, json: async () => ({ events: [event] }) };
    });
    expect((await LG('nhl').teamSchedule('6'))[0].broadcasts).toEqual(['ESPN+', 'MSG']);
  });
  it('links to the highlight clip only on finished games, and only to espn.com video', async () => {
    const games = await LG('nhl').scoreboard(jan(15));
    expect(games.find((g) => g.id === '9004').highlight).toBe('https://www.espn.com/video/clip/_/id/9004/game-highlights');
    expect(games.find((g) => g.id === '9005').highlight).toBe('');
    expect(games.find((g) => g.id === '9007').highlight).toBe('');
  });
  it('sorts live, then upcoming, then finished, then postponed', async () => {
    const games = await LG('nhl').scoreboard(jan(15));
    expect(games.map((g) => [g.id, g.state])).toEqual([['9005', 'in'], ['9007', 'pre'], ['9004', 'post'], ['9006', 'postponed']]);
  });
  it('keeps pre-game details: probable starters and odds', async () => {
    const g = (await LG('nhl').scoreboard(jan(15))).find((x) => x.id === '9007');
    expect(g.home.score).toBeNull();
    expect(g.home.goalie).toEqual({ label: 'Starter', name: 'EDM Goalie', stat: '' });
    expect(g.odds).toEqual({ details: 'EDM -150', overUnder: 6.5 });
  });
  it('reads college rankings and asks for Division I games', async () => {
    const games = await LG('ncaam').scoreboard(jan(15));
    const duke = games.find((g) => g.id === '9201');
    expect(duke.home).toMatchObject({ abbr: 'DUKE', rank: 3, linescores: ['40', '38'] });
    expect(duke.away.rank).toBe(12);
    expect(games.find((g) => g.id === '9203').home.rank).toBeNull(); // 99 = unranked
    expect(urls().find((u) => u.includes('mens-college-basketball/scoreboard'))).toContain('groups=50');
    expect(duke.link).toBe('https://www.espn.com/mens-college-basketball/game/_/gameId/9201');
  });
  it('in US Eastern time, reads just the one ESPN day', async () => {
    await LG('nhl').scoreboard(jan(16));
    expect(urls().filter((u) => u.includes('/scoreboard'))).toEqual([
      'https://site.web.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=20260116&limit=500',
    ]);
  });
  it('east of Eastern time, also reads the previous ESPN day', async () => {
    vi.spyOn(HP, 'easternOffsetDiffHours').mockReturnValue(5);
    await LG('nhl').scoreboard(jan(16));
    expect(urls().filter((u) => u.includes('/scoreboard')).map((u) => new URL(u).searchParams.get('dates'))).toEqual(['20260115', '20260116']);
  });
  it('west of Eastern time (including Central and Mountain), also reads the next ESPN day', async () => {
    for (const diff of [-1, -2, -5]) {
      HP.cache.clear();
      fetch.mockClear();
      vi.spyOn(HP, 'easternOffsetDiffHours').mockReturnValue(diff);
      await LG('nhl').scoreboard(jan(16));
      expect(urls().filter((u) => u.includes('/scoreboard')).map((u) => new URL(u).searchParams.get('dates'))).toEqual(['20260116', '20260117']);
    }
  });
  it('fails if the requested day fails, but tolerates neighbor-day failures', async () => {
    vi.spyOn(HP, 'easternOffsetDiffHours').mockReturnValue(5);
    fetch.mockImplementation(async (url) => {
      if (String(url).includes('dates=20260116')) return { ok: false, status: 500, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ events: [] }) };
    });
    await expect(LG('nhl').scoreboard(jan(16))).rejects.toThrow('HTTP 500');
    await expect(LG('nhl').scoreboard(jan(17))).resolves.toEqual([]);
  });
  it('returns an empty list for a day with no games, and for leagues without data', async () => {
    expect(await LG('nhl').scoreboard(jan(25))).toEqual([]);
    expect(await LG('nfl').scoreboard(jan(15))).toEqual([]);
  });
  it('skips malformed events', async () => {
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ events: [{ id: 'x', competitions: [{ competitors: [] }] }] }) }));
    expect(await LG('nhl').scoreboard(jan(20))).toEqual([]);
  });
  it('caches a day in memory only (college slates are huge)', async () => {
    await LG('nhl').scoreboard(jan(19));
    const n = fetch.mock.calls.length;
    await LG('nhl').scoreboard(jan(19));
    expect(fetch.mock.calls.length).toBe(n);
    expect(Object.keys(localStorage).some((k) => k.includes(':sb:'))).toBe(false);
  });
  it('marks postponed and canceled games', async () => {
    const g = (await LG('nhl').scoreboard(jan(15))).find((x) => x.id === '9006');
    expect(g.state).toBe('postponed');
  });
});

describe('team schedule', () => {
  it('returns every game for the team in date order', async () => {
    const s = await LG('nhl').teamSchedule('29');
    expect(s.map((g) => g.id)).toEqual(['9001', '9002', '9003', '9005', '9008', '9009']);
    expect(urls()).toEqual([
      'https://site.web.api.espn.com/apis/site/v2/sports/hockey/nhl/teams/29/schedule',
      'https://site.web.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=20260115&limit=500', // 9005 has started
    ]);
  });
  it('takes the result from the scoreboard when the schedule still says a past game has not started', async () => {
    const real = globalThis.fetch;
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      const res = await real(url);
      if (!String(url).includes('/schedule')) return res;
      const body = await res.json();
      const comp = body.events.find((e) => e.id === '9003').competitions[0];
      comp.status = { type: { state: 'pre', shortDetail: 'Scheduled' } };
      return { ok: true, status: 200, json: async () => body };
    }));
    const g = (await LG('nhl').teamSchedule('29')).find((x) => x.id === '9003');
    expect(g.state).toBe('post');
  });
  it('adds the postseason once the regular season is over', async () => {
    const s = await LG('nba').teamSchedule('13'); // Lakers: only a finished game
    expect(s.map((g) => g.id)).toEqual(['9102']);
    expect(urls()).toContain('https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/teams/13/schedule?seasontype=3');
  });
});

describe('standings', () => {
  it('returns one group per division with its conference', async () => {
    const st = await LG('nhl').standings();
    expect(st.groups.map((g) => [g.name, g.parent])).toEqual([
      ['Metropolitan', 'Eastern Conference'], ['Atlantic', 'Eastern Conference'], ['Pacific', 'Western Conference'],
    ]);
    const cbj = st.groups[0].rows.find((r) => r.abbr === 'CBJ');
    expect(LG('nhl').standingCols.map(([l]) => l)).toEqual(['GP', 'W', 'L', 'OTL', 'PTS', 'P%', 'DIFF']);
    expect(cbj).toMatchObject({ teamId: '29', name: 'Columbus Blue Jackets', cells: ['44', '24', '15', '5', '53', '.602', '+11'] }); // 53 of 88 points
    expect(cbj.vals[5]).toBeCloseTo(53 / 88);
    expect(cbj.sort).toEqual([53, expect.closeTo(53 / 88), 22]);
  });
  it('sorts pro division rows by ESPN playoff seed even when ESPN sends them out of order', async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ children: [{ name: 'Atlantic Division', standings: { entries: [
      { team: { id: '2', abbreviation: 'BOS', displayName: 'Boston Celtics' }, stats: [{ name: 'playoffSeed', value: 1 }, { name: 'wins', value: 21, displayValue: '21' }, { name: 'losses', value: 8, displayValue: '8' }] },
      { team: { id: '20', abbreviation: 'PHI', displayName: 'Philadelphia 76ers' }, stats: [{ name: 'playoffSeed', value: 2 }, { name: 'wins', value: 19, displayValue: '19' }, { name: 'losses', value: 10, displayValue: '10' }] },
    ].reverse() } }] }) });
    const st = await LG('nba').standings();
    expect(st.groups[0].rows.map((r) => r.abbr)).toEqual(['BOS', 'PHI']);
  });
  it('reads NCAAF Home and Away standings splits from homerecord and awayrecord', async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ children: [{ name: 'SEC', standings: { entries: [
      { team: { id: '333', abbreviation: 'ALA', displayName: 'Alabama' }, stats: [{ name: 'Home', type: 'homerecord', displayValue: '7-0' }, { name: 'Away', type: 'awayrecord', displayValue: '4-2' }, { name: 'overall', type: 'total', displayValue: '11-2' }] },
    ] } }] }) });
    const st = await LG('ncaaf').standings();
    expect(st.groups[0].rows[0].more).toEqual(['7-0', '4-2']);
  });
  it('shows points percentage for hockey only', async () => {
    expect(LG('nba').standingCols.map(([l]) => l)).not.toContain('P%');
    expect(LG('nhl').standingCols.map(([l]) => l)).toContain('P%');
  });
  it('keeps ESPN\'s playoff note on the teams that have one', async () => {
    const st = await LG('nhl').standings();
    const rows = st.groups[0].rows;
    expect(rows[0].note).toEqual({ text: 'Clinched Playoff Berth', color: '#81d6ac' });
    expect(rows[2].note).not.toBeNull();
    expect(rows[3].note).toBeNull();
    expect((await LG('ncaam').standings()).groups[0].rows.every((r) => r.note === null)).toBe(true);
  });
  it('keeps ESPN\'s playoff seed, which already applies the tiebreakers, and the spots per conference', async () => {
    const st = await LG('nhl').standings();
    expect(st.groups[0].rows.map((r) => r.seed)).toEqual([3, 4, 5, 6, 7, 8, 9, 10]); // Metropolitan: seeds run across the conference
    expect(st.groups[1].rows.map((r) => r.seed)).toEqual([1, 2]);
    expect([LG('nhl'), LG('nba'), LG('nfl'), LG('mlb')].map((l) => l.playoffSpots)).toEqual([8, 6, 7, 6]);
    expect(LG('epl').playoffSpots).toBe(0);
  });
  it('uses win percentage for basketball', async () => {
    const st = await LG('nba').standings();
    expect(LG('nba').standingCols.map(([l]) => l)).toEqual(['W', 'L', 'PCT', 'GB', 'STRK']);
    expect(st.groups[0].rows[0].cells).toEqual(['28', '12', '.700', '-', 'W2']);
  });
  it('shows overall and conference records for college', async () => {
    const st = await LG('ncaam').standings();
    expect(st.groups.map((g) => g.name)).toEqual(['Atlantic Coast Conference', 'Big 12 Conference', 'Patriot League']);
    expect(st.groups[0].parent).toBe('');
    expect(st.groups[0].rows[0].cells).toEqual(['15-2', '5-1', 'W2']);
  });
});

describe('roster and players', () => {
  it('reads a roster grouped by position', async () => {
    const r = await LG('nhl').roster('29');
    expect(r.map((p) => p.name)).toEqual(['Sam Skater', 'Wes Winger', 'Dee Fender', 'Gil Keeper']);
    expect(r[0]).toMatchObject({ id: '5001', pos: 'C', jersey: '11', teamId: '29', group: 'Centers' });
    expect(r[0].headshot).toMatch(/^https:\/\/a\.espncdn\.com\//);
  });
  it('leaves a player whose contract ran out off a hockey roster, and nobody else', async () => {
    const man = (id, name, age, more = {}) => ({ id, displayName: name, age, position: { abbreviation: 'D' }, injuries: [], ...more });
    const charted = Array.from({ length: 12 }, (_, i) => man(`${10 + i}`, `Reg Ular${i}`, 28));
    const others = [man('1', 'Brendan Smith', 37), man('2', 'Hurt Vet', 35, { injuries: [{ status: 'Injured Reserve' }] }), man('3', 'Re Sígned', 30),
      man('4', 'Just Playing', 31), man('5', 'Young Prospect', 21), man('6', 'New Signing', 27), man('7', 'Long Gone', 33), man('8', 'Ann Lee', 30), man('9', 'Ex Tended', 31), man('20', 'June Deal', 31)];
    const played = { 1: '2025-12-30T00:30Z', 2: '2025-12-30T00:30Z', 3: '2025-12-30T00:30Z', 4: '2026-12-20T00:30Z', 5: '2025-12-30T00:30Z', 7: '2022-04-25T00:30Z', 8: '2026-04-10T00:30Z', 9: '2026-04-10T00:30Z', 20: '2026-04-10T00:30Z' }; // 6 has no log: 404
    const feed = ({ type = 2, chart = charted, moves, now = '2026-12-24T12:00:00Z', logs = 404 } = {}) => {
      HP = loadHP();
      vi.setSystemTime(new Date(now));
      const asked = [];
      vi.stubGlobal('fetch', async (u) => {
        asked.push(String(u));
        const url = new URL(u); let b;
        if (/\/roster$/.test(url.pathname)) b = { season: { year: 2027 }, athletes: [{ position: 'Defense', items: [...charted, ...others] }] };
        else if (/\/depthcharts$/.test(url.pathname)) b = chart && { season: { year: 2027, type }, depthchart: [{ positions: { d: { athletes: chart.map((a) => ({ id: a.id })) } } }] };
        else if (/\/transactions$/.test(url.pathname)) b = { transactions: moves || [{ date: '2026-11-03T08:00Z', description: 'Recalled D Re Signed from Cleveland (AHL). Signed G Ann Sleeman.' }, { date: '2026-01-02T08:00Z', description: 'Placed D Brendan Smith on injured reserve.' }, { date: '2026-03-02T08:00Z', description: 'Signed D Ex Tended to a two-year contract extension.' }, { date: '2026-06-15T08:00Z', description: 'Signed D June Deal to a one-year contract.' }] };
        else { const d = logs === 404 && played[url.pathname.split('/').at(-2)]; b = d && { events: { a: { gameDate: d } } }; }
        return { ok: !!b, status: b ? 200 : logs, json: async () => b };
      });
      return asked;
    };
    const missing = async () => { const [all, now] = [await LG('nhl').roster('29'), await LG('nhl').squad('29')]; return all.filter((p) => !now.includes(p)).map((p) => p.name); };
    feed(); expect(await missing()).toEqual(['Brendan Smith', 'Ann Lee']); // Lee is not Sleeman
    feed({ type: 1 }); expect(await missing()).toEqual([]); // preseason
    feed({ now: '2026-10-20T12:00:00Z' }); expect(await missing()).toEqual([]); // too early to tell
    const failed = feed({ logs: 503 }); expect(await missing()).toEqual([]); // a failed log proves nothing, and is not asked again at once
    const n = failed.length; expect(await missing()).toEqual([]); expect(failed).toHaveLength(n);
    feed({ chart: null }); expect(await missing()).toEqual([]); // no depth chart
    feed({ chart: charted.slice(0, 2) }); expect(await missing()).toEqual([]); // an unfinished one
    feed({ moves: [] }); expect(await missing()).toEqual([]); // no transactions
    feed(); // the extra feeds are slow: the roster comes first, and word when someone has left
    const quick = globalThis.fetch; vi.stubGlobal('fetch', async (u) => { if (/depthcharts/.test(u)) await new Promise((r) => { setTimeout(r, 400); }); return quick(u); });
    const first = await new Promise((res) => { let l; const p = LG('nhl').squad('29', null, () => res(p.then(() => l))); p.then((x) => { l = x; }); });
    expect(first.map((p) => p.name)).toContain('Brendan Smith');
    expect((await LG('nhl').squad('29')).map((p) => p.name)).not.toContain('Brendan Smith');
    vi.setSystemTime(new Date('2026-12-24T18:00:00Z')); // the saved answer is old and the new one slow: no coming back in between
    expect((await LG('nhl').squad('29')).map((p) => p.name)).not.toContain('Brendan Smith');
    const asked = feed(); await LG('nba').squad('2'); // other leagues ask for nothing more
    expect(asked).toHaveLength(1);
  });
  it('reads a flat roster', async () => {
    const r = await LG('nba').roster('2');
    expect(r.map((p) => [p.name, p.pos, p.group])).toEqual([['Bo Baller', 'G', ''], ['Fay Forward', 'F', '']]);
  });
  it('reads a current injury, and a contract only where ESPN keeps them up to date', async () => {
    const nba = await LG('nba').roster('2');
    expect(nba[0].contract).toEqual({ season: 2026, salary: 12428571, signedThrough: 0, yearsLeft: 2 });
    expect(nba[0].injury).toBeNull();
    expect(nba[1].injury).toMatchObject({ status: 'Day-To-Day', date: '2026-01-14T18:00Z', type: '' }); // a roster says no more than this
    const nhl = await LG('nhl').roster('29');
    expect(nhl.map((p) => p.contract)).toEqual([null, null, null, null]);
    expect((await LG('nhl').playerFull('5002')).bio.injury).toMatchObject({ status: 'Injured Reserve', type: 'Knee', detail: 'Sprain', side: 'Left', returns: '2026-02-01' });
    expect((await LG('nhl').playerFull('5001')).bio.injury).toBeNull();
  });
  it('adds the games to come to a soccer schedule, which holds results only', async () => {
    await LG('epl').teamSchedule('359');
    expect(urls()).toContain('https://site.web.api.espn.com/apis/site/v2/sports/soccer/eng.1/teams/359/schedule?fixture=true');
  });
  it('fails a soccer schedule when the games to come cannot be read, rather than listing results alone', async () => {
    fetch.mockImplementation(async (url) => (String(url).includes('fixture=true') ? { ok: false, status: 500, json: async () => ({}) } : { ok: true, status: 200, json: async () => ({ events: [] }) }));
    await expect(LG('epl').teamSchedule('360')).rejects.toThrow();
  });
  it('ranks team stats itself, fewest first for what an opponent did, and reads college passing yards', async () => {
    const team = (id, yards, allowed) => ({ team: { id }, categories: [{ name: 'passing', displayName: 'Own Passing', values: [yards], ranks: ['-'] }, { name: 'passing', displayName: 'Opponent Passing', values: [allowed], ranks: ['-'] }] });
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ requestedSeason: { year: 2026 }, categories: [{ name: 'passing', names: ['passingYardsPerGame'] }], teams: [team('194', 250, 150), team('130', 300, 200)] }) }));
    const s = await LG('ncaaf').teamStats('194');
    expect(s.rows).toEqual([{ label: 'Pass yards per game', value: '250', rank: 2 }, { label: 'Pass yards allowed', value: '150', rank: 1 }]);
  });
  it('has no team stats for college basketball, whose list is cut off', async () => {
    expect(await LG('ncaam').teamStats('150')).toBeNull();
  });
  it('brings in the season just played once ESPN has moved on to the postseason or offseason', async () => {
    const base = 'https://site.web.api.espn.com/apis/site/v2/sports/football/college-football/teams/194/schedule';
    const event = (id, date) => ({ id, date, competitions: [{ status: { type: { state: 'post', completed: true } }, competitors: [{ homeAway: 'home', score: '7', team: { id: '194', abbreviation: 'OSU' } }, { homeAway: 'away', score: '3', team: { id: '130', abbreviation: 'MICH' } }] }] });
    fetch.mockImplementation(async (url) => ({ ok: true, status: 200, json: async () => (String(url).includes('seasontype=2') ? { events: [event('1', '2025-11-29T17:00Z')] } : { season: { year: 2025, type: 3 }, events: [] }) }));
    const games = await LG('ncaaf').teamSchedule('194');
    expect(games.map((g) => g.id)).toEqual(['1']);
    expect(urls()).toContain(`${base}?season=2025&seasontype=2`);
    expect(urls()).toContain(`${base}?season=2025&seasontype=3`);
  });
  it('says which team a followed player is on now, and only when ESPN is sure', async () => {
    const asks = async (lg, id, athlete, league) => {
      fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ athlete, league }) });
      return LG(lg).playerTeam(id);
    };
    expect(await asks('nhl', '1', { team: { id: '6' }, jersey: '12' })).toEqual({ teamId: '6', jersey: '12' });
    expect(urls()).toContain('https://site.web.api.espn.com/apis/common/v3/sports/hockey/nhl/athletes/1');
    expect(await asks('nhl', '2', {})).toEqual({}); // no team listed
    expect(await asks('nhl', '3', { team: { id: '99999' } })).toEqual({}); // not a team in this league
    // Soccer: a domestic league knows its player has gone to another country's; a cup or the World Cup can't tell.
    const miami = { team: { id: '20232' }, jersey: '10' };
    expect(await asks('laliga', '4', miami, { slug: 'usa.1' })).toEqual({ teamId: '', jersey: '' });
    expect(await asks('laliga', '5', miami, { slug: 'esp.copa_del_rey' })).toEqual({});
    expect(await asks('ucl', '6', miami, { slug: 'usa.1' })).toEqual({});
    expect(await asks('wc', '7', miami, { slug: 'usa.1' })).toEqual({});
  });
  it('reads a player overview with stats and the last game', async () => {
    const p = await LG('nhl').player('5001');
    expect(p.stats.find((s) => s.label === 'PTS').value).toBe('40');
    expect(p.games).toHaveLength(1);
    expect(p.games[0]).toMatchObject({ opp: 'NYR', atVs: '@', result: 'W', score: '4-1' });
    expect(p.games[0].stats.find((s) => s.label === 'TOI/G').value).toBe('18:30');
    expect(urls()).toContain('https://site.web.api.espn.com/apis/common/v3/sports/hockey/nhl/athletes/5001/overview');
  });
  it('picks the league season split over cup competitions for soccer players', async () => {
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ statistics: { labels: ['G'], splits: [
      { displayName: '2026-27 Spanish Copa del Rey', stats: ['1'] },
      { displayName: '2026-27 LALIGA', stats: ['14'] },
    ] } }) });
    const p = await LG('laliga').player('123');
    expect(p.stats[0].value).toBe('14');
  });
  it('picks the right stats for each position', () => {
    expect(LG('nhl').statPrefs('G')).toEqual(['GP', 'WINS', 'L', 'GAA', 'SV%']);
    expect(LG('nhl').statPrefs('C')).toEqual(['GP', 'G', 'A', 'PTS', '+/-']);
    expect(LG('mlb').statPrefs('SP')).toContain('ERA');
    expect(LG('nba').lastGamePrefs('G')).toEqual([]);
  });
});

describe('news', () => {
  it('drops articles without a safe link and tags the league', async () => {
    const n = await LG('nhl').news('29');
    expect(n.map((a) => a.headline)).toEqual(['Top story (nhl team 29)', 'Second story (nhl team 29)', 'Video clip (nhl team 29)']);
    expect(n[0].league).toBe('nhl');
    expect(n.map((a) => a.kind)).toEqual(['story', 'story', 'video']);
    expect(n[2].teamId).toBe('29'); // a team's own feed tags stories with that team
    expect(n[0].teamId).toBe('29');
    expect(n[1].image).toBe('https://espnmedia-cdn.akamaized.net/espn/media/7292.jpg');
  });
  it('upgrades http espn.com story links to https and still drops other insecure links', async () => {
    const article = (id, href) => ({ id, headline: `Story ${id}`, links: { web: { href } } });
    fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ articles: [
      article(1, 'http://www.espn.com/ncb/preview?gameId=1'),
      article(2, 'http://espn.com/story/_/id/2'),
      article(3, 'http://evil.example/espn.com/3'),
    ] }) });
    const n = await LG('ncaam').news();
    expect(n.map((a) => a.url)).toEqual(['https://www.espn.com/ncb/preview?gameId=1', 'https://espn.com/story/_/id/2']);
  });
  it('asks for league news when no team is given', async () => {
    await LG('nba').news();
    expect(urls()).toContain('https://site.web.api.espn.com/apis/site/v2/sports/basketball/nba/news?limit=20');
  });
});

describe('game detail', () => {
  it('reads hockey goals, stars and the season series', async () => {
    const d = await LG('nhl').gameDetail('9003', false);
    expect(d.goals).toHaveLength(5);
    expect(d.goals[0]).toMatchObject({ period: '1st Period', teamId: '29', away: 1, home: 0, text: 'Goal 1 by CBJ' });
    expect(d.stars).toEqual([{ label: 'First Star', name: 'Star Player', teamId: '13' }]);
    expect(d.seriesSummary).toBe('Series tied 1-1');
  });
  const feed = (sport, extra) => {
    const real = fetch.getMockImplementation();
    fetch.mockImplementation(async (url) => {
      if (!String(url).includes('/summary?')) return real(url);
      return { ok: true, status: 200, json: async () => ({ header: { competitions: [{ competitors: [{ homeAway: 'home', id: '29' }, { homeAway: 'away', id: '16' }] }] }, ...extra }) };
    });
    return LG(sport).gameDetail('9005', true);
  };
  const clip = (headline, at, id) => ({ headline, originalPublishDate: at, links: { web: { href: `https://www.espn.com/video/clip/_/id/${id}/x` } } });

  it("names each hockey goal's scorer, counts their goals in this game and matches ESPN's clips", async () => {
    const goal = (name, at, extra = {}) => ({ scoringPlay: true, wallclock: at, team: { id: '29' }, period: { number: 1, displayValue: '1st' }, participants: [{ type: 'scorer', ytdGoals: 9, athlete: { id: name, displayName: name } }, { type: 'assister', athlete: { displayName: 'Helper' } }], ...extra });
    const d = await feed('nhl', {
      plays: [goal('Zoë Scorer', '2026-01-16T00:10:00Z'), goal('Other Guy', '2026-01-16T00:20:00Z', { strength: { abbreviation: 'power-play' } }), goal('Zoë Scorer', '2026-01-16T00:30:00Z'),
        goal('Zoë Scorer', '2026-01-16T02:00:00Z', { period: { number: 5, displayValue: 'SO' } })],
      videos: [clip('Other Guy drops the gloves', '2026-01-16T00:21:00Z', 1), clip('Goalie makes a save on Other Guy shot on goal', '2026-01-16T00:22:00Z', 2),
        clip('Zoe Scorer lights the lamp', '2026-01-16T00:36:00Z', 3), { headline: 'Other Guy goal', originalPublishDate: '2026-01-16T00:25:00Z', links: { web: { href: 'https://evil.example/video/clip/1' } } }],
    });
    expect(d.goals.map((g) => [g.scorer, g.tally, g.kind, g.season])).toEqual([['Zoë Scorer', 1, '', 9], ['Other Guy', 1, 'Power play', 9], ['Zoë Scorer', 2, '', 9]]);
    expect(d.goals[0].assists).toEqual(['Helper']);
    // the clip published after the second goal belongs to it, not to the first; save and fight clips and other sites are never used
    expect(d.goals.map((g) => g.clip)).toEqual(['', '', 'https://www.espn.com/video/clip/_/id/3/x']);
  });

  it('never gives one quick goal the clip of another, and ignores clips that are not the goal', async () => {
    const goal = (at) => ({ scoringPlay: true, wallclock: at, team: { id: '29' }, participants: [{ type: 'scorer', athlete: { id: '1', displayName: 'Sam Skater' } }] });
    const plays = [goal('2026-01-16T00:23:00Z'), goal('2026-01-16T00:31:00Z')];
    const first = clip('Sam Skater scores goal', '2026-01-16T00:32:00Z', 1), second = clip('Sam Skater nets another goal', '2026-01-16T00:38:00Z', 2);
    const links = async (videos) => (await feed('nhl', { plays, videos })).goals.map((g) => g.clip.split('/')[7] || '');
    expect(await links([first])).toEqual(['', '']); // it could be either goal
    HP.cache.clear();
    expect(await links([second, first])).toEqual(['1', '2']);
    HP.cache.clear();
    expect(await links([clip('Sam Skater gets a 2-minute penalty', '2026-01-16T00:24:00Z', 3), clip('Sam Skater collides with the goalie', '2026-01-16T00:25:00Z', 4),
      clip('Sam Skater assists on Wes Winger goal', '2026-01-16T00:26:00Z', 5), clip("Sam Skater sets up Wes Winger's goal", '2026-01-16T00:27:00Z', 6),
      clip("Sam Skater's penalty saved", '2026-01-16T00:28:00Z', 7), clip('Sam Skater wins a penalty', '2026-01-16T00:29:00Z', 8),
      clip('Sam Skater with a shot on goal', '2026-01-16T00:30:00Z', 9), clip('Sam Skater scores in the shootout', '2026-01-16T00:30:30Z', 11)])).toEqual(['', '']);
    HP.cache.clear();
    plays.push(goal('2026-01-16T01:10:00Z')); // a later goal with no clip yet leaves the earlier pair linked
    expect(await links([first, second])).toEqual(['1', '2', '']);
    HP.cache.clear();
    plays[2] = goal('2026-01-16T00:45:00Z'); // the same, when the later goal follows closely
    expect(await links([first, second])).toEqual(['1', '2', '']);
    HP.cache.clear();
    const wes = { ...goal('2026-01-16T00:25:00Z'), participants: [{ type: 'scorer', athlete: { id: '2', displayName: 'Wes Winger' } }] };
    plays.length = 1; plays.push(wes);
    expect(await links([clip("Wes Winger scores off Sam Skater's rebound", '2026-01-16T00:30:00Z', 10)])).toEqual(['', '']);
  });

  it('reads soccer goals from the key events, with a running score and own goals left out of the count', async () => {
    const ev = (name, teamId, type, at) => ({ scoringPlay: true, wallclock: at, type: { text: type }, clock: { displayValue: "9'" }, team: { id: teamId }, participants: [{ athlete: { id: name, displayName: name } }, ...(type === 'Goal - Header' ? [{ athlete: { displayName: 'Helper' } }] : [])] });
    const d = await feed('epl', {
      keyEvents: [ev('Ann', '29', 'Goal - Header', '2026-01-16T00:10:00Z'), { type: { text: 'Yellow Card' } }, ev('Keeper', '16', 'Own Goal', '2026-01-16T00:20:00Z'), ev('Ann', '29', 'Penalty - Scored', '2026-01-16T00:30:00Z')],
      videos: [clip('Keeper scores own goal', '2026-01-16T00:25:00Z', 7)],
    });
    expect(d.goals.map((g) => [g.scorer, g.tally, g.kind, g.away, g.home])).toEqual([['Ann', 1, 'Header', 0, 1], ['Keeper', 0, 'Own goal', 1, 1], ['Ann', 2, 'Penalty', 1, 2]]);
    expect(d.goals[0].assists).toEqual(['Helper']);
    expect(d.goals[1].clip).toBe('https://www.espn.com/video/clip/_/id/7/x');
  });

  it('skips the scoring list for basketball', async () => {
    const d = await LG('nba').gameDetail('9101', true);
    expect(d.goals).toEqual([]);
    expect(d.seriesSummary).toBe('Series tied 1-1');
  });
  it('rejects when ESPN has no summary', async () => {
    await expect(LG('nhl').gameDetail('0000', false)).rejects.toThrow('HTTP 404');
  });
});

describe('rankings and leaders', () => {
  it('reads college polls with movement since last week', async () => {
    const polls = await LG('ncaam').rankings();
    expect(polls.map((p) => p.name)).toEqual(['AP Top 25', 'Coaches Poll']);
    expect(polls[0].short).toBe('AP');
    expect(polls[0].rows[0]).toMatchObject({ rank: 1, prev: 2, teamId: '150', name: 'Duke', record: '15-2' });
    expect(polls[0].rows).toHaveLength(4);
  });
  it('has no polls for pro leagues and does not ask ESPN', async () => {
    expect(await LG('nhl').rankings()).toEqual([]);
    expect(urls().some((u) => u.includes('rankings'))).toBe(false);
  });
  it('reads stat leaders by category', async () => {
    const cats = await LG('nhl').leaders();
    expect(cats.map((c) => c.name)).toEqual(['Goals', 'Assists']);
    expect(cats[0].rows[0]).toMatchObject({ id: '5001', name: 'Sam Skater', teamId: '29', value: '31' });
    expect(urls()[0]).toContain('/apis/site/v3/sports/hockey/nhl/leaders');
  });
});

describe('team leaders in soccer', () => {
  it('takes league scorers from the statistics feed where the leaders feed has none', async () => {
    const stats = { stats: [{ name: 'goalsLeaders', displayName: 'Goals', abbreviation: 'G', leaders: [{ value: 15, athlete: { id: '9', displayName: 'Erling Haaland', team: { id: '382' } } }] }] };
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: async () => stats }));
    const cats = await LG('epl').leaders();
    expect(cats[0]).toMatchObject({ name: 'Goals', key: 'goalsLeaders', rows: [{ id: '9', name: 'Erling Haaland', teamId: '382', value: '15' }] });
    expect(urls()).toEqual(['https://site.web.api.espn.com/apis/site/v2/sports/soccer/eng.1/statistics']);
  });
  it('keeps up to 50 scorers for the widget', async () => {
    const stats = { stats: [{ name: 'goalsLeaders', displayName: 'Goals', leaders: Array.from({ length: 60 }, (_, i) => ({ value: 60 - i, athlete: { id: String(i + 1), displayName: `Player ${i + 1}` } })) }] };
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: async () => stats }));
    expect((await LG('lib').leaders('', undefined, true))[0].rows).toHaveLength(50);
  });
  it('works out a club’s leaders from its roster where there is no leaders feed', async () => {
    const athlete = (id, name, goals, assists) => ({ id, displayName: name, statistics: { splits: { categories: [{ name: 'offensive', stats: [{ name: 'totalGoals', value: goals }, { name: 'goalAssists', value: assists }] }] } } });
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: async () => ({ athletes: [athlete('1', 'Kai Scorer', 2, 0), athlete('2', 'Bo Provider', 6, 4)] }) }));
    const cats = await LG('epl').leaders('359', undefined, true);
    expect(cats.map((c) => c.name)).toEqual(['Goals', 'Assists']); // a stat nobody has is left out
    expect(cats[0].rows.map((r) => [r.name, r.value])).toEqual([['Bo Provider', '6'], ['Kai Scorer', '2']]);
    expect(cats[0].complete).toBe(true); // the whole squad was read, so nothing is cut off
    expect(urls()).toEqual(['https://site.web.api.espn.com/apis/site/v2/sports/soccer/eng.1/teams/359/roster']);
  });
  it('heads a soccer roster by position', async () => {
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: async () => ({ athletes: [{ id: '1', displayName: 'A Keeper', position: { abbreviation: 'G' } }, { id: '2', displayName: 'A Forward', position: { abbreviation: 'F' } }] }) }));
    expect((await LG('epl').roster('359')).map((p) => p.group)).toEqual(['Goalkeepers', 'Forwards']);
  });
  it('writes a baseball leader’s number where ESPN sends a whole stat line', async () => {
    const row = (value, displayValue) => ({ value, displayValue, athlete: { id: '1', displayName: 'A Batter' } });
    const categories = [{ name: 'avg', displayName: 'AVG', leaders: [row(0.31569, '179-567, 42 HR')] }, { name: 'ERA', displayName: 'ERA', leaders: [row(1.8034, '174.2 IP, 35 ER')] }, { name: 'homeRuns', displayName: 'HR', leaders: [row(45, '135-581, 45 HR')] }];
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: async () => ({ leaders: { categories } }) }));
    expect((await LG('mlb').leaders()).map((c) => c.rows[0].value)).toEqual(['.316', '1.80', '45']);
  });
  it('reads a career with seasons newest first, past teams and awards, and takes either half alone', async () => {
    const stats = { categories: [{ name: 'averages', displayName: 'Averages', labels: ['PTS'], statistics: [{ season: { displayName: '2003-04' }, teamId: '5', stats: ['20.9'] }, { season: { displayName: '2004-05' }, teamId: '5', stats: ['27.2'] }], totals: ['26.7'] }], teams: { cle: { id: '5', abbreviation: 'CLE' } } };
    const bio = { teamHistory: [{ id: '5', displayName: 'Cleveland Cavaliers', seasons: '2003-2010' }], awards: [{ name: 'MVP', displayCount: '4x', seasons: ['2013'] }] };
    fetch.mockImplementation(async (url) => ({ ok: true, status: 200, json: async () => (String(url).endsWith('/bio') ? bio : stats) }));
    const c = await LG('nba').playerCareer('1966');
    expect(c.tables[0].rows.map((r) => [r.season, r.team, r.stats[0]])).toEqual([['2004-05', 'CLE', '27.2'], ['2003-04', 'CLE', '20.9']]);
    expect(c.tables[0].totals).toEqual(['26.7']);
    expect(c.history[0].name).toBe('Cleveland Cavaliers');
    expect(c.awards[0]).toMatchObject({ name: 'MVP', count: '4x' });
    fetch.mockImplementation(async (url) => (String(url).endsWith('/bio') ? { ok: true, status: 200, json: async () => bio } : { ok: false, status: 404, json: async () => ({}) }));
    expect((await LG('epl').playerCareer('253989')).tables).toEqual([]);
  });
  it('asks ESPN to sort a full stat table, and ranks counting stats among everyone', async () => {
    const t = await LG('nhl').statTable('offensive', 'goals', false, 2);
    expect(t).toMatchObject({ pages: 2, total: 60, cols: [{ key: 'goals' }, { key: 'assists' }] });
    expect(urls()[0]).toContain('/statistics/byathlete?limit=50&page=2&sort=offensive.goals:desc&category=skaters&isqualified=false');
    await LG('mlb').statTable('pitching', 'ERA', true, 1).catch(() => {});
    expect(urls()[1]).toMatch(/sort=pitching\.ERA:asc$/);
    expect(LG('epl').statGroups).toBeNull();
  });
  it('gives hockey goalies a table of their own, with their games and wins', async () => {
    const meta = [{ name: 'general', displayName: 'Own General', names: ['games', 'plusMinus', 'wins', 'losses'] }, { name: 'defensive', displayName: 'Own Defensive', names: ['overtimeLosses', 'saves'] }, { name: 'offensive', displayName: 'Own Offensive', names: ['goals'] }];
    const athlete = { athlete: { id: '1', displayName: 'A Goalie' }, categories: [{ name: 'general', totals: ['19', '0', '9', '7'] }, { name: 'defensive', totals: ['3', '506'] }] };
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ categories: meta, athletes: [athlete] }) }));
    const t = await LG('nhl').statTable('defensive', 'wins', false, 1);
    expect(urls()[0]).toContain('sort=general.wins:desc&category=goalies&isqualified=false');
    expect(t.cols.map((c) => c.key)).toEqual(['games', 'wins', 'losses', 'overtimeLosses', 'saves']);
    expect(t.rows[0].stats).toEqual(['19', '9', '7', '3', '506']);
    expect(t.groups.map((g) => g.name)).toEqual(['Scoring', 'Goalies', 'Ice time']);
    const skaters = await LG('nhl').statTable('general', 'games', false, 1);
    expect(urls()[1]).toContain('sort=general.gamesPlayed:desc&category=skaters');
    expect(skaters.cols.map((c) => c.key)).toEqual(['games']);
    expect(LG('nhl').statGroupOf('wins')).toBe('defensive');
  });
  it('finds a team\'s season shots leader, from the regular season once the playoffs start', async () => {
    const skater = (id, displayName, value) => ({ athlete: { id, displayName }, statistics: [{ name: 'offensive', stats: [{ name: 'shotsTotal', value }] }] });
    fetch.mockImplementation(async (u) => {
      const regular = String(u).includes('seasontype=2');
      return { ok: true, status: 200, json: async () => ({ requestedSeason: { year: 2026, type: regular ? 2 : 3 }, results: [{ leaders: [skater('1', 'Some Skater', 12), skater('2', 'Top Shooter', regular ? 240 : 30)] }, {}] }) };
    });
    expect(await LG('nhl').shotLeaders('29')).toEqual([{ key: 'shots', rows: [{ id: '2', name: 'Top Shooter', value: '240', headshot: '' }] }]);
    expect(urls()[1]).toContain('/teams/29/athletes/statistics?season=2026&seasontype=2');
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({}) }));
    expect(await LG('nhl').shotLeaders('10')).toEqual([]);
  });
  it('gets past players and lists ESPN sends half empty when looking for the shots leader', async () => {
    const shots = [{ stats: [{ name: 'shotsTotal', value: 9 }] }];
    const leaders = [{}, { statistics: [{}] }, { statistics: shots, athlete: { id: '3', fullName: 'Full Name', headshot: { href: 'https://a.espncdn.com/i/headshots/3.png' } } }];
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ results: [{ leaders }] }) }));
    expect(await LG('nhl').shotLeaders('29')).toEqual([{ key: 'shots', rows: [{ id: '3', name: 'Full Name', value: '9', headshot: 'https://a.espncdn.com/i/headshots/3.png' }] }]);
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ results: [{ leaders: [{ statistics: shots }] }] }) }));
    expect(await LG('nhl').shotLeaders('10')).toEqual([]);
  });
  it('starts goalies by save percentage and ice time by time on ice', () => {
    expect(['offensive', 'defensive', 'general'].map((g) => LG('nhl').statStart(g))).toEqual(['points', 'savePct', 'timeOnIce']);
    expect(Object.keys(LG('nhl').statGroups)).toEqual(['offensive', 'defensive', 'general']);
    expect(['penaltyMinutes', 'plusMinus'].map((k) => LG('nhl').statGroupOf(k))).toEqual(['offensive', 'offensive']);
  });
  it('puts games, plus-minus and penalty minutes in the hockey scoring table', async () => {
    const meta = [{ name: 'general', names: ['games', 'plusMinus'] }, { name: 'offensive', names: ['goals', 'points', 'shotsTotal'] }, { name: 'penalties', names: ['penaltyMinutes'] }];
    const athlete = { athlete: { id: '1', displayName: 'A Skater' }, categories: [{ name: 'general', totals: ['40', '12'] }, { name: 'offensive', totals: ['9', '30', '80'] }, { name: 'penalties', totals: ['22'] }] };
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ categories: meta, athletes: [athlete] }) }));
    const t = await LG('nhl').statTable('offensive', 'penaltyMinutes', false, 1);
    expect(urls()[0]).toContain('sort=penalties.penaltyMinutes:desc&category=skaters');
    expect(t.cols.map((c) => c.key)).toEqual(['games', 'goals', 'points', 'plusMinus', 'penaltyMinutes', 'shotsTotal']);
    expect(t.rows[0].stats).toEqual(['40', '9', '30', '12', '22', '80']);
  });
  it('names each stat table in its address after its tab, and still opens the old addresses', () => {
    const { statSlug, statGroupFrom } = LG('nhl');
    expect(['offensive', 'defensive', 'general'].map(statSlug)).toEqual(['scoring', 'goalies', 'ice-time']);
    expect(['scoring', 'goalies', 'ice-time', 'defensive', 'penalties'].map(statGroupFrom)).toEqual(['offensive', 'defensive', 'general', 'defensive', 'offensive']);
    expect(['constructor', 'batting', '__proto__'].map(statGroupFrom)).toEqual(['', '', '']);
    expect(Object.keys(LG('nba').statGroups).map(LG('nba').statSlug)).toEqual(['offense', 'rebounds', 'defense']);
    expect([LG('nfl').statSlug('defensive'), LG('nfl').statSlug('scoring'), LG('mlb').statSlug('batting'), LG('epl').statGroupFrom('scoring')]).toEqual(['defense', 'scoring', 'batting', '']);
  });
  it('tells apart columns ESPN labels alike, whichever comes first', async () => {
    const answer = (name, names, labels) => fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ categories: [{ name, names, labels }] }) }));
    const labels = async (lg, group) => (await LG(lg).statTable(group, LG(lg).statStart(group), false, 1)).cols.map((c) => c.label);
    answer('general', ['avgMinutes', 'minutes', 'rebounds', 'avgRebounds'], ['MIN', 'MIN', 'REB', 'REB']);
    expect(await labels('nba', 'general')).toEqual(['MIN', 'MIN total', 'REB total', 'REB']);
    answer('returning', ['kickReturns', 'yardsPerKickReturn', 'puntReturns', 'yardsPerPuntReturn', 'puntReturnFairCatches'], ['ATT', 'AVG', 'ATT', 'AVG', 'FC']);
    expect(await labels('nfl', 'returning')).toEqual(['KR ATT', 'KR AVG', 'PR ATT', 'PR AVG', 'FC']);
    answer('passing', ['QBR', 'adjQBR'], ['QBR', 'QBR']);
    expect(await labels('nfl', 'passing')).toEqual(['QBR', 'Adj QBR']);
  });
  describe('filters', () => {
    const page = (rows, names = ['games', 'savePct', 'saves'], pages = 1) => ({ pagination: { count: rows.length, pages }, categories: [{ name: 'offensive', names }, { name: 'defensive', names }, { name: 'pitching', names }, { name: 'scoring', names }], athletes: rows.map(([name, teamId, pos, ...totals], i) => ({ athlete: { id: String(i), displayName: name, teamId, position: { id: pos } }, categories: ['offensive', 'defensive', 'pitching', 'scoring'].map((n) => ({ name: n, totals })) })) });
    const answer = (...bodies) => { let n = 0; fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => bodies[Math.min(n++, bodies.length - 1)] })); };
    it('asks ESPN for a position by its ids, and ignores one the table does not have', async () => {
      answer(page([['A', '29', '4', '1', '.9', '2']]));
      await LG('nhl').statTable('offensive', 'points', false, 1, undefined, { pos: 'F' });
      expect(urls()[0]).toContain('&position=1,2,3');
      await LG('nhl').statTable('offensive', 'points', false, 1, undefined, { pos: 'G' });
      expect(urls()[1]).not.toContain('position=');
    });
    it('keeps one team from the whole league, then sorts and narrows it without asking again', async () => {
      answer(page([['Low', '29', '4', '10', '.880', '100'], ['Other', '1', '4', '9', '.999', '999'], ['High', '29', '1', '3', '.930', '1,200'], ['None', '29', '1', '1', '-', '-'], ['Blank', '29', '1', '-', '-', '-']]));
      const t = await LG('nhl').statTable('offensive', 'savePct', false, 1, undefined, { team: '29' });
      expect(urls()[0]).toMatch(/limit=1000&page=1&sort=offensive\.points:desc&category=skaters&isqualified=false$/);
      expect(t.rows.map((r) => r.name)).toEqual(['High', 'Low', 'None']);
      expect(t).toMatchObject({ pages: 1, total: 3, unranked: true });
      const up = await LG('nhl').statTable('offensive', 'saves', true, 1, undefined, { team: '29', pos: 'D' });
      expect(up.rows.map((r) => r.name)).toEqual(['Low']);
      expect(up.unranked).toBe(false);
      expect((await LG('nhl').statTable('offensive', 'saves', true, 1, undefined, { team: '29' })).rows.map((r) => r.name)).toEqual(['Low', 'High', 'None']);
      expect(urls()).toHaveLength(1);
    });
    it('reads every page for a team, but stops at the players with nothing', async () => {
      const names = ['totalPoints'];
      answer(page([['A', '8', '22', '90']], names, 3), page([['B', '8', '9', '6'], ['C', '8', '9', '0']], names, 3));
      const t = await LG('nfl').statTable('scoring', 'totalPoints', false, 1, undefined, { team: '8' });
      expect(t.rows.map((r) => r.name)).toEqual(['A', 'B']);
      expect(urls()).toHaveLength(2);
    });
    it('reads on past real zeros in baseball', async () => {
      const names = ['fieldingPct'];
      const two = [page([['A', '7', '15', '0.000']], names, 2), page([['B', '7', '15', '0.000']], names, 2)].map((p) => JSON.parse(JSON.stringify(p).replaceAll('"pitching"', '"fielding"')));
      answer(...two);
      expect((await LG('mlb').statTable('fielding', 'fieldingPct', false, 1, undefined, { team: '7' })).rows.map((r) => r.name)).toEqual(['A', 'B']);
    });
    it('narrows a college team to its conference', async () => {
      answer({ team: { groups: { id: '2' } } }, page([['A', '150', '3', '9']], ['points']));
      await LG('ncaam').statTable('offensive', 'points', false, 1, undefined, { team: '150', pos: 'G' });
      expect(urls()[0]).toMatch(/teams\/150$/);
      expect(urls()[1]).toContain('&conference=2&');
    });
    it('fails for a college team without a conference, rather than reading thousands of players', async () => {
      answer({ team: {} });
      await expect(LG('ncaam').statTable('offensive', 'points', false, 1, undefined, { team: '150' })).rejects.toThrow('conference');
    });
    it('lists everyone at a position where nobody qualifies', async () => {
      answer(page([], undefined, 0), page([['Reliever', '1', '0', '5', '1.00', '3']]));
      const t = await LG('mlb').statTable('pitching', 'ERA', true, 1, undefined, { pos: 'RP' });
      expect(urls()[0]).not.toContain('isqualified');
      expect(urls()[1]).toContain('position=0&isqualified=false');
      expect(t.unranked).toBe(true);
      expect(t.rows).toHaveLength(1);
    });
    it('lists every goalie before any has played enough to qualify', async () => {
      answer(page([], undefined, 0), page([['Backup', '1', '5', '1', '.950', '20']]));
      const t = await LG('nhl').statTable('defensive', 'savePct', false, 1);
      expect(urls()[1]).toContain('category=goalies&isqualified=false');
      expect(t).toMatchObject({ unranked: true, rows: [{ name: 'Backup' }] });
    });
    it('offers the positions a table has, and hockey the way to the other table', () => {
      expect(LG('nhl').statPositions('offensive')).toEqual({ all: 'All skaters', list: [{ key: 'F', label: 'Forwards', group: 'offensive' }, { key: 'D', label: 'Defensemen', group: 'offensive' }, { key: 'G', label: 'Goalies', group: 'defensive' }] });
      expect(LG('nhl').statPositions('defensive')).toMatchObject({ all: '', list: [{ group: 'offensive' }, { group: 'offensive' }, { group: 'defensive' }] });
      expect(LG('mlb').statPositions('pitching').list.map((p) => p.key)).toEqual(['SP', 'RP']);
      expect(LG('nfl').statPositions('passing').list).toEqual([]);
      expect([LG('ncaam').positionNeedsTeam, LG('nba').positionNeedsTeam]).toEqual([true, false]);
    });
  });
  it('asks only for the players who belong in a football table', async () => {
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ categories: [{ name: 'passing', names: ['passingYards'] }] }) }));
    await LG('nfl').statTable('passing', 'passingYards', true, 1);
    expect(urls()[0]).toContain('&category=offense%3Apassing');
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ categories: [{ name: 'defensive', names: ['sacks'] }, { name: 'defensiveinterceptions', names: ['interceptions'] }] }) }));
    const d = await LG('nfl').statTable('defensive', 'interceptions', false, 1);
    expect(urls()[1]).toContain('sort=defensiveInterceptions.interceptions:desc&category=defense');
    expect(d.cols.map((c) => c.key)).toEqual(['sacks', 'interceptions']);
  });
  it('sorts college basketball by totals, since ESPN qualifies nobody there', () => {
    expect([LG('ncaam').statStart('offensive'), LG('ncaam').canSort('avgPoints'), LG('ncaam').canSort('points')]).toEqual(['points', false, true]);
    expect([LG('nba').statStart('offensive'), LG('nba').canSort('avgPoints')]).toEqual(['avgPoints', true]);
  });
  it('opens the table that suits a position or a leaders category', () => {
    expect([LG('mlb').statGroupAt('SP'), LG('mlb').statGroupAt('RF'), LG('nfl').statGroupAt('LB'), LG('nhl').statGroupAt('G')]).toEqual(['pitching', 'batting', 'defensive', 'defensive']);
    expect([LG('nfl').statGroupOf('interceptions'), LG('nfl').statGroupOf('rushingYards')]).toEqual(['defensive', 'rushing']);
  });
  it('keeps a soccer squad in pitch order', () => {
    const squad = ['Forwards', 'Goalkeepers', 'Midfielders', 'Defenders'].map((group) => ({ group, name: 'A' }));
    expect(squad.sort(HP.byGroup).map((p) => p.group)).toEqual(['Goalkeepers', 'Defenders', 'Midfielders', 'Forwards']);
  });
  it('fails a career load on a passing fault rather than saving half of it', async () => {
    fetch.mockImplementation(async (url) => (String(url).endsWith('/bio') ? { ok: true, status: 200, json: async () => ({}) } : { ok: false, status: 403, json: async () => ({}) }));
    await expect(LG('nba').playerCareer('1966')).rejects.toThrow();
  });
  it('keeps one of each category when ESPN lists a category twice', async () => {
    const dup = (name) => ({ displayName: name, abbreviation: name[0], leaders: [{ displayValue: '9', athlete: { id: '1', displayName: 'Gonzalo Tapia' }, team: { id: '183' } }] });
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: async () => ({ leaders: { categories: [dup('Goals'), dup('Assists'), dup('Goals'), dup('Assists'), dup('Fouls')] } }) }));
    const cats = await LG('mls').leaders('183');
    expect(cats.map((c) => c.name)).toEqual(['Goals', 'Assists', 'Fouls']);
    expect(urls()[0]).toContain('/soccer/usa.1/leaders?limit=5&team=183');
  });
  it('asks again once when ESPN answers 500, then shows the leaders', async () => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date', 'setTimeout'] });
    const ok = (await fetch.getMockImplementation()('https://site.web.api.espn.com/apis/site/v3/sports/hockey/nhl/leaders')).json;
    fetch.mockImplementationOnce(async () => ({ ok: false, status: 500, json: async () => ({}) }));
    fetch.mockImplementationOnce(async () => ({ ok: true, status: 200, json: ok }));
    const p = LG('nhl').leaders('29');
    await vi.advanceTimersByTimeAsync(800);
    expect((await p).map((c) => c.name)).toEqual(['Goals', 'Assists']);
  });
});

describe('game and player pages', () => {
  it('gameFull returns the game, team stats, box score and leaders from one feed', async () => {
    const d = await LG('nhl').gameFull('9005', true);
    expect(d.game).toMatchObject({ id: '9005', league: 'nhl', state: 'in' });
    expect(d.game.away.abbr).toBe('PIT');
    expect(d.game.home.score).toBe(2);
    expect(d.game.venue).toContain('Testville');
    expect(d.teamStats[0].stats[0]).toEqual({ label: 'Shots', value: '20' });
    expect(d.box).toHaveLength(2);
    expect(d.box[0].groups[0].rows[0]).toMatchObject({ short: 'P. 1', pos: 'F', stats: ['1', '2', '3'] });
    expect(d.leaders[0].cats[0]).toMatchObject({ label: 'Points', value: '2' });
    expect(d.goals).toHaveLength(3);
    expect(d.plays.filter((p) => p.scoring)).toHaveLength(3);
    expect(d.plays[0]).toMatchObject({ id: 'q0', period: '1st Period', clock: '19:00', text: 'Hit number 1', scoring: false, away: null });
    expect(d.info.attendance).toBe(12345);
    expect(urls().filter((u) => u.includes('/summary?event=9005'))).toHaveLength(1);
  });

  it('gameFull turns hockey and basketball shots to one end, and leaves out blocks, free throws and bad coordinates', async () => {
    const real = fetch.getMockImplementation();
    const swap = (plays, id = '9005') => fetch.mockImplementation(async (url) => {
      if (!String(url).includes(`/summary?event=${id}`)) return real(url);
      const base = await (await real(url)).json();
      return { ok: true, status: 200, json: async () => ({ ...base, plays }) };
    });
    const hk = (type, x, y, id = 1, strength = '') => ({ type: { text: type }, shotInfo: { abbreviation: strength }, team: { id }, coordinate: { x, y }, period: { displayValue: '1st' }, clock: { displayValue: '5:00' }, participants: [{ athlete: { displayName: 'A Shooter' } }] });
    swap([hk('Shot', 60, -10), hk('Goal', 70, -5), hk('Goal', -80, 5, 1, 'empty-net'), hk('Blocked', 30, 2), hk('Missed', -214748365, -214748365), hk('Hit', 10, 10)]);
    const d = await LG('nhl').gameFull('9005', true);
    expect(d.shots).toEqual([
      { teamId: '1', x: 60, y: -10, kind: 'shot', who: 'A Shooter', period: '1st', clock: '5:00' },
      { teamId: '1', x: 70, y: -5, kind: 'goal', who: 'A Shooter', period: '1st', clock: '5:00' },
    ]);
    // An empty-net goal from the attacking half is kept whichever end that team attacks; one from its own half is not.
    swap([hk('Shot', -70, 10), hk('Goal', -35, -5, 1, 'empty-net'), hk('Goal', 40, 5, 1, 'empty-net')], '9003');
    const en = await LG('nhl').gameFull('9003', true);
    expect(en.shots.map((x) => [x.x, x.y, x.en])).toEqual([[70, -10, undefined], [35, 5, true]]);
    // With no other shot of its own in the period, the other team's shots give the direction.
    swap([hk('Shot', 60, 10, 2), hk('Goal', 40, 5, 1, 'empty-net')], '9001');
    expect((await LG('nhl').gameFull('9001', true)).shots.map((x) => x.teamId)).toEqual(['2']);
    const bb = (x, y, o = {}) => ({ shootingPlay: true, pointsAttempted: 2, team: { id: 2 }, coordinate: { x, y }, ...o });
    swap([bb(25, 1, { scoringPlay: true, participants: [{ athlete: { id: 'p1' } }] }), bb(31, 25), bb(47, -1), bb(10, 70), bb(25, 3, { pointsAttempted: 1 }), bb(-214748340, -214748365)], '9101');
    const b = await LG('nba').gameFull('9101', true);
    expect(b.shots.map((x) => [x.x, x.y, x.kind])).toEqual([[25, 6.25, 'make'], [31, 30.25, 'miss'], [47, 4.25, 'miss']]);
  });
  it('populates basketball shot names from boxscore players when participants omits displayName', async () => {
    const real = fetch.getMockImplementation();
    fetch.mockImplementation(async (url) => {
      if (!String(url).includes('/summary?event=9101')) return real(url);
      const base = await (await real(url)).json();
      return { ok: true, status: 200, json: async () => ({ ...base, boxscore: { players: [{ statistics: [{ athletes: [{ athlete: { id: '77', displayName: 'Jayson Tatum' }, stats: ['1'] }] }] }] }, plays: [{ shootingPlay: true, pointsAttempted: 3, scoringPlay: true, team: { id: 2 }, coordinate: { x: 31, y: 25 }, participants: [{ athlete: { id: '77' } }] }] }) };
    });
    const b = await LG('nba').gameFull('9101', true);
    expect(b.shots[0].who).toBe('Jayson Tatum');
  });

  it('gameFull reads the win probability line, its period starts and its biggest swing, and has none without one', async () => {
    const b = await LG('nba').gameFull('9101', true);
    expect(b.winProb.home).toEqual([50, 52, 55, 60, 58, 25, 20, 30, 45, 55, 62, 70]);
    expect(b.winProb.breaks).toEqual([{ i: 0, label: 'Q1' }, { i: 4, label: 'Q2' }, { i: 8, label: 'Q3' }]);
    expect(b.winProb.swing).toMatchObject({ i: 5, delta: -33, text: 'Big three-pointer ties it up', period: '2nd Quarter' });
    expect((await LG('nhl').gameFull('9005', true)).winProb).toBeNull();
  });

  it('says when each win probability number was, even for plays the page no longer lists', async () => {
    const real = fetch.getMockImplementation();
    fetch.mockImplementation(async (url) => {
      if (!String(url).includes('/summary?event=9101')) return real(url);
      const base = await (await real(url)).json();
      const plays = Array.from({ length: 450 }, (_, i) => ({ id: `p${i}`, text: `Play ${i}`, period: { number: 1, displayValue: '1st Quarter' }, clock: { displayValue: '9:00' }, awayScore: 1, homeScore: 2 }));
      return { ok: true, status: 200, json: async () => ({ ...base, plays, winprobability: plays.map((p) => ({ playId: p.id, homeWinPercentage: 0.5 })) }) };
    });
    const b = await LG('nba').gameFull('9101', true);
    expect(b.plays.length).toBeLessThan(450);
    expect(b.winProb.points[0]).toEqual({ period: '1st Quarter', clock: '9:00', away: 1, home: 2 });
  });

  it('gameFull finds the game highlights among the summary videos, only for finished games', async () => {
    expect((await LG('nhl').gameFull('9004')).game.highlight).toBe('https://www.espn.com/video/clip/_/id/9004/game-highlights');
    expect((await LG('nhl').gameFull('9005', true)).game.highlight).toBe('');
  });
  it('gameFull reads football plays from the drives, keeps the last 400 and every scoring play, and drops plays with no text', async () => {
    const real = fetch.getMockImplementation();
    const mk = (n, off = 0) => Array.from({ length: n }, (_, i) => ({ id: `p${i + off}`, text: i === 5 ? '' : `Play ${i}`, period: { number: 2 }, clock: { displayValue: '5:00' }, team: { id: 1 }, scoringPlay: i === 7, awayScore: 3, homeScore: '7' }));
    fetch.mockImplementation(async (url) => {
      if (!String(url).includes('/summary?event=9005')) return real(url);
      const base = await (await real(url)).json();
      return { ok: true, status: 200, json: async () => ({ ...base, plays: undefined, drives: { previous: [{ plays: mk(300) }], current: { plays: mk(200, 300) } } }) };
    });
    const d = await LG('nhl').gameFull('9005', true);
    expect(d.plays).toHaveLength(400); // the last 400 of 500 (less one with no text), plus the earlier touchdown
    expect(d.plays.at(-1)).toMatchObject({ text: 'Play 199', scoring: false, teamId: '1' });
    expect(d.plays.filter((p) => p.scoring)).toHaveLength(2);
    expect(d.plays.find((p) => p.scoring)).toMatchObject({ id: 'p7', away: 3, home: 7 });
  });

  it('gameFull lists a live football drive once even when ESPN repeats it under both previous and current', async () => {
    const real = fetch.getMockImplementation();
    const play = (id, text) => ({ id, text, period: { number: 4 }, clock: { displayValue: '2:04' } });
    fetch.mockImplementation(async (url) => {
      if (!String(url).includes('/summary?event=9005')) return real(url);
      const base = await (await real(url)).json();
      const live = { plays: [play('a3', 'Third'), play('a4', 'Fourth')] };
      return { ok: true, status: 200, json: async () => ({ ...base, plays: undefined, drives: { previous: [{ plays: [play('a1', 'First'), play('a2', 'Second')] }, live], current: live } }) };
    });
    const d = await LG('nhl').gameFull('9005', true);
    expect(d.plays.map((p) => p.text)).toEqual(['First', 'Second', 'Third', 'Fourth']);
  });

  it('shows soccer team-stat shares as percents (ESPN sends 0–1 ratios, and possession as 0–100)', async () => {
    const stat = (name, label, displayValue) => ({ name, label, displayValue });
    const team = (id, abbr) => ({ team: { id, abbreviation: abbr }, statistics: [stat('possessionPct', 'Possession', '57.1'), stat('passPct', 'Pass Completion %', '0.8'), stat('shotPct', 'On Target %', '0.2'), stat('fouls', 'Fouls', '7')] });
    const comp = { id: '7', date: '2026-01-10T15:00Z', status: { type: { state: 'post', completed: true, description: 'Full Time', shortDetail: 'FT' } }, competitors: [{ homeAway: 'home', team: { id: '1', abbreviation: 'AAA', displayName: 'A' }, score: '1' }, { homeAway: 'away', team: { id: '2', abbreviation: 'BBB', displayName: 'B' }, score: '2' }] };
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ header: { id: '7', competitions: [comp] }, boxscore: { teams: [team('2', 'BBB'), team('1', 'AAA')], players: [] }, leaders: [] }) })));
    const d = await LG('epl').gameFull('7', false);
    expect(d.teamStats[0].stats.map((x) => x.value)).toEqual(['57%', '80%', '20%', '7']);
  });

  it('marks a game whose start time ESPN has not set as TBD', async () => {
    const ev = (timeValid) => ({ id: '8', date: '2026-03-31T04:00Z', timeValid, competitions: [{ id: '8', date: '2026-03-31T04:00Z', timeValid, status: { type: { state: 'pre', shortDetail: 'TBD' } }, competitors: [{ homeAway: 'home', team: { id: '1', abbreviation: 'AAA' } }, { homeAway: 'away', team: { id: '2', abbreviation: 'BBB' } }] }] });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ events: [ev(false), ev(true)] }) })));
    const [a, b] = await LG('mlb').teamSchedule('10');
    expect(a.tbd).toBe(true);
    expect(HP.fmtGameTime(a, false)).toBe('TBD');
    expect(b.tbd).toBe(false);
    expect(HP.fmtGameTime(b, false)).not.toBe('TBD');
  });

  it('gameFull rejects for a game ESPN does not have', async () => {
    await expect(LG('nhl').gameFull('nope', false)).rejects.toThrow();
  });

  it('playerFull joins the bio, season splits and game log', async () => {
    const d = await LG('nhl').playerFull('5001');
    expect(d.bio).toMatchObject({ name: 'Sam Skater', posAbbr: 'C', teamId: '29', height: `6' 1"` });
    expect(d.splits.labels).toEqual(['GP', 'G', 'A', 'PTS', '+/-']);
    expect(d.splits.rows[0].name).toBe('Regular Season');
    expect(d.log.rows[0]).toMatchObject({ gameId: '9003', opp: 'NYR', result: 'W' });
  });

  it('detail routes accept only known pages', async () => {
    const files = ['js/util.js', 'js/core.js', 'js/data/teams.js', 'js/leagues/espn.js', 'js/detail.js'];
    HP = loadHP({ files });
    const { parse, hashOf } = HP.detail;
    expect(parse('#/team/nhl/29')).toEqual({ kind: 'team', lg: 'nhl', id: '29' });
    expect(hashOf({ kind: 'game', lg: 'nba', id: '9101' })).toBe('#/game/nba/9101');
    for (const bad of ['', '#', '#/team/xxx/29', '#/shop/nhl/1', '#/team/nhl/<b>', '#/team/nhl/1/2', '#/team/nhl/' + 'a'.repeat(30)]) expect(parse(bad)).toBeNull();
  });
});

describe('lineups and game previews', () => {
  it('draws a soccer lineup in the rows of its formation, goalkeeper first and left to right', async () => {
    const d = await LG('eredivisie').gameFull('9301');
    const psv = d.lineups.find((x) => x.teamId === '148');
    expect(psv.formation).toBe('4-2-3-1');
    expect(psv.rows.map((r) => r.map((p) => p.pos))).toEqual([['G'], ['LB', 'CD-L', 'CD-R', 'RB'], ['LM', 'RM'], ['AM-L', 'AM', 'AM-R'], ['F']]);
    expect(psv.starters).toHaveLength(11);
    expect(psv.bench.map((p) => [p.jersey, p.in])).toEqual([['12', false], ['13', true]]);
  });
  it('lists a baseball batting order, with who came in kept apart', async () => {
    const d = await LG('mlb').gameFull('9301');
    const nyy = d.lineups.find((x) => x.teamId === '10');
    expect(nyy.starters.map((p) => p.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(nyy.bench.map((p) => [p.order, p.pos])).toEqual([[3, 'PH']]);
  });
  it('reads the win prediction and the last five games, newest first', async () => {
    const d = await LG('nba').gameFull('9103');
    expect(d.projection).toEqual({ away: 37.6, home: 62.4 });
    const bos = d.form.find((x) => x.teamId === '2');
    expect(bos.games.map((g) => g.date.slice(8, 10))).toEqual(['05', '04', '03', '02', '01']);
    expect(bos.games[1]).toMatchObject({ result: 'W', us: 3, them: 1, opp: 'GS', atHome: false });
  });
  it('has neither for a sport or a game that ESPN sends none for', async () => {
    const d = await LG('nhl').gameFull('9005');
    expect([d.lineups, d.projection, d.form]).toEqual([[], null, []]);
  });
  it('names the game a player last played in', async () => {
    const p = await LG('nhl').player('5001');
    expect(p.games[0].id).toBe('9003');
  });
  it('keeps each soccer player\'s own numbers with the lineup', async () => {
    const d = await LG('eredivisie').gameFull('9301');
    const nine = d.lineups.flatMap((x) => x.starters).find((p) => p.id === '1489');
    expect(nine.stats).toMatchObject({ G: '1', SHOT: '3', SOG: '2' });
  });
});
