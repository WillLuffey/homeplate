/* What HomePlate needs from each ESPN feed: the fields js/leagues/espn.js reads and cannot do
   without. Both suites use this file:

     - tests/contract/replay.test.mjs checks the recorded responses (offline, on every pull request),
     - tests/espn/feeds.test.mjs checks today's live responses (daily), so ESPN renaming or
       dropping a field fails with a line saying which field of which feed.

   A path is dot-separated. `[]` means every item of a list, `[0]` the first. Lists that are
   empty (an off-season scoreboard) pass: only items that exist are checked. A trailing
   `:type` (string, number, array, object, boolean) also checks the type; without one the
   value only has to be present. Fields the adapters treat as optional are left out on
   purpose: add a path here only when the app breaks or shows wrong data without it. */

const EVENT = 'events[]';
const COMP = `${EVENT}.competitions[0]`;
const EVENT_PATHS = [
  ['events:array', 'the list of games'],
  [`${EVENT}.id`, 'a game id'],
  [`${EVENT}.date:string`, 'the start time'],
  [`${COMP}.competitors:array`, 'the two teams'],
  [`${COMP}.competitors[].homeAway:string`, 'which team is home'],
  [`${COMP}.competitors[].team.id`, 'a team id'],
  [`${COMP}.status.type.state:string`, 'pre, in or post'],
  [`${COMP}.status.type.name:string`, 'postponed and canceled games'],
];

const LEADER_ROW = 'leaders.categories[].leaders[]';

export const SHAPES = {
  /** One day of games: /scoreboard?dates= */
  scoreboard: EVENT_PATHS,
  /** One team's season: /teams/:id/schedule */
  schedule: EVENT_PATHS,
  /** /standings?level=3: a tree whose leaves hold the table rows. Checked by walking it. */
  standings: (body) => {
    const problems = [];
    const rows = [];
    const walk = (n, where) => { if (n && n.standings && Array.isArray(n.standings.entries)) n.standings.entries.forEach((e, i) => rows.push([e, `${where}.standings.entries[${i}]`])); (n && n.children || []).forEach((c, i) => walk(c, `${where}.children[${i}]`)); };
    walk(body, '');
    if (!rows.length) problems.push('no standings.entries anywhere in the tree (the table rows)');
    for (const [e, where] of rows) {
      if (!e.team || e.team.id == null) problems.push(`${where}.team.id is missing (a team id)`);
      else if (!e.team.displayName) problems.push(`${where}.team.displayName is missing (the team's name)`);
      if (!Array.isArray(e.stats) || !e.stats.length) problems.push(`${where}.stats is missing or empty (the table columns)`);
      else if (e.stats.some((s) => !s || (!s.name && !s.type) || (s.displayValue === undefined && s.summary === undefined))) problems.push(`${where}.stats has a stat without a name or type, or without displayValue (a column's value)`);
    }
    return problems;
  },
  news: [
    ['articles:array', 'the list of stories'],
    ['articles[].id', 'a story id'],
    ['articles[].headline:string', 'the headline'],
    ['articles[].published:string', 'when it was published'],
    ['articles[].links.web.href:string', "the story's link (stories without one are dropped)"],
  ],
  /** College polls: /rankings */
  rankings: [
    ['rankings:array', 'the list of polls'],
    ['rankings[].name:string', "the poll's name"],
    ['rankings[].ranks:array', "the poll's rows"],
    ['rankings[].ranks[].current:number', 'a team\'s rank'],
    ['rankings[].ranks[].team.id', 'a team id'],
  ],
  /** /:soccer league/statistics, the top scorers and assisters. */
  statistics: (body) => pathProblems(body, [
    ['stats:array', 'the stat categories'],
    ['stats[].displayName:string', "a category's name"],
    ['stats[].leaders:array', "a category's top players"],
    ['stats[].leaders[].athlete.id', 'a player id'],
    ['stats[].leaders[].athlete.displayName:string', "a player's name"],
    ['stats[].leaders[].value', 'the stat value'],
  ]),
  /** /v3/.../leaders. Soccer (MLS) has no `leaders` at all, and the widget then says there are none, so
      a feed without it passes; a feed with it must have the fields below. */
  leaders: (body) => (body.leaders === undefined ? [] : pathProblems(body, [
    ['leaders.categories:array', 'the stat categories'],
    ['leaders.categories[].name:string', "a category's name"],
    ['leaders.categories[].leaders:array', "a category's top players"],
    [`${LEADER_ROW}.athlete.id`, 'a player id'],
    [`${LEADER_ROW}.athlete.displayName:string`, "a player's name"],
    [`${LEADER_ROW}.displayValue`, 'the stat value'],
  ])),
  /** A team's roster, grouped by position (football, hockey, baseball) or flat (basketball). */
  roster: (body) => {
    const problems = [];
    if (!body || !Array.isArray(body.athletes)) return ['athletes is missing or not a list (the roster)'];
    if (!body.athletes.length) problems.push('athletes is empty (the roster)');
    const check = (a, where) => {
      if (!a || a.id == null) problems.push(`${where}.id is missing (a player id)`);
      if (!a || (!a.displayName && !a.fullName)) problems.push(`${where}.displayName is missing (a player's name)`);
    };
    body.athletes.forEach((g, i) => {
      if (g && Array.isArray(g.items)) g.items.forEach((a, j) => check(a, `athletes[${i}].items[${j}]`));
      else check(g, `athletes[${i}]`);
    });
    return problems;
  },
  /** A player's season line and last game: /athletes/:id/overview */
  player: [
    ['statistics.labels:array', 'the stat column labels'],
    ['statistics.splits:array', 'the season rows'],
    ['statistics.splits[].stats:array', "a season row's values, in the order of the labels"],
    ['statistics.splits[].displayName:string', 'which season row is the regular season'],
  ],
  /** A game's detail: /summary?event= */
  summary: (body) => pathProblems(body, [
    ['header.competitions[0].competitors:array', 'the two teams'],
    ...(body.keyEvents !== undefined ? [['keyEvents:array', 'key events']] : []),
    ...(body.winprobability !== undefined ? [['winprobability:array', 'win probability timeline']] : []),
    ...(body.boxscore !== undefined ? [['boxscore:object', 'box score']] : []),
    ...(body.gameInfo !== undefined ? [['gameInfo:object', 'game info']] : []),
    ...(body.rosters !== undefined ? [['rosters:array', 'lineups']] : []),
    ...(body.lastFiveGames !== undefined ? [['lastFiveGames:array', 'recent form']] : []),
    ...(body.predictor !== undefined ? [['predictor.homeTeam.gameProjection:string', "the home team's chance"], ['predictor.awayTeam.gameProjection:string', "the away team's chance"]] : []),
  ]),
};

