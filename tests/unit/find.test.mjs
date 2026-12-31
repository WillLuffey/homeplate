import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP, mockEspnFetch } from './load.mjs';

afterEach(() => vi.unstubAllGlobals());

describe('find a team', () => {
  it('matches city, nickname, abbreviation and school across leagues', () => {
    const HP = loadHP();
    const names = (q) => HP.findTeams(q).map((h) => `${h.lg}:${h.team.id}`);
    expect(names('green bay')).toContain('nfl:9');
    expect(names('lakers')).toContain('nba:13');
    expect(HP.findTeams('columbus')[0].team.city).toBe('Columbus');
    expect(new Set(HP.findTeams('new york').map((h) => h.lg)).size).toBeGreaterThan(2);
  });
  it('ranks an exact name before a partial one, ignores case and extra spaces, and caps the list', () => {
    const HP = loadHP();
    expect(HP.findTeams('  PANTHERS ')[0].team.nickname || HP.findTeams('panthers')[0].team.name).toMatch(/Panthers/);
    expect(HP.findTeams('a', 5)).toHaveLength(5);
  });
  it('forgives a typo, and ignores accents and punctuation', () => {
    const HP = loadHP();
    const names = (q) => HP.findTeams(q).map((h) => `${h.lg}:${h.team.id}`);
    expect(names('packres')).toContain('nfl:9'); // swapped letters
    expect(names('lakrs')).toContain('nba:13'); // a missing letter
    expect(names('montreal canadiens').length).toBeGreaterThan(0);
    expect(names('st louis').length).toBeGreaterThan(0);
  });
  it('marks typo matches, so the box can say they are guesses', () => {
    const HP = loadHP();
    expect(HP.findTeams('lakrs').fuzzy).toBe(true);
    expect(HP.findTeams('lakers').fuzzy).toBeFalsy();
  });
  it('keeps to exact matches when there are any', () => {
    const HP = loadHP();
    expect(HP.findTeams('lakers').every((h) => /lakers/i.test(h.team.name))).toBe(true);
  });
  it('gives nothing for empty words or words that match nothing', () => {
    const HP = loadHP();
    for (const q of ['', '   ', null, undefined]) expect(HP.findTeams(q)).toEqual([]);
    expect(HP.findTeams('zzzzqqq')).toEqual([]);
  });
});

describe('find a player', () => {
  it('asks ESPN once, keeps only leagues HomePlate covers and valid ids, and maps the team', async () => {
    const HP = loadHP(); const fetchMock = mockEspnFetch();
    const r = await HP.findPlayers('lebron');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/^https:\/\/site\.web\.api\.espn\.com\/apis\/common\/v3\/search\?query=lebron&/);
    expect(r.map((p) => p.name)).toEqual(['LeBron James', 'LeBron Thomas']); // not the golfer, not the bad id; the active player first
    expect(r[0]).toMatchObject({ lg: 'nba', id: '1966', pos: 'F', jersey: '23', teamId: '13' });
    expect(r[1].lg).toBe('ncaam');
  });
  it('maps a soccer competition to its league and drops a team that is not in the data', async () => {
    const HP = loadHP(); mockEspnFetch();
    expect((await HP.findPlayers('haaland'))[0]).toMatchObject({ lg: 'epl', id: '253989' });
    expect((await HP.findPlayers('curry'))[0]).toMatchObject({ lg: 'nba', teamId: '' });
  });
  it('encodes the words and sends nothing for fewer than two letters', async () => {
    const HP = loadHP(); const fetchMock = mockEspnFetch();
    expect(await HP.findPlayers('a')).toEqual([]);
    expect(await HP.findPlayers('  ')).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
    await HP.findPlayers('a&b=c d');
    expect(String(fetchMock.mock.calls[0][0])).toContain('query=a%26b%3Dc%20d&');
  });
  it('finds a misspelled name by asking for shorter pieces of it, and says they are close matches', async () => {
    const HP = loadHP(); const fetchMock = mockEspnFetch();
    const r = await HP.findPlayers('lebron jmaes');
    expect(r.map((p) => p.name)).toEqual(['LeBron James']);
    expect(r.fuzzy).toBe(true);
    expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(4);
    expect((await HP.findPlayers('stephn curry')).map((p) => p.name)).toEqual(['Stephen Curry']);
    expect((await HP.findPlayers('haalnd')).map((p) => p.name)).toEqual(['Erling Haaland']);
    expect((await HP.findPlayers('lebron')).fuzzy).toBe(false);
  });
  it('reports a failure, not "nobody", when the shorter pieces cannot be asked', async () => {
    const HP = loadHP();
    vi.stubGlobal('fetch', vi.fn(async (url) => (String(url).includes('query=lebron%20jmaes&')
      ? { ok: true, status: 200, json: async () => ({ items: [] }) } : { ok: false, status: 404, json: async () => ({}) })));
    await expect(HP.findPlayers('lebron jmaes')).rejects.toThrow();
  });
  it('sends no shorter pieces once the caller no longer wants the answer', async () => {
    const HP = loadHP(); const fetchMock = mockEspnFetch();
    expect(await HP.findPlayers('lebron jmaes', 20, () => true)).toHaveLength(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('does not ask twice for the same words', async () => {
    const HP = loadHP(); const fetchMock = mockEspnFetch();
    await HP.findPlayers('lebron'); await HP.findPlayers('lebron');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('writes nothing for a name that is not a league', () => {
    const HP = loadHP();
    for (const lg of ['__proto__', 'constructor', 'golf']) HP.favs.togglePlayer(lg, { id: '1', name: 'x' });
    expect({}.players).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(HP.settings.get().favorites, 'golf')).toBe(false);
    expect(HP.settings.get().leagues).not.toContain('golf');
  });
  it('turns on the league of a followed player, as following a team does', () => {
    const HP = loadHP();
    HP.settings.set({ leagues: ['nhl'] });
    HP.favs.togglePlayer('nba', { id: '1966', name: 'LeBron James', teamId: '13' });
    expect(HP.settings.get().leagues).toContain('nba');
  });
  it('lets a failed lookup reject so the page can say so', async () => {
    const HP = loadHP();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) })));
    await expect(HP.findPlayers('lebron')).rejects.toThrow();
  });
});

