/* Fake Jolpica F1 answers for tests, shaped like the real service's JSON (Ergast format). No test talks to the real service.
   The calendar's next race is the Australian Grand Prix, after the fake world's NOW (Thu Jan 15 2026). */
export const JOLPICA_API = /^https:\/\/api\.jolpi\.ca\/ergast\/f1\//;

const RACES = [
  { season: '2026', round: '1', raceName: 'Australian Grand Prix', Circuit: { circuitName: 'Albert Park Circuit', Location: { locality: 'Melbourne', country: 'Australia' } }, date: '2026-03-08', time: '04:00:00Z', FirstPractice: { date: '2026-03-06', time: '01:30:00Z' }, Qualifying: { date: '2026-03-07', time: '05:00:00Z' } },
  { season: '2026', round: '2', raceName: 'Chinese Grand Prix', Circuit: { circuitName: 'Shanghai International Circuit', Location: { locality: 'Shanghai', country: 'China' } }, date: '2026-03-15', time: '07:00:00Z' },
];
const DRIVER = (id, code, given, family) => ({ driverId: id, code, givenName: given, familyName: family });

export function jolpicaRespond(rawUrl) {
  const p = new URL(rawUrl).pathname.replace('/ergast/f1/current', '');
  if (p === '.json') return { status: 200, body: { MRData: { RaceTable: { season: '2026', Races: RACES } } } };
  if (p === '/driverStandings.json') return { status: 200, body: { MRData: { StandingsTable: { StandingsLists: [{ DriverStandings: [
    { position: '1', points: '442', wins: '10', Driver: DRIVER('antonelli', 'ANT', 'Andrea Kimi', 'Antonelli'), Constructors: [{ name: 'Mercedes' }] },
    { position: '2', points: '341', wins: '5', Driver: DRIVER('max_verstappen', 'VER', 'Max', 'Verstappen'), Constructors: [{ name: 'Red Bull' }] },
  ] }] } } } };
  if (p === '/constructorStandings.json') return { status: 200, body: { MRData: { StandingsTable: { StandingsLists: [{ ConstructorStandings: [
    { position: '1', points: '736', wins: '13', Constructor: { name: 'Mercedes' } }, { position: '2', points: '545', wins: '2', Constructor: { name: 'Ferrari' } },
  ] }] } } } };
  if (p === '/last/results.json') return { status: 200, body: { MRData: { RaceTable: { Races: [{ season: '2025', round: '24', raceName: 'Abu Dhabi Grand Prix', date: '2025-12-07', time: '13:00:00Z', Circuit: { circuitName: 'Yas Marina Circuit' }, Results: [
    { position: '1', points: '25', grid: '4', Driver: DRIVER('max_verstappen', 'VER', 'Max', 'Verstappen'), Constructor: { name: 'Red Bull' }, Time: { time: '1:27:36.635' } },
    { position: '2', points: '18', grid: '1', Driver: DRIVER('piastri', 'PIA', 'Oscar', 'Piastri'), Constructor: { name: 'McLaren' }, status: 'Finished' },
  ] }] } } } };
  return { status: 404, body: {} };
}
