import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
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
  it('does not count a shootout winner as another goal', () => {
    expect(run([game('in', 2, 2), 0], [{ ...game('post', 2, 3), status: 'Final/SO' }, 30000]).map((e) => e.type)).toEqual(['win']);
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
      .toEqual(['GOAL!', 'TOUCHDOWN!', 'FIELD GOAL!', 'EXTRA POINT!', '3 RUNS!', null]);
  });
  it('names it after the play when the play by play has it', () => {
    const play = (type, kind = '', text = '') => ({ type, kind, text });
    const football = (points, p) => HP.fx.headline('football', points, p);
    expect(football(2, play('Safety', 'safety'))).toBe('SAFETY!');
    expect(football(2, play('Passing Touchdown', 'touchdown'))).toBe('2-PT CONVERSION!');
    expect(football(2)).toBe('2 POINTS!'); // could be either
    expect(football(10, play('Field Goal Good', 'field-goal'))).toBe('FIELD GOAL!'); // several at once: the latest
    expect(football(10)).toBeNull();
    expect(HP.fx.headline('soccer', 1, play('Own Goal'))).toBe('OWN GOAL!');
    expect(HP.fx.headline('soccer', 1, play('Penalty - Scored'))).toBe('PENALTY GOAL!');
    expect(HP.fx.headline('soccer', 1, play('Goal - Header'))).toBe('GOOOAL!');
    expect(HP.fx.headline('baseball', 2, play('Play Result', '', 'Bichette homered to left.'))).toBe('HOME RUN!');
    expect(HP.fx.headline('baseball', 4, { ...play('Play Result', '', 'Harper homered to right.'), runs: 4 })).toBe('GRAND SLAM!');
    expect(HP.fx.headline('baseball', 4, { ...play('Play Result', '', 'Harper homered to right.'), runs: 3 })).toBe('HOME RUN!'); // a single before it
    expect(football(10, play('', 'constructor'))).toBeNull();
    expect(HP.fx.headline('baseball', 1, play('Play Result', '', 'Bohm singled, Harper scored.'))).toBe('RUN SCORES!');
  });
  it('finds the play behind a score, unless the play by play is behind the scoreboard', () => {
    const goal = (teamId, home, wall = 1) => ({ scoring: true, teamId, away: 1, home, wall });
    const g = game('in', 1, 3), ev = { type: 'score', side: 'home', points: 1 };
    expect(HP.fx.playBehind([goal('29', 2), goal('29', 3, 2)], 'hockey', ev, g).wall).toBe(2);
    expect(HP.fx.playBehind([goal('29', 2)], 'hockey', ev, g)).toBeNull();
    expect(HP.fx.playBehind([goal('16', 0)], 'hockey', ev, g)).toBeNull();
    expect(HP.fx.playBehind([goal('29', 0), goal('29', 0)], 'soccer', ev, g)).toBeNull(); // two of three goals listed
    expect(HP.fx.playBehind([goal('29', 0), goal('29', 0), goal('29', 0)], 'soccer', ev, g)).not.toBeNull();
    expect(HP.fx.playBehind([goal('29', 3, 2), goal('29', 4, 9)], 'hockey', ev, g).wall).toBe(2); // not one still to come
    expect(HP.fx.playBehind([goal('29', 1), goal('29', 3)], 'hockey', ev, g).runs).toBe(2);
    const win = { type: 'win', side: 'home' };
    expect(HP.fx.playBehind([{ type: 'Substitution', wall: 1 }, { type: 'End Game', wall: 5 }], 'soccer', win, g).wall).toBe(5);
    expect(HP.fx.playBehind([{ type: 'Substitution', wall: 1 }], 'soccer', win, g)).toBeNull(); // an old last event says nothing about the end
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

describe('hockey power plays', () => {
  const pen = (id, teamId, o = {}) => ({ id, teamId, period: 2, clock: '4:15', type: 'Tripping', minutes: 2, text: 'Severson Tripping', scoring: false, ...o });
  const ids = ['16', '29'];
  const find = (plays, seen = []) => HP.fx.powerPlays(plays, new Set(seen), ids);
  it('gives the extra skater to the other side, once', () => {
    expect(find([pen('1', '29')])).toEqual([{ teamId: '16', minutes: 2, text: 'Severson Tripping' }]);
    expect(find([pen('1', '29')], ['1'])).toEqual([]);
  });
  it('ignores matching penalties, misconducts, penalty shots and ones already scored on', () => {
    expect(find([pen('1', '29', { minutes: 5 }), pen('2', '16', { minutes: 5 })])).toEqual([]);
    expect(find([pen('1', '29', { minutes: 10 })])).toEqual([]);
    expect(find([pen('1', '29', { type: 'Penalty Shot Infraction' })])).toEqual([]);
    expect(find([pen('1', '29'), pen('2', '16', { minutes: 0, scoring: true, clock: '5:00' })])).toEqual([]);
  });
  it('allows for penalties already being served and for majors that outlast a goal', () => {
    expect(find([pen('1', '16', { clock: '3:00' }), pen('2', '29')], ['1'])).toEqual([]); // four on four
    expect(find([pen('1', '29', { minutes: 5 }), pen('2', '16', { minutes: 0, scoring: true, clock: '5:00' })])).toHaveLength(1);
    expect(find([pen('1', '29', { clock: '1:00' }), pen('2', '16', { minutes: 0, clock: '9:00' })])).toEqual([]); // long over
  });
  it('offsets a double minor against a minor, and leaves matching ones alone when a goal is scored', () => {
    expect(find([pen('1', '29', { minutes: 4 }), pen('2', '16')])).toEqual([{ teamId: '16', minutes: 4, text: 'Severson Tripping' }]);
    const plays = [pen('1', '29', { clock: '1:40' }), pen('2', '16', { clock: '1:40' }), pen('3', '16', { clock: '1:50' }),
      pen('4', '29', { minutes: 0, scoring: true, clock: '2:30' }), pen('5', '29', { clock: '3:45' })];
    expect(find(plays, ['1', '2', '3'])).toEqual([{ teamId: '16', minutes: 2, text: 'Severson Tripping' }]);
  });
  it('labels a goal by how many skaters were out', () => {
    const goal = { teamId: '29', scoring: true, away: 1, home: 3, strength: 'power-play' };
    expect(HP.fx.goalStrength([goal], '29', 1, 3)).toBe('Power play goal');
    expect(HP.fx.goalStrength([{ ...goal, strength: 'short-handed' }], '29', 1, 3)).toBe('Shorthanded goal');
    expect(HP.fx.goalStrength([goal], '29', 1, 4)).toBe(''); // the play by play hasn't caught up
  });
});

describe('which game a celebration opens', () => {
  const ev = { type: 'score', side: 'home', points: 1 };
  it('remembers its game, and has none for a made-up one', () => {
    expect(HP.fx.celebration(ev, game('in', 2, 3), HP.leagues.nhl, () => true).game).toEqual({ lg: 'nhl', id: '1' });
    expect(HP.fx.celebration(ev, { ...game('in', 2, 3), id: undefined }, HP.leagues.nhl, () => true).game).toBeNull();
  });
});

describe('the settings', () => {
  it('start with celebrations on, and reject junk', () => {
    const start = { celebrate: true, celebrateFavsOnly: false, celebrateTeams: 'all', celebrateMine: 'full', celebrateOthers: 'banner' };
    expect(HP.settings.get()).toMatchObject(start);
    HP.settings.set({ celebrate: 'no', celebrateFavsOnly: 1, celebrateTeams: 'some', celebrateMine: true, celebrateOthers: 'off' });
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject(start);
    const chosen = { celebrateTeams: 'mine', celebrateMine: 'banner', celebrateOthers: 'full' };
    HP.settings.set(chosen);
    HP.settings.sanitize();
    expect(HP.settings.get()).toMatchObject(chosen);
  });
});

describe('the plays of a live game', () => {
  const summary = (body) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => body })));
  afterEach(() => vi.unstubAllGlobals());
  it('takes a football score\'s team and kind from the scoring list, and its time from the play', async () => {
    summary({
      drives: { previous: [{ plays: [{ id: '1', type: { text: 'Safety' }, wallclock: '2026-01-15T20:00:00Z' }] }] },
      scoringPlays: [{ id: '1', team: { id: '4' }, scoringType: { name: 'safety' }, awayScore: 2, homeScore: 0 }],
    });
    expect((await HP.leagues.nfl.livePlays('1'))[0]).toMatchObject({ teamId: '4', scoring: true, kind: 'safety', away: 2, wall: Date.parse('2026-01-15T20:00:00Z') });
  });
  it('reads soccer\'s key events', async () => {
    summary({ keyEvents: [{ id: '7', type: { text: 'Own Goal' }, team: { id: '362' }, scoringPlay: true }] });
    expect((await HP.leagues.epl.livePlays('2'))[0]).toMatchObject({ teamId: '362', type: 'Own Goal', scoring: true, wall: 0 });
  });
});

describe('a soccer match won in extra time', () => {
  it('takes the end of extra time as the winning moment, not the end of the ninety minutes', () => {
    const plays = [{ type: 'End Regular Time', wall: 1 }, { type: 'End Extra Time', wall: 9 }];
    expect(HP.fx.playBehind(plays, 'soccer', { type: 'win', side: 'home' }, game('post', 1, 2)).wall).toBe(9);
  });
});