const TYPES = {
  string: (v) => typeof v === 'string',
  number: (v) => typeof v === 'number' && Number.isFinite(v),
  array: Array.isArray,
  object: (v) => v !== null && typeof v === 'object' && !Array.isArray(v),
  boolean: (v) => typeof v === 'boolean',
};

/** Every value a path points at, as [value, where]. A step that can't be taken yields [undefined, where]. */
function resolve(root, path) {
  let hits = [[root, '']];
  for (const step of path.split('.')) {
    const m = /^([^[\]]+)?(?:\[(\d*)\])?$/.exec(step);
    const next = [];
    for (const [v, where] of hits) {
      const holder = m[1] ? (v != null && typeof v === 'object' ? v[m[1]] : undefined) : v;
      const here = m[1] ? `${where}${where ? '.' : ''}${m[1]}` : where;
      if (m[2] === undefined) { next.push([holder, here]); continue; }
      if (!Array.isArray(holder)) { next.push([undefined, here]); continue; }
      if (m[2] === '') holder.forEach((x, i) => next.push([x, `${here}[${i}]`]));
      else if (holder.length) next.push([holder[+m[2]], `${here}[${m[2]}]`]);
    }
    hits = next;
  }
  return hits;
}

function pathProblems(body, spec) {
  const out = [];
  const bad = []; // locations already reported: what is under them is not reported again
  for (const [def, why] of spec) {
    const [path, type] = def.split(':');
    const seen = new Set();
    for (const [v, where] of resolve(body, path)) {
      const ok = v !== undefined && v !== null && (!type || TYPES[type](v));
      if (ok) continue;
      // Say it once per field, not once per item: "events[3].id" and "events[4].id" are the same finding.
      const field = where.replace(/\[\d+\]/g, '[]');
      if (seen.has(field) || bad.some((b) => where === b || where.startsWith(`${b}.`) || where.startsWith(`${b}[`))) continue;
      seen.add(field);
      bad.push(where);
      out.push(`${where} is ${v === undefined || v === null ? 'missing' : `a ${Array.isArray(v) ? 'list' : typeof v}, not ${type === 'array' ? 'a list' : `a ${type}`}`} (${why})`);
    }
  }
  return out;
}

/** What is wrong with a response, as short sentences naming the missing field. Empty when it is fine. */
export function shapeProblems(kind, body) {
  const spec = SHAPES[kind];
  if (!spec) throw new Error(`no shape for ${kind}`);
  if (body === null || typeof body !== 'object') return [`the response is not a JSON object (${body === null ? 'null' : typeof body})`];
  return typeof spec === 'function' ? spec(body) : pathProblems(body, spec);
}

/** The same, as one message for a test failure. */
export const describeShape = (feed, kind, body) => {
  const p = shapeProblems(kind, body);
  return p.length ? `ESPN's ${kind} feed changed for ${feed}:\n  - ${p.join('\n  - ')}` : '';
};
