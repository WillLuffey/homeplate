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
  it('lets a failed lookup reject so the page can say so', async () => {
    const HP = loadHP();
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) })));
    await expect(HP.findPlayers('lebron')).rejects.toThrow();
  });
});