describe('narrowed search (the box over everything)', () => {
  const asked = (fetch) => fetch.mock.calls.map(([u]) => new URL(String(u)).searchParams).filter((p) => p.get('type') === 'player');

  it('looks for teams only in the leagues wanted, typos included', () => {
    const HP = loadHP();
    expect(HP.findTeams('columbus', 30, (lg) => lg === 'mls').map((h) => h.lg)).toEqual(['mls']);
    const near = HP.findTeams('lakrs', 30, (lg) => lg === 'nba');
    expect(near[0].team.id).toBe('13');
    expect(near.fuzzy).toBe(true);
    expect(HP.findTeams('lakers', 30, () => false)).toEqual([]);
  });

  it('asks ESPN sport by sport, and narrows to a league where that works', async () => {
    const fetch = mockEspnFetch();
    const HP = loadHP();
    await HP.findPlayers('lebron', 20, undefined, ['nba', 'wnba', 'ncaam', 'ncaaw', 'nhl', 'mls']);
    expect(asked(fetch).map((p) => [p.get('sport'), p.get('league')])).toEqual([['basketball', null], ['hockey', null], ['soccer', null]]);
    fetch.mockClear();
    await HP.findPlayers('james', 20, undefined, ['wnba']);
    expect(new Set(asked(fetch).map((p) => `${p.get('sport')}/${p.get('league')}`))).toEqual(new Set(['basketball/wnba'])); // the shorter pieces too
  });

  it('keeps only players of the leagues wanted', async () => {
    mockEspnFetch();
    const HP = loadHP();
    expect((await HP.findPlayers('lebron', 20, undefined, ['nba'])).every((p) => p.lg === 'nba')).toBe(true);
    expect(await HP.findPlayers('haaland', 20, undefined, ['nba'])).toHaveLength(0);
    expect((await HP.findPlayers('haaland', 20, undefined, ['epl']))[0]).toMatchObject({ lg: 'epl' });
  });

  it('asks once for every sport when most are wanted, and not at all when none has players', async () => {
    const fetch = mockEspnFetch();
    const HP = loadHP();
    await HP.findPlayers('lebron', 20, undefined, ['nfl', 'nba', 'mlb', 'nhl']);
    expect(asked(fetch).map((p) => p.get('sport'))).toEqual([null]);
    fetch.mockClear();
    expect(await HP.findPlayers('lebron', 20, undefined, ['ncaawh', 'f1'])).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps what the other sports found when one request fails, and errors only when nobody was found', async () => {
    const fetch = mockEspnFetch();
    const HP = loadHP();
    const good = fetch.getMockImplementation();
    fetch.mockImplementation(async (url) => (String(url).includes('sport=hockey') ? { ok: false, status: 404, json: async () => ({}) } : good(url)));
    expect((await HP.findPlayers('lebron', 20, undefined, ['nba', 'nhl']))[0]).toMatchObject({ lg: 'nba' });
    await expect(HP.findPlayers('james', 20, undefined, ['nhl', 'mlb'])).rejects.toThrow();
  });

  it('does not take an inherited name from the feed for a league', async () => {
    const items = ['constructor', '__proto__'].map((league, i) => ({ id: String(i + 1), displayName: 'Odd One', type: 'player', league, teamRelationships: [{ core: { id: '1' } }] }));
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ items }) })));
    expect(await loadHP().findPlayers('odd one')).toHaveLength(0);
  });
});
