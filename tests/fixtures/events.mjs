/* Fake ESPN golf, tennis, UFC and NASCAR answers for tests, shaped like the real feeds, around the fake world's NOW
   (Thu Jan 15 2026, 8:30 PM Eastern): a golf tournament in its second round, tennis matches in progress, a UFC card two days
   out with last month's behind it, and a NASCAR season that has ended with the next one's first race a month away. */
const status = (state, shortDetail = '', period = 0, displayClock = '') => ({ period, displayClock, type: { state, name: state === 'post' ? 'STATUS_FINAL' : state === 'in' ? 'STATUS_IN_PROGRESS' : 'STATUS_SCHEDULED', shortDetail } });
const athlete = (displayName, country) => ({ displayName, flag: country ? { alt: country, href: `https://a.espncdn.com/i/teamlogos/countries/500/${country.slice(0, 3).toLowerCase()}.png` } : undefined });
const called = { type: { state: 'pre', name: 'STATUS_CANCELED' } };

/* ---------- golf ---------- */
const holes = (n) => Array.from({ length: n }, (_, i) => ({ period: i + 1, value: 4 }));
/** rounds: [[strokes, to par, holes played]] */
const golfer = (order, name, score, rounds) => ({ id: String(100 + order), order, athlete: athlete(name, 'USA'), score, linescores: rounds.map(([value, displayValue, n = 18], i) => ({ period: i + 1, value, displayValue, linescores: holes(n) })) });
const tournament = (id, name, date, endDate, state, round, competitors, tv = 'Golf Chnl') => ({
  id, name, date, endDate, status: status(state, state === 'post' ? 'Final' : state === 'in' ? 'Round 2' : 'Scheduled', round),
  competitions: [{ broadcast: tv, status: status(state, '', round), competitors }],
});
export const golfLive = () => tournament('g2', 'Sony Open in Hawaii', '2026-01-15T05:00Z', '2026-01-18T05:00Z', 'in', 2, [
  golfer(1, 'Scottie Scheffler', '-9', [[63, '-7'], [33, '-2', 9]]),
  golfer(2, 'Rory McIlroy', '-7', [[65, '-5'], [68, '-2']]),
  golfer(3, 'Collin Morikawa', '-7', [[63, '-7'], [0, '-', 0]]),
  golfer(4, 'Keegan Bradley', '+2', [[72, '+2']]),
]);
/** A finished tournament with a playoff and a missed cut. */
export const golfFinal = () => tournament('g1', 'The Sentry', '2026-01-08T05:00Z', '2026-01-11T05:00Z', 'post', 4, [
  golfer(1, 'Hideki Matsuyama', '-20', [[68, '-5'], [68, '-5'], [68, '-5'], [68, '-5']]),
  golfer(2, 'Tom Kim', '-20', [[68, '-5'], [68, '-5'], [68, '-5'], [68, '-5']]),
  golfer(3, 'Sungjae Im', '-12', [[70, '-3'], [70, '-3'], [70, '-3'], [70, '-3']]),
  golfer(4, 'Max Homa', '+4', [[75, '+2'], [75, '+2'], [0, '-', 0]]),
]);
const golfNext = (id, name, day) => tournament(id, name, `2026-01-${day}T05:00Z`, `2026-01-${day + 3}T05:00Z`, 'pre', 0, [], 'NBC');

/* ---------- tennis ---------- */
const side = (order, name, country, winner, sets = []) => ({ id: name ? String(200 + order) : undefined, order, winner, athlete: athlete(name, country), linescores: sets.map(([value, won, tiebreak]) => Object.assign({ value, winner: won }, tiebreak === undefined ? {} : { tiebreak })) });
const match = (id, date, state, round, detail, a, b) => ({ id, date, status: status(state, detail), round: { displayName: round }, venue: { court: 'Rod Laver Arena' }, competitors: [b, a] });
function tennisOpen() {
  const draw = (slug, names) => {
    const [a, b, c, d, e, f] = names;
    return {
      grouping: { slug },
      competitions: [
        match(`${slug}-1`, '2026-01-15T23:00Z', 'post', 'Round 1', 'Final', side(1, a, 'Italy', true, [[7, true, 7], [6, true]]), side(2, b, 'Spain', false, [[6, false, 4], [3, false]])),
        match(`${slug}-2`, '2026-01-16T01:00Z', 'in', 'Round 1', '2nd Set', side(1, c, 'USA', false, [[6, true], [2, false]]), side(2, d, 'France', false, [[4, false], [3, false]])),
        match(`${slug}-3`, '2026-01-16T05:00Z', 'pre', 'Round 2', '', side(1, e, 'Germany', false), side(2, f, '', false)),
        match(`${slug}-4`, '2026-01-16T07:00Z', 'pre', 'Round 2', '', side(1, 'TBD', '', false), side(2, 'TBD', '', false)),
      ],
    };
  };
  return {
    id: 't1', name: 'Australian Open', date: '2026-01-12T05:00Z', endDate: '2026-02-01T05:00Z', status: status('post'), competitions: undefined, venue: { displayName: 'Melbourne' },
    groupings: [
      draw('mens-singles', ['Jannik Sinner', 'Carlos Alcaraz', 'Taylor Fritz', 'Arthur Fils', 'Alexander Zverev', 'Casper Ruud']),
      draw('womens-singles', ['Aryna Sabalenka', 'Iga Swiatek', 'Coco Gauff', 'Diane Parry', 'Elena Rybakina', 'Naomi Osaka']),
    ],
  };
}

