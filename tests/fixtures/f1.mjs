/* Fake ESPN Formula 1 answers for tests, shaped like the real racing feeds. The calendar's next race is the Saudi
   Arabian Grand Prix, after the fake world's NOW (Thu Jan 15 2026); the first three have results. */
const athlete = (id, code, name) => ({ id, abbreviation: code, displayName: name });
const ANT = athlete('1', 'ANT', 'Kimi Antonelli');
const VER = athlete('2', 'VER', 'Max Verstappen');
const PIA = athlete('3', 'PIA', 'Oscar Piastri');
const order = (drivers) => drivers.map((d, i) => ({ id: d.id, order: i + 1, athlete: { displayName: d.displayName } }));
const comp = (type, date, state, drivers) => ({ type: { abbreviation: type }, date, status: { type: { state } }, competitors: order(drivers) });

function event(id, name, day, city, country, circuit, grid, finish, status = 'STATUS_FINAL') {
  const state = finish.length ? 'post' : 'pre';
  return {
    id,
    name,
    date: `${day(-2)}T01:30Z`,
    endDate: `${day(0)}T06:00Z`,
    status: { type: { name: status } },
    circuit: { fullName: circuit, address: { city, country } },
    competitions: [comp('FP1', `${day(-2)}T01:30Z`, state, []), comp('Qual', `${day(-1)}T05:00Z`, state, grid), comp('Race', `${day(0)}T04:00Z`, state, finish)],
  };
}
const on = (month, date) => (offset) => `2026-${month}-${String(date + offset).padStart(2, '0')}`;

export function f1Scoreboard() {
  return {
    leagues: [{ season: { year: 2026 } }],
    events: [
      event('101', 'Australian Grand Prix', on('01', 4), 'Melbourne', 'Australia', 'Albert Park Circuit', [VER, ANT, PIA], [ANT, VER, PIA]),
      event('102', 'Chinese Grand Prix', on('01', 8), 'Shanghai', 'China', 'Shanghai International Circuit', [ANT, VER, PIA], [VER, ANT, PIA]),
      event('103', 'Japanese Grand Prix', on('01', 12), 'Suzuka', 'Japan', 'Suzuka Circuit', [ANT, PIA, VER], [ANT, VER, PIA]),
      event('104', 'Bahrain Grand Prix', on('02', 8), 'Sakhir', 'Bahrain', 'Bahrain International Circuit', [], [], 'STATUS_CANCELED'),
      event('105', 'Saudi Arabian Grand Prix', on('03', 8), 'Jeddah', 'Saudi Arabia', 'Jeddah Corniche Circuit', [], [], 'STATUS_SCHEDULED'),
    ],
  };
}

export function f1Standings() {
  const gp = (points) => points.map((value, i) => ({ id: String(101 + i), played: true, value })).concat({ id: '104', played: false, value: 0 });
  const driver = (rank, who, points) => ({ athlete: who, stats: [{ name: 'rank', value: rank }, { name: 'championshipPts', value: points.reduce((a, b) => a + b, 0) }, ...gp(points)] });
  const team = (rank, name, points) => ({ team: { displayName: name }, stats: [{ name: 'rank', value: rank }, { name: 'points', value: points }] });
  return {
    seasons: [{ year: 2026 }],
    children: [
      { name: 'Driver Standings', standings: { entries: [driver(1, ANT, [25, 18, 25]), driver(2, VER, [18, 25, 15]), driver(3, PIA, [15, 12, 18])] } },
      { name: 'Constructor Standings', standings: { entries: [team(1, 'Mercedes', 736), team(2, 'Ferrari', 545)] } },
    ],
  };
}
