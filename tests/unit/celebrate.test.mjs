import { describe, it, expect, beforeEach } from 'vitest';
import { loadHP, ALL_FILES } from './load.mjs';

let HP;
beforeEach(() => { HP = loadHP({ files: [...ALL_FILES, 'js/celebrate.js'], settings: { autoRefresh: false } }); });

const T = (id, short, score) => ({ id, short, score });
const game = (state, a, h) => ({ id: '1', league: 'nhl', state, period: 2, away: T('16', 'Penguins', a), home: T('29', 'Blue Jackets', h) });
const run = (...steps) => {
  let snap, events;
  steps.forEach(([g, at]) => { ({ snap, events } = HP.fx.changes(snap, g, at)); });
  return events;
};

describe('what counts as a score', () => {
  it('only records a game the first time it is seen', () => {
    expect(run([game('in', 3, 2), 0])).toEqual([]);
  });
  it('reports a goal, and one scored as the game starts', () => {
    expect(run([game('in', 1, 2), 0], [game('in', 1, 3), 30000])).toEqual([{ type: 'score', side: 'home', points: 1 }]);
    expect(run([game('pre', null, null), 0], [game('in', 1, 0), 30000])).toEqual([{ type: 'score', side: 'away', points: 1 }]);
  });
  it('ignores old news and a score the feed took back and gave again', () => {
    expect(run([game('in', 1, 2), 0], [game('in', 1, 3), 10 * 60000])).toEqual([]);
    expect(run([game('in', 1, 3), 0], [game('in', 1, 2), 30000], [game('in', 1, 3), 60000])).toEqual([]);
    expect(run([game('in', 1, 3), 0], [game('in', 1, 2), 30000], [game('in', 1, 4), 60000])).toHaveLength(1);
  });
  it('reports lead changes at most every two minutes', () => {
    const steps = [[game('in', 1, 2), 0], [game('in', 3, 2), 30000], [game('in', 3, 4), 60000]];
    expect(run(...steps).map((e) => e.type)).toEqual(['score', 'lead']); // the other team's first
    expect(run(...steps, [game('in', 5, 4), 90000]).map((e) => e.type)).toEqual(['score']);
  });
  it('reports the winning goal and the win together, and lead changes', () => {
    expect(run([game('in', 2, 2), 0], [game('post', 2, 3), 30000]).map((e) => e.type)).toEqual(['score', 'win']);
    expect(run([game('in', 1, 2), 0], [game('in', 3, 2), 30000]).map((e) => e.type)).toEqual(['score', 'lead']);
    expect(run([game('post', 2, 3), 0], [game('post', 2, 3), 30000])).toEqual([]);
  });
});

describe('what each score looks like', () => {
  it('names the play by sport', () => {
    expect([HP.fx.headline('hockey', 1), HP.fx.headline('football', 6), HP.fx.headline('football', 3), HP.fx.headline('football', 1), HP.fx.headline('baseball', 3), HP.fx.headline('basketball', 3)])
      .toEqual(['GOAL!', 'TOUCHDOWN!', 'FIELD GOAL!', null, '3 RUNS!', null]);
  });
  const goal = (side, favs) => HP.fx.celebration({ type: 'score', side, points: 1 }, game('in', 2, 3), HP.leagues.nhl, (id) => favs.includes(id));
  it('is big for your team, small for others and quiet against you', () => {
    expect(goal('home', ['29']).level).toBe('big');
    expect(goal('home', []).level).toBe('small');
    expect(goal('away', ['29']).level).toBe('against');
  });
  it('fires the cannon for Blue Jackets goals, except against your team', () => {
    expect(goal('home', []).cannon).toBe(true);
    expect(goal('home', ['16']).cannon).toBe(false);
    expect(goal('away', ['29']).cannon).toBe(false);
  });
  it('celebrates a win, and a late basketball lead, only for your team', () => {
    const win = (favs) => HP.fx.celebration({ type: 'win', side: 'home' }, game('post', 2, 3), HP.leagues.nhl, (id) => favs.includes(id));
    expect(win(['29']).title).toBe('BLUE JACKETS WIN!');
    expect(win([])).toBeNull();
    const lead = (period) => HP.fx.celebration({ type: 'lead', side: 'home' }, { ...game('in', 90, 91), league: 'nba', period }, HP.leagues.nba, () => true);
    expect(lead(4).title).toBe('TAKE THE LEAD!');
    expect(lead(2)).toBeNull();
    const college = (clock) => HP.fx.celebration({ type: 'lead', side: 'home' }, { ...game('in', 60, 61), league: 'ncaam', period: 2, clock }, HP.leagues.ncaam, () => true);
    expect(college('18:40')).toBeNull();
    expect(college('3:05').title).toBe('TAKE THE LEAD!');
    expect(college('42.0').title).toBe('TAKE THE LEAD!');
  });
});

describe('the settings', () => {
  it('start with celebrations on and sound off, and reject junk', () => {
    expect(HP.settings.get()).toMatchObject({ celebrate: true, celebrateFavsOnly: false, celebrateSound: false });
    HP.settings.set({ celebrate: 'no', celebrateSound: 1 });
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject({ celebrate: true, celebrateSound: false });
  });
});
