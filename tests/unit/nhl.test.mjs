import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';
import { NOW } from '../fixtures/espn.mjs';

let HP, L, fetch;
beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  HP = loadHP();
  L = HP.leagues.nhl;
  fetch = mockEspnFetch();
});
afterEach(() => vi.useRealTimers());

const urls = () => fetch.mock.calls.map(([u]) => u);

describe('team list', () => {
  it('has all 32 teams with unique ids, colors and https logos', () => {
    expect(L.teams).toHaveLength(32);
    expect(new Set(L.teams.map((t) => t.id)).size).toBe(32);
    for (const t of L.teams) {
      expect(t.color).toMatch(/^#[0-9a-f]{6}$/i);
      expect(t.color2).toMatch(/^#[0-9a-f]{6}$/i);
      expect(HP.safeUrl(t.logo)).toBe(t.logo);
      expect(['East', 'West']).toContain(t.conference);
    }
    expect(L.teamById(29).name).toBe('Columbus Blue Jackets');
    expect(L.teamById('nope')).toBeUndefined();
    expect(L.teamById('__proto__')).toBeUndefined();
  });
});

describe('scoreboard', () => {
  it('normalizes ESPN events into games', async () => {
    const games = await L.scoreboard(new Date(2026, 0, 15, 12));
    const live = games.find((g) => g.id === '9005');
    expect(live).toMatchObject({
      league: 'nhl', state: 'in', status: '08:12 - 2nd', period: 2, clock: '08:12',
      home: { id: '29', abbr: 'CBJ', name: 'Columbus Blue Jackets', short: 'Blue Jackets', score: 2, record: '24-15-5' },
      away: { id: '16', abbr: 'PIT', score: 1 },
      venue: 'Blue Jackets Arena, Testville',
      broadcasts: ['ESPN+'],
      link: 'https://www.espn.com/nhl/game/_/gameId/9005',
    });
    expect(live.home.color).toBe('#002654');
  });
  it('sorts live, then upcoming, then finished, then postponed', async () => {
    const games = await L.scoreboard(new Date(2026, 0, 15, 12));
    expect(games.map((g) => [g.id, g.state])).toEqual([['9005', 'in'], ['9007', 'pre'], ['9004', 'post'], ['9006', 'postponed']]);
  });
  it('keeps pre-game details: probable goalies and odds', async () => {
    const g = (await L.scoreboard(new Date(2026, 0, 15, 12))).find((x) => x.id === '9007');
    expect(g.home.score).toBeNull();
    expect(g.home.goalie).toEqual({ name: 'EDM Goalie', id: '699' });
    expect(g.odds).toEqual({ details: 'EDM -150', overUnder: 6.5 });
  });
  it('reads the neighboring ESPN days and keeps only games on the local day', async () => {
    const games = await L.scoreboard(new Date(2026, 0, 16, 12));
    expect(games.map((g) => g.id)).toEqual(['9008']);
    expect(urls().filter((u) => u.includes('/scoreboard'))).toEqual(expect.arrayContaining([
      expect.stringContaining('dates=20260115'), expect.stringContaining('dates=20260116'), expect.stringContaining('dates=20260117'),
    ]));
  });
  it('returns an empty list for a day with no games', async () => {
    expect(await L.scoreboard(new Date(2026, 0, 25, 12))).toEqual([]);
  });
  it('fails if the requested day fails, but tolerates neighbor-day failures', async () => {
    fetch.mockImplementation(async (url) => {
      if (url.includes('dates=20260116')) return { ok: false, status: 500, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => ({ events: [] }) };
    });
    await expect(L.scoreboard(new Date(2026, 0, 16, 12))).rejects.toThrow('HTTP 500');
    await expect(L.scoreboard(new Date(2026, 0, 15, 12))).resolves.toEqual([]);
  });
  it('skips malformed events', async () => {
    fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => ({ events: [{ id: 'x', competitions: [{ competitors: [] }] }] }) }));
    expect(await L.scoreboard(new Date(2026, 0, 20, 12))).toEqual([]);
  });
  it('caches a day so repeated renders do not refetch', async () => {
    await L.scoreboard(new Date(2026, 0, 19, 12));
    const n = fetch.mock.calls.length;
    await L.scoreboard(new Date(2026, 0, 19, 12));
    expect(fetch.mock.calls.length).toBe(n);
  });
});

describe('team schedule', () => {
  it('returns every game for the team in date order', async () => {
    const s = await L.teamSchedule('29');
    expect(s.map((g) => g.id)).toEqual(['9001', '9002', '9003', '9005', '9008', '9009']);
    expect(urls()).toContain('https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/teams/29/schedule');
  });
});

describe('standings', () => {
  it('flattens conferences and divisions into rows', async () => {
    const rows = await L.standings();
    expect(rows).toHaveLength(11);
    const cbj = rows.find((r) => r.abbr === 'CBJ');
    expect(cbj).toMatchObject({ teamId: '29', conference: 'East', division: 'Metropolitan', gp: '44', w: '24', pts: '53', ptsNum: 53, streak: 'W2' });
    expect(rows.find((r) => r.abbr === 'EDM')).toMatchObject({ conference: 'West', division: 'Pacific' });
  });
});

describe('roster and players', () => {
  it('reads a roster', async () => {
    const r = await L.roster('29');
    expect(r.map((p) => p.name)).toEqual(['Sam Skater', 'Wes Winger', 'Dee Fender', 'Gil Keeper']);
    expect(r[0]).toMatchObject({ id: '5001', pos: 'C', jersey: '11', teamId: '29' });
    expect(r[0].headshot).toMatch(/^https:\/\/a\.espncdn\.com\//);
  });
  it('reads a player overview with stats and recent games', async () => {
    const p = await L.player('5001');
    expect(p.stats.find((s) => s.label === 'PTS').value).toBe('40');
    expect(p.games[0]).toMatchObject({ opp: 'NYR', atVs: '@', result: 'W', score: '4-1' });
    expect(p.games[0].stats.find((s) => s.label === 'TOI/G').value).toBe('18:30');
    expect(urls()).toContain('https://site.web.api.espn.com/apis/common/v3/sports/hockey/nhl/athletes/5001/overview');
  });
});

describe('news', () => {
  it('drops articles without a safe link', async () => {
    const n = await L.news('29');
    expect(n.map((a) => a.headline)).toEqual(['Top story (team 29)', 'Second story (team 29)']);
    expect(n[1].image).toBe('');
  });
  it('asks for league news when no team is given', async () => {
    await L.news();
    expect(urls()).toContain('https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/news?limit=12');
  });
});

describe('game detail', () => {
  it('reads goals, stars and the season series', async () => {
    const d = await L.gameDetail('9003', false);
    expect(d.goals).toHaveLength(5);
    expect(d.goals[0]).toMatchObject({ period: '1st', teamId: '29', away: 1, home: 0, strength: 'Power Play' });
    expect(d.stars).toEqual([{ label: 'First Star', name: 'Star Player', teamId: '13' }]);
    expect(d.seriesSummary).toBe('Series tied 1-1');
  });
  it('rejects when ESPN has no summary', async () => {
    await expect(L.gameDetail('0000', false)).rejects.toThrow('HTTP 404');
  });
});