/* ---------- UFC ---------- */
const fighter = (order, name, record, winner = false) => ({ id: String(300 + order), order, winner, athlete: athlete(name, 'Brazil'), records: [{ summary: record }] });
const bout = (state, weight, a, b, how, period = 0, clock = '') => ({ type: { abbreviation: weight }, status: status(state, '', period, clock), competitors: [a, b], details: how ? [{ type: { text: 'Fight Over' } }, { type: { text: `Unofficial Winner ${how}` } }] : [] });
const ufcCard = (id, name, date, competitions, state) => ({ id, name, date, status: status(state, state === 'post' ? 'Final' : 'Scheduled'), competitions: competitions.map((c, i) => (i ? c : Object.assign({ broadcast: 'Paramount+', venue: { fullName: 'T-Mobile Arena', address: { city: 'Las Vegas', state: 'NV' } } }, c))) });
export const ufcNext = () => ufcCard('u2', 'UFC Fight Night: Alpha vs. Bravo', '2026-01-17T22:00Z', [
  bout('pre', 'Lightweight', fighter(1, 'Early Fighter', '8-1-0'), fighter(2, 'Other Fighter', '9-2-0')),
  bout('pre', 'Middleweight', fighter(1, 'Alpha Main', '20-1-0'), fighter(2, 'Bravo Main', '18-3-0')),
], 'pre');
export const ufcLast = () => ufcCard('u1', 'UFC 324: Delta vs. Echo', '2025-12-13T23:00Z', [
  bout('post', 'Flyweight', fighter(1, 'Quick Finish', '10-0-0', true), fighter(2, 'Caught Early', '7-2-0'), 'Kotko', 1, '0:58'),
  bout('post', 'Bantamweight', fighter(1, 'Arm Bar', '12-1-0', true), fighter(2, 'Tapped Out', '11-4-0'), 'Submission', 2, '1:36'),
  bout('post', 'Featherweight', fighter(1, 'Delta Champ', '25-2-0', true), fighter(2, 'Echo Challenger', '21-4-0'), 'Decision', 5, '5:00'),
], 'post');

/* ---------- NASCAR ---------- */
const race = (id, name, date, state, drivers, tv = 'FOX') => ({ id, name, date, status: status(state, state === 'post' ? 'Final' : 'Scheduled'), competitions: [{ broadcast: tv, status: status(state), competitors: drivers.map((n, i) => ({ id: String(400 + i), order: i + 1, athlete: athlete(n) })) }] });
export const nascarLast = () => race('n1', 'NASCAR Cup Series at Phoenix', '2025-11-02T20:00Z', 'post', ['Ryan Blaney', 'Kyle Larson', 'William Byron'], 'NBC');
const nascarStandings = () => ({
  children: [{ standings: { season: 2025, entries: [['403', 'Christopher Bell', 2, 2452, 1], ['401', 'Kyle Larson', 1, 2501, 3]].map(([id, displayName, rank, points, wins]) => ({ athlete: { id, displayName }, stats: [{ name: 'rank', value: rank }, { name: 'championshipPts', value: points }, { name: 'wins', value: wins }] })) } }],
});

/** Headlines: one of the tour's own, one both tours carry, and one with no link. */
const headlines = (league) => {
  const story = (headline, slug, published) => ({ type: 'Story', headline, description: `${headline}, in full.`, published, images: [{ url: 'https://a.espncdn.com/photo/2026/0115/story.jpg' }], links: { web: { href: `https://www.espn.com/story/_/id/${slug}` } } });
  return { articles: [story(`${league} headline`, league, '2026-01-15T20:00:00Z'), story('A story both tours carry', 'shared', '2026-01-14T20:00:00Z'), { headline: 'No link', published: '2026-01-15T00:00:00Z' }] };
};

/** Events of `all` that fall within ?dates=YYYYMMDD-YYYYMMDD; with no dates, ESPN sends what is on or next. */
function board(dates, all, current) {
  if (!dates) return { events: current };
  const [from, to = from] = dates.split('-');
  return { events: all.filter((e) => { const d = e.date.slice(0, 10).replace(/-/g, ''); return d >= from && d <= to; }) };
}

/** The answer for one of these sports' addresses, or null if the address is not one of them. */
export function eventsRespond(url) {
  const news = url.pathname.match(/^\/apis\/site\/v2\/sports\/(golf|tennis|mma|racing)\/([a-z-]+)\/news$/);
  if (news && news[2] !== 'f1') return headlines(news[2]);
  const m = url.pathname.match(/^\/apis(?:\/site)?\/v2\/sports\/(golf|tennis|mma|racing)\/([a-z-]+)\/(scoreboard|standings)$/);
  if (!m || m[2] === 'f1') return null;
  const [, sport, league, kind] = m, dates = url.searchParams.get('dates') || '';
  if (sport === 'golf') {
    if (league === 'lpga') return board(dates, [golfNext('l2', 'Hilton Grand Vacations Tournament of Champions', 29)], [golfNext('l2', 'Hilton Grand Vacations Tournament of Champions', 29)]);
    return board(dates, [golfFinal(), golfLive(), golfNext('g3', 'The American Express', 22), Object.assign(golfNext('g4', 'Called Off Classic', 25), { status: called })], [golfLive()]);
  }
  if (sport === 'tennis') return { events: [tennisOpen()] };
  if (sport === 'mma') return board(dates, [ufcLast(), ufcNext()], [ufcNext()]);
  if (kind === 'standings') return nascarStandings();
  return board(dates, [nascarLast(), race('n2', 'Daytona 500', '2026-02-15T19:30Z', 'pre', [])], [race('n2', 'Daytona 500', '2026-02-15T19:30Z', 'pre', [])]);
}
