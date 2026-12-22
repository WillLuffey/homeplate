/* Fake MLB Stats API answers for tests, shaped like the real service's JSON. No test talks to the real service. */
export const MLB_API = /^https:\/\/statsapi\.mlb\.com\//;

const HIT = (x, y, event, eventType, who, ev, la, dist) => ({ about: { isTopInning: false }, result: { event, eventType }, matchup: { batter: { fullName: who } }, playEvents: [{ pitchData: {} }, { hitData: { launchSpeed: ev, launchAngle: la, totalDistance: dist, coordinates: { coordX: x, coordY: y } } }] });
const AWAY = (...a) => { const p = HIT(...a); p.about.isTopInning = true; return p; };

export function mlbRespond(rawUrl) {
  const u = new URL(rawUrl);
  if (u.pathname.endsWith('/stats')) {
    const pitching = u.searchParams.get('group') === 'pitching';
    const names = pitching ? ['Ace Pitcher', 'Second Starter', 'Third Starter', 'Fourth Starter', 'Closer Guy'] : ['Slugger One', 'Slugger Two', 'Slugger Three', 'Slugger Four', 'Slugger Five'];
    const splits = names.map((name, i) => ({ season: u.searchParams.get('season'), stat: pitching ? { war: 7.2 - i, fip: 2.1 + i / 10 } : { war: 9.8 - i, wRcPlus: 160 - i * 3 }, team: { id: 147, name: 'New York Yankees' }, player: { id: 1000 + i, fullName: name } }));
    return { status: 200, body: { stats: [{ splits }] } };
  }
  if (u.pathname.endsWith('/schedule')) {
    return { status: 200, body: { dates: [{ games: [{ gamePk: 777001, gameDate: '2026-02-20T19:05:00Z', teams: { away: { team: { name: 'Boston Red Sox' } }, home: { team: { name: 'New York Yankees' } } } }] }] } };
  }
  if (/\/game\/777001\/feed\/live$/.test(u.pathname)) {
    return { status: 200, body: { liveData: { plays: { allPlays: [
      AWAY(100, 150, 'Single', 'single', 'Red Sox Hitter', 98.2, 12, 210),
      AWAY(60, 110, 'Home Run', 'home_run', 'Red Sox Slugger', 104.1, 28, 402),
      AWAY(130, 170, 'Groundout', 'field_out', 'Red Sox Grounder', 80.5, -8, 40),
      HIT(150, 120, 'Double', 'double', 'Yankee Hitter', 101.7, 18, 330),
      HIT(125, 90, 'Flyout', 'field_out', 'Yankee Flyer', 90.1, 35, 300),
      { about: { isTopInning: false }, result: { event: 'Strikeout', eventType: 'strikeout' }, matchup: { batter: { fullName: 'Whiff' } }, playEvents: [{ pitchData: {} }] },
    ] } } } };
  }
  return { status: 404, body: {} };
}
