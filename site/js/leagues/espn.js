/* HomePlate: league adapters built on ESPN's public JSON feeds (no key, no
   sign-in, CORS-enabled). One factory covers every sport; each league is a
   small config at the bottom of this file.

   ADDING A LEAGUE: add its teams to tools/build-teams.mjs, rerun it, then add a
   config to LEAGUES below. The UI only uses the normalized objects returned
   here, so it needs no changes.

   Normalized game:
   { id, league, date (ISO), state: 'pre'|'in'|'post'|'postponed', status,
     detail, period, clock, situation, highlight (ESPN clip URL, finished games, or ''), home/away: { id, abbr, name, short, logo,
     score (number|null), record, rank, color, color2, winner, leaders, goalie,
     linescores }, venue, broadcasts, note, odds, link }

   Goals in gameDetail/gameFull (hockey, soccer) add: { scorer, who, tally (this game), season, kind, assists, at, clip }. */
(function (HP) {
  'use strict';

  const MIN = 60 * 1000;
  const LOGO_BASE = 'https://a.espncdn.com/i/teamlogos/';
  const hex = (c, fb) => (/^[0-9a-f]{6}$/i.test(c || '') ? '#' + c.toLowerCase() : fb);

  /* ---------- sport-level defaults ---------- */
  const SPORTS = {
    hockey: {
      periods: 3, periodName: 'P', extraLabels: ['OT'],
      standings: [['GP', 'gamesPlayed'], ['W', 'wins'], ['L', 'losses'], ['OTL', 'otLosses'], ['PTS', 'points'], ['P%', 'pointPct'], ['DIFF', 'pointDifferential']],
      standingsMore: [['GF', 'pointsFor'], ['GA', 'pointsAgainst'], ['Home', 'Home'], ['Away', 'Road'], ['L10', 'Last Ten Games']], // extra columns, shown only in the full-screen Standings view
      sortBy: ['points', 'pointPct', 'regWins'],
      stats: { default: ['GP', 'G', 'A', 'PTS', '+/-'], G: ['GP', 'WINS', 'L', 'GAA', 'SV%'] },
      lastGame: { default: ['G', 'A', 'S', 'TOI/G'], G: ['SA', 'GA', 'SV', 'SV%'] },
      scoring: 'plays',
    },
    football: {
      periods: 4, periodName: 'Q', extraLabels: ['OT'],
      standings: [['W', 'wins'], ['L', 'losses'], ['T', 'ties'], ['PCT', 'winPercent'], ['DIFF', 'pointDifferential'], ['STRK', 'streak']],
      standingsMore: [['PF', 'pointsFor'], ['PA', 'pointsAgainst'], ['Home', 'Home'], ['Away', 'Road'], ['Div', 'vs. Div.'], ['Conf', 'vs. Conf.']], // extra columns, shown only in the full-screen Standings view
      sortBy: ['winPercent', 'wins'],
      stats: { default: [] },
      scoring: 'scoringPlays',
    },
    basketball: {
      periods: 4, periodName: 'Q', extraLabels: ['OT'],
      standings: [['W', 'wins'], ['L', 'losses'], ['PCT', 'winPercent'], ['GB', 'gamesBehind'], ['STRK', 'streak']],
      standingsMore: [['PPG', 'avgPointsFor'], ['OPP', 'avgPointsAgainst'], ['Home', 'Home'], ['Away', 'Road'], ['L10', 'Last Ten Games']], // extra columns, shown only in the full-screen Standings view
      sortBy: ['winPercent', 'wins'],
      stats: { default: ['GP', 'PTS', 'REB', 'AST', 'FG%'] },
      scoring: null, // too many baskets to list; the line score and leaders cover it
    },
    baseball: {
      periods: 9, periodName: '', extraLabels: null, // extra innings keep counting
      standings: [['W', 'wins'], ['L', 'losses'], ['PCT', 'winPercent'], ['GB', 'gamesBehind'], ['STRK', 'streak']],
      standingsMore: [['RS', 'pointsFor'], ['RA', 'pointsAgainst'], ['Home', 'Home'], ['Away', 'Road'], ['L10', 'Last Ten Games']], // extra columns, shown only in the full-screen Standings view
      sortBy: ['winPercent', 'wins'],
      stats: { default: ['AVG', 'HR', 'RBI', 'OPS', 'R'], P: ['W', 'L', 'ERA', 'SO', 'WHIP'], SP: ['W', 'L', 'ERA', 'SO', 'WHIP'], RP: ['SV', 'ERA', 'SO', 'WHIP', 'IP'] },
      scoring: 'scoringPlays',
    },
    lacrosse: {
      periods: 4, periodName: 'Q', extraLabels: ['OT'],
      standings: [['W', 'wins'], ['L', 'losses'], ['PCT', 'winPercent'], ['DIFF', 'pointDifferential']],
      standingsMore: [['GF', 'pointsFor'], ['GA', 'pointsAgainst']], // extra columns, shown only in the full-screen Standings view
      sortBy: ['winPercent', 'wins'],
      stats: { default: [] },
      scoring: null, // ESPN's lacrosse feeds have no play by play
    },
    soccer: {
      periods: 2, periodName: 'H', extraLabels: ['ET'],
      standings: [['GP', 'gamesPlayed'], ['W', 'wins'], ['D', 'ties'], ['L', 'losses'], ['PTS', 'points'], ['GD', 'pointDifferential']],
      standingsMore: [['GF', 'pointsFor'], ['GA', 'pointsAgainst']], // extra columns, shown only in the full-screen Standings view
      sortBy: ['points', 'pointDifferential', 'pointsFor'],
      stats: { default: [] },
      scoring: 'plays',
    },
  };
  const COLLEGE_STANDINGS = [['Overall', 'total'], ['Conf', 'vsconf'], ['STRK', 'streak']];
  const COLLEGE_MORE = [['Home', ['home', 'homerecord']], ['Away', ['road', 'awayrecord']]];

  /* College hockey: ESPN has scores, schedules, polls, rosters and overall records, but no conference records, player or team
     stats, player profiles or game pages of its own. It lists its tables in no useful order, and its win percentage leaves ties
     out, so they are ranked here by overall record. That is not the conference race, so no place in it is quoted. */
  const COLLEGE_HOCKEY = { college: true, liveTtl: 55 * 1000, noLeaders: true, noPlayers: true, noGameLink: true, rankByRecord: true,
    standings: [['Overall', 'total'], ['PCT', 'winPercent']], standingsMore: [] };

  /* Lacrosse: ESPN has scores by quarter, schedules, news and, for the pro leagues, one table (PLL, NLL); for the colleges, polls.
     It has no rosters, player or team stats, play by play or box scores, and no tables for the colleges. */
  const LACROSSE = { sport: 'lacrosse', noLeaders: true, noPlayers: true, noGameLink: true };
  const COLLEGE_LACROSSE = Object.assign({ college: true, liveTtl: 55 * 1000, noStandings: true }, LACROSSE);

  /** ESPN's roster groups that are code names ("injuredReserveOrOut"), as headings. Other leagues send words already ("Centers"). */
  const GROUPS = { offense: 'Offense', defense: 'Defense', specialTeam: 'Special teams', injuredReserveOrOut: 'Injured reserve or out', practiceSquad: 'Practice squad', suspended: 'Suspended' };

  /* Team stats shown on a team page: [label, category, "Own" or "Opponent", stat ("a|b": the first the feed has)].
     The league ranking is worked out here: ESPN leaves many of its own ranks out. */
  const TEAM_STATS = {
    football: [['Points per game', 'passing', 'Own', 'totalPointsPerGame'], ['Points allowed', 'passing', 'Opponent', 'totalPointsPerGame'], ['Pass yards per game', 'passing', 'Own', 'netPassingYardsPerGame|passingYardsPerGame'], ['Pass yards allowed', 'passing', 'Opponent', 'netPassingYardsPerGame|passingYardsPerGame'], ['Rush yards per game', 'rushing', 'Own', 'rushingYardsPerGame'], ['Rush yards allowed', 'rushing', 'Opponent', 'rushingYardsPerGame'], ['3rd down %', 'miscellaneous', 'Own', 'thirdDownConvPct']],
    basketball: [['Points per game', 'offensive', 'Own', 'avgPoints'], ['Points allowed', 'offensive', 'Opponent', 'avgPoints'], ['Field goal %', 'offensive', 'Own', 'fieldGoalPct'], ['3-point %', 'offensive', 'Own', 'threePointFieldGoalPct'], ['Rebounds per game', 'general', 'Own', 'avgRebounds'], ['Assists per game', 'offensive', 'Own', 'avgAssists']],
    hockey: [['Goals per game', 'offensive', 'Own', 'avgGoals'], ['Goals against', 'defensive', 'Own', 'avgGoalsAgainst'], ['Power play %', 'offensive', 'Own', 'powerPlayPct'], ['Penalty kill %', 'defensive', 'Own', 'penaltyKillPct'], ['Save %', 'defensive', 'Own', 'savePct']],
    baseball: [['Runs scored', 'batting', 'Own', 'runs'], ['Home runs', 'batting', 'Own', 'homeRuns'], ['Batting average', 'batting', 'Own', 'avg'], ['On-base %', 'batting', 'Own', 'onBasePct'], ['ERA', 'pitching', 'Own', 'ERA'], ['WHIP', 'pitching', 'Own', 'WHIP'], ['Fielding %', 'fielding', 'Own', 'fieldingPct']],
  };

  const LOWER_IS_BETTER = /^(ERA|WHIP|avgGoalsAgainst)$/; // as is anything an opponent did

  /* ---------- factory ---------- */
  /** HP.cache.wrap with the caller's run (see HP.cache.wrap) first, so every data method can
      take an optional trailing run and pass it along. */
  const wrap = (run, key, ttlMs, loader, persist) => HP.cache.wrap(key, ttlMs, loader, persist, run);

  /* Where ESPN's per-athlete statistics list keeps each stat of the leaders feed, for going past its top 10: "category.stat", then
     how to ask: "c" is a count (every player), "r" a rate (ESPN's qualified players only), "a" a rate where lower is better.
     Only stats whose top 10 matched the leaders feed are listed. College basketball rates do not (ESPN does not qualify them), so only its counts are used. */
  const deepTable = (s) => new Map(s.split(' ').map((x) => { const [name, path, how] = x.split(':'); return [name, { path, how }]; }));
  const DEEP = {
    basketball: deepTable('pointsPerGame:offensive.avgPoints:r assistsPerGame:offensive.avgAssists:r fieldGoalPercentage:offensive.fieldGoalPct:r reboundsPerGame:general.avgRebounds:r stealsPerGame:defensive.avgSteals:r blocksPerGame:defensive.avgBlocks:r FreeThrowPct:offensive.freeThrowPct:r 3PointPct:offensive.threePointFieldGoalPct:r 3PointsMadePerGame:offensive.avgThreePointFieldGoalsMade:r doubleDouble:general.doubleDouble:c minutesPerGame:general.avgMinutes:r foulsPerGame:general.avgFouls:r points:offensive.points:c avgTurnovers:offensive.avgTurnovers:r'),
    hockey: deepTable('goals:offensive.goals:c assists:offensive.assists:c points:offensive.points:c plusMinus:general.plusMinus:c penaltyMinutes:penalties.penaltyMinutes:c wins:general.wins:c shutouts:defensive.shutouts:c savePct:defensive.savePct:r'),
    baseball: deepTable('avg:batting.avg:r homeRuns:batting.homeRuns:c RBIs:batting.RBIs:c runs:batting.runs:c hits:batting.hits:c stolenBases:batting.stolenBases:c OPS:batting.OPS:r onBasePct:batting.onBasePct:r slugAvg:batting.slugAvg:r ERA:pitching.ERA:a WHIP:pitching.WHIP:a wins:pitching.wins:c strikeouts:pitching.strikeouts:c saves:pitching.saves:c holds:pitching.holds:c qualityStarts:pitching.qualityStarts:c'),
    football: deepTable('passingYards:passing.passingYards:c passingTouchdowns:passing.passingTouchdowns:c quarterbackRating:passing.QBRating:r rushingYards:rushing.rushingYards:c rushingTouchdowns:rushing.rushingTouchdowns:c receivingYards:receiving.receivingYards:c receptions:receiving.receptions:c receivingTouchdowns:receiving.receivingTouchdowns:c totalTackles:defensive.totalTackles:c sacks:defensive.sacks:c passesDefended:defensive.passesDefended:c totalPoints:scoring.totalPoints:c totalTouchdowns:scoring.totalTouchdowns:c'),
  };
  const DEEP_PAGE = 25;

  /** A league leader's number as text. For baseball ESPN's display text is the player's whole stat line ("179-567, 42 HR, ..."),
      so the number is written out here. It also rounds basketball shares sent as 0–1 ratios to "0.9", and half sacks up. */
  function leaderText(sport, key, x) {
    const v = x.value, text = String(x.displayValue ?? v ?? '');
    if (typeof v !== 'number' || !Number.isFinite(v)) return text;
    if (sport === 'basketball' && /Pct$|Percentage$/.test(key) && v <= 1) return (v * 100).toFixed(1);
    if (sport === 'football' && key === 'sacks' && v % 1) return v.toFixed(1);
    if (sport !== 'baseball' || !/[ ,]/.test(text)) return text;
    if (/^(avg|OPS|slugAvg|opponentAvg)$|Pct$/.test(key)) return v.toFixed(3).replace(/^0/, '');
    if (/^(ERA|WHIP)$/.test(key)) return v.toFixed(2);
    return String(Math.round(v * 10) / 10);
  }

  /* Soccer leagues without a leaders feed still give each player's season totals on the team roster: [name, key, short, block, stat]. */
  const SOCCER_TEAM_STATS = [['Goals', 'goalsLeaders', 'G', 'offensive', 'totalGoals'], ['Assists', 'assistsLeaders', 'A', 'offensive', 'goalAssists'], ['Shots on goal', 'shotsOnTarget', 'SOG', 'offensive', 'shotsOnTarget'],
    ['Saves', 'saves', 'SV', 'goalKeeping', 'saves'], ['Yellow cards', 'yellowCards', 'YC', 'general', 'yellowCards'], ['Red cards', 'redCards', 'RC', 'general', 'redCards']];
  const SOCCER_GROUPS = { G: 'Goalkeepers', D: 'Defenders', M: 'Midfielders', F: 'Forwards' };

  /** ESPN labels hockey shootout goals "SOG", which everyone reads as shots on goal. */
  const colLabels = (names, labels) => labels.map((l, i) => ((names || [])[i] === 'shootoutGoals' ? 'SO goals' : String(l)));
  /** ESPN's full name for each column of a stat block, for the table's key. */
  const colTitles = (x) => ((x && (x.displayNames || x.descriptions)) || []).map(String);

  /* Full stat tables: which of ESPN's groups get a tab, and the column each starts sorted by. */
  const STAT_GROUPS = {
    baseball: { batting: 'avg', pitching: 'ERA', fielding: 'fieldingPct' },
    basketball: { offensive: 'avgPoints', general: 'avgRebounds', defensive: 'avgSteals' },
    football: { passing: 'passingYards', rushing: 'rushingYards', receiving: 'receivingYards', defensive: 'totalTackles', scoring: 'totalPoints', kicking: 'fieldGoalsMade', punting: 'grossAvgPuntYards', returning: 'kickReturnYards' },
    hockey: { offensive: 'points', defensive: 'savePct', general: 'timeOnIce' },
  };
  /* What the address of a tab says, where ESPN's own name for the group would say something else than the tab does. */
  const STAT_SLUGS = {
    basketball: { offensive: 'offense', general: 'rebounds', defensive: 'defense' },
    football: { defensive: 'defense' },
    hockey: { offensive: 'scoring', defensive: 'goalies', general: 'ice-time' },
  };
  /* Tabs that are gone, and the one that took their columns, so an old address still opens. */
  const STAT_MOVED = { hockey: { penalties: 'offensive' } };
  /* ESPN lists every player in the league in every group, so a sort puts rows of zeros from players who never did that
     thing at the top (skaters above goalies by goals-against average). `only` is ESPN's own filter for who belongs.
     A hockey goalie's games, wins and losses come with the general group, and a defender's interceptions with a group
     of their own, so those tables borrow the columns (`first` ahead of the group's own, `last` after them, `after` each
     behind the column it names). */
  const only = (category) => ({ only: category });
  const STAT_VIEWS = {
    basketball: { offensive: { name: 'Offense' }, general: { name: 'Rebounds & minutes' }, defensive: { name: 'Defense' } },
    football: {
      passing: only('offense:passing'), rushing: only('offense:rushing'), receiving: only('offense:receiving'),
      defensive: { only: 'defense', last: { group: 'defensiveinterceptions', sortAs: 'defensiveInterceptions', keys: ['interceptions', 'interceptionYards', 'interceptionTouchdowns'] }, labels: { interceptionYards: 'INT YDS', interceptionTouchdowns: 'INT TD' } },
      kicking: only('specialTeams:kicking'), punting: only('specialTeams:punting'), returning: only('specialTeams:returning'),
    },
    hockey: {
      offensive: { only: 'skaters', name: 'Scoring', first: { group: 'general', keys: ['games'] },
        after: [{ group: 'general', keys: ['plusMinus'], behind: 'points' }, { group: 'penalties', keys: ['penaltyMinutes'], behind: 'plusMinus' }] },
      defensive: { only: 'goalies', name: 'Goalies', first: { group: 'general', keys: ['games', 'wins', 'losses'] }, labels: { wins: 'W', shootoutShotsAgainst: 'Shootout SA', shootoutSaves: 'Shootout SV', shootoutSavePct: 'Shootout SV%' } },
      general: { only: 'skaters', name: 'Ice time', hide: ['plusMinus', 'wins', 'losses'] },
    },
  };
  /* Columns ESPN sorts under another name than it lists: hockey's games column is `games`, and sorting by that is refused. */
  const SORT_AS = { hockey: { games: 'gamesPlayed' } };
  const FEWEST_FIRST = /^(ERA|WHIP|avgGoalsAgainst)$/;
  const A_RATE = /avg|pct|percent|average|rating|ERA|WHIP|OPS|Per|QBR/i; // ESPN ranks these among qualified players only
  const STAT_PAGE = 50;
  const TEAM_PAGE = 1000; // the most ESPN gives at once
  /* The position filter beside a stat table: ESPN's position ids, and the tables each is offered in. ESPN gives nothing for starting
     pitchers (15) asked for alone, so plain "pitcher" (1) goes with it. */
  const at = (key, label, ids, ...groups) => ({ key, label, ids, in: groups });
  const STAT_POSITIONS = {
    hockey: [at('F', 'Forwards', [1, 2, 3], 'offensive', 'general'), at('D', 'Defensemen', [4], 'offensive', 'general'), at('G', 'Goalies', [5], 'defensive')],
    basketball: [at('G', 'Guards', [3], 'offensive', 'general', 'defensive'), at('F', 'Forwards', [7], 'offensive', 'general', 'defensive'), at('C', 'Centers', [9], 'offensive', 'general', 'defensive')],
    collegeBasketball: [at('G', 'Guards', [3, 4, 7], 'offensive', 'general', 'defensive'), at('F', 'Forwards', [2, 6, 8], 'offensive', 'general', 'defensive'), at('C', 'Centers', [1], 'offensive', 'general', 'defensive')],
    baseball: [
      at('SP', 'Starting pitchers', [1, 15], 'pitching'), at('RP', 'Relief pitchers', [0], 'pitching'), at('P', 'Pitchers', [0, 1, 15], 'fielding'),
      at('C', 'Catchers', [2], 'batting', 'fielding'), at('1B', 'First base', [3], 'batting', 'fielding'), at('2B', 'Second base', [4], 'batting', 'fielding'),
      at('3B', 'Third base', [5], 'batting', 'fielding'), at('SS', 'Shortstop', [6], 'batting', 'fielding'), at('OF', 'Outfield', [7, 8, 9, 14], 'batting', 'fielding'), at('DH', 'Designated hitters', [10], 'batting'),
    ],
    football: [
      at('QB', 'Quarterbacks', [8], 'rushing', 'scoring'), at('RB', 'Running backs', [9, 10], 'rushing', 'receiving', 'scoring', 'returning'), at('WR', 'Wide receivers', [1], 'rushing', 'receiving', 'scoring', 'returning'),
      at('TE', 'Tight ends', [7], 'rushing', 'receiving', 'scoring'), at('K', 'Kickers', [22], 'scoring'),
      at('DL', 'Defensive line', [12, 31, 32, 37, 264], 'defensive'), at('LB', 'Linebackers', [30], 'defensive'), at('DB', 'Defensive backs', [29, 35, 36], 'defensive', 'returning'),
    ],
  };
  /* ESPN qualifies nobody for college basketball rates (one game is enough to lead), so those tables sort by totals only. */
  const COLLEGE_HOOPS_START = { offensive: 'points', general: 'rebounds', defensive: 'steals' };
  /* Leaders categories that are not in DEEP, or shown in another table than ESPN's group, and the table each is in. */
  const GROUP_OF = { plusMinus: 'offensive', opponentAvg: 'pitching', avgGameScore: 'pitching', avgGoalsAgainst: 'defensive', interceptions: 'defensive', kickoffYards: 'kicking', puntYards: 'punting' };
  const POSITION_GROUP = { baseball: { P: 'pitching', SP: 'pitching', RP: 'pitching' }, hockey: { G: 'defensive' },
    football: { RB: 'rushing', FB: 'rushing', WR: 'receiving', TE: 'receiving', PK: 'kicking', K: 'kicking', P: 'punting', DE: 'defensive', DT: 'defensive', NT: 'defensive', DL: 'defensive', LB: 'defensive', CB: 'defensive', S: 'defensive', DB: 'defensive' } };

  function createLeague(cfg) {
    const sport = Object.assign({}, SPORTS[cfg.sport], cfg.overrides || {});
    /** A team stat as text. ESPN's soccer feed sends shares as 0–1 ratios ("0.7") except possession (0–100), so show both as percents. */
    const statText = (x) => {
      const v = String(x.displayValue);
      if (cfg.sport !== 'soccer' || !/Pct$/.test(x.name || '') || /%/.test(v)) return v;
      const n = parseFloat(v);
      if (!isFinite(n)) return v;
      return x.name === 'possessionPct' || n > 1 ? `${Math.round(n)}%` : `${Math.round(n * 100)}%`;
    };
    const SITE = `https://site.api.espn.com/apis/site/v2/sports/${cfg.path}`;
    const SITE_V2 = `https://site.api.espn.com/apis/v2/sports/${cfg.path}`;
    const WEB = `https://site.web.api.espn.com/apis/common/v3/sports/${cfg.path}`;
    const groupsQ = cfg.groups ? `&groups=${cfg.groups}` : '';
    const id = cfg.id;
    const posSport = cfg.college && cfg.sport === 'basketball' ? 'collegeBasketball' : cfg.sport;

    /** ESPN's list of players' stats as a table: { season, groups, cols, rows, total } (see statTable). */
    function readTable(j, group) {
      const views = STAT_VIEWS[cfg.sport] || {};
      const view = views[group] || {};
      const cats = Array.isArray(j.categories) ? j.categories : [];
      const meta = (name) => {
        const c = cats.find((x) => x.name === name);
        if (!c || !Array.isArray(c.names)) throw new Error('ESPN no longer lists these stats');
        return c;
      };
      const columns = (name, keep) => {
        const c = meta(name);
        const labels = colLabels(c.names, Array.isArray(c.labels) ? c.labels : c.names);
        return c.names.map((key, at) => ({ group: name, at, key: String(key), label: String((view.labels || {})[key] ?? labels[at] ?? key), title: String((c.displayNames || [])[at] || labels[at] || key) })).filter((x) => keep(x.key));
      };
      const borrowed = (x) => (x && cats.some((c) => c.name === x.group) ? columns(x.group, (k) => x.keys.includes(k)) : []);
      const cols = [...borrowed(view.first), ...columns(group, (k) => !(view.hide || []).includes(k)), ...borrowed(view.last)];
      (view.after || []).forEach((x) => {
        const at = cols.findIndex((c) => c.key === x.behind);
        cols.splice(at < 0 ? cols.length : at + 1, 0, ...borrowed(x));
      });
      // ESPN labels an average and its total alike ("PTS"), in either order, and kick and punt returns too: say which is which.
      const alike = cols.filter((c) => cols.some((x) => x !== c && x.label === c.label));
      alike.forEach((c) => {
        if (/kickReturn/i.test(c.key)) c.label = `KR ${c.label}`;
        else if (/puntReturn/i.test(c.key)) c.label = `PR ${c.label}`;
        else if (c.key === 'adjQBR') c.label = 'Adj QBR';
        else if (alike.some((x) => x.key.toLowerCase() === `avg${c.key}`.toLowerCase())) c.label += ' total';
      });
      const rows = (Array.isArray(j.athletes) ? j.athletes : []).map((x) => {
        const a = x.athlete || {};
        const totals = (name) => ((Array.isArray(x.categories) ? x.categories : []).find((y) => y.name === name) || {}).totals || [];
        return { id: String(a.id || ''), name: a.displayName || '', teamId: String(a.teamId || ''), team: String(a.teamShortName || ''), pos: Number((a.position || {}).id ?? -1), stats: cols.map((c) => String(totals(c.group)[c.at] ?? '')) };
      }).filter((x) => x.name);
      const order = Object.keys(STAT_GROUPS[cfg.sport] || {});
      const groups = cats.filter((c) => order.includes(c.name)).map((c) => ({ key: String(c.name), name: (views[c.name] || {}).name || String(c.displayName || c.name).replace(/^Own /, '') }));
      groups.sort((x, y) => order.indexOf(x.key) - order.indexOf(y.key));
      return {
        season: Number(j.requestedSeason && j.requestedSeason.year) || 0, groups,
        cols: cols.map((c) => ({ key: c.key, label: c.label, title: c.title })), rows, total: Number(j.pagination && j.pagination.count) || rows.length,
      };
    }

    /** Everyone on one team who has numbers in a group. ESPN cannot filter this list by team, so the whole league's is asked for (a college team's conference) and
        only the team's players are kept. Pro leagues are not narrowed that way: ESPN then leaves out what a traded player did in the other conference. */
    /** Whether a pro feed has gone over to playoff numbers, and what to add to ask for the regular season instead. */
    const regular = (j) => {
      const s = j.requestedSeason;
      return !cfg.college && cfg.sport !== 'soccer' && s && s.type && Number(s.type.type) >= 3 && Number(s.year) ? `&season=${Number(s.year)}&seasontype=2` : '';
    };
    const teamTable = (group, team, run) => wrap(run, `${id}:teamtable:${group}:${team}`, 60 * MIN, async () => {
      const { only: category } = (STAT_VIEWS[cfg.sport] || {})[group] || {};
      const start = (cfg.college && cfg.sport === 'basketball' ? COLLEGE_HOOPS_START : STAT_GROUPS[cfg.sport])[group];
      let conference = '';
      if (cfg.college) {
        const t = await HP.fetchJSON(`${SITE}/teams/${encodeURIComponent(team)}`);
        conference = String((t.team && t.team.groups && t.team.groups.id) || '');
        if (!/^\d+$/.test(conference)) throw new Error('ESPN lists no conference for this team');
      }
      let out = null, season = '';
      for (let page = 1, pages = 1; page <= pages; page++) {
        const url = `${WEB}/statistics/byathlete?limit=${TEAM_PAGE}&page=${page}&sort=${encodeURIComponent(`${group}.${start}`)}:desc${category ? `&category=${encodeURIComponent(category)}` : ''}${conference ? `&conference=${conference}` : ''}&isqualified=false`;
        let j = await HP.fetchJSON(url + season, 30000, 2);
        if (page === 1 && (season = regular(j))) j = await HP.fetchJSON(url + season, 30000, 2);
        const t = readTable(j, group);
        pages = Math.min(Number(j.pagination && j.pagination.pages) || 1, 10);
        // Football's scoring list has everyone in the league, most points first: from the first without any, nobody else belongs.
        const end = t.rows.length && t.rows[t.rows.length - 1].stats[t.cols.findIndex((c) => c.key === start)];
        if (cfg.sport === 'football' && !category && !(HP.tables.value(end || '') > 0)) pages = page;
        t.rows = t.rows.filter((x) => x.teamId === String(team) && x.stats.some((v) => !(cfg.sport === 'football' ? /^[-0.]*$/ : /^-*$/).test(v)));
        if (out) out.rows.push(...t.rows); else out = t;
      }
      return out;
    }, 'soft');

    const TEAMS = ((HP.TEAMDATA && HP.TEAMDATA[id]) || []).map(([tid, abbr, loc, nick, c1, c2, logo, group]) => {
      const name = !nick || nick === loc ? loc : `${loc} ${nick}`;
      return {
        id: tid, abbr, city: loc, nickname: nick && nick !== loc ? nick : '', name,
        short: cfg.college ? loc : (nick && nick !== loc ? nick : loc),
        color: hex(c1, '#5b6472'), color2: hex(c2, '#9aa3b2'),
        logo: logo ? LOGO_BASE + logo : '', group,
      };
    });
    const BY_ID = Object.create(null);
    TEAMS.forEach((t) => { BY_ID[t.id] = t; });

    const standingCols = () => cfg.standings || (cfg.college ? COLLEGE_STANDINGS : sport.standings);
    const standingMore = () => cfg.standingsMore || (cfg.college ? COLLEGE_MORE : sport.standingsMore || []);

    function teamFrom(c) {
      const raw = c.team || {};
      const tid = String(raw.id || c.id);
      const known = BY_ID[tid] || {};
      const sc = c.score == null ? null : (typeof c.score === 'object' ? (c.score.value ?? parseFloat(c.score.displayValue)) : parseFloat(c.score));
      let record = '';
      if (Array.isArray(c.records)) { const r = c.records.find((x) => x.type === 'total' || x.type === 'ytd' || /overall|ytd/i.test(x.name || '')) || c.records[0]; record = r ? r.summary : ''; }
      else if (Array.isArray(c.record)) { const r = c.record.find((x) => x.type === 'total' || x.type === 'ytd') || c.record[0]; record = r ? (r.displayValue || r.summary) : ''; }
      const abbr = raw.abbreviation || known.abbr || '?';
      const rank = c.curatedRank && c.curatedRank.current > 0 && c.curatedRank.current <= 25 ? c.curatedRank.current : null;
      const logo = known.logo || HP.safeUrl(raw.logo || (Array.isArray(raw.logos) && raw.logos[0] && raw.logos[0].href));
      return {
        id: tid, abbr,
        name: known.name || raw.displayName || abbr,
        short: known.short || raw.shortDisplayName || raw.nickname || abbr,
        logo,
        score: Number.isFinite(sc) ? sc : null,
        record: record || '', rank,
        color: known.color || hex(raw.color, '#5b6472'),
        color2: known.color2 || hex(raw.alternateColor, '#9aa3b2'),
        winner: !!c.winner,
        shootoutScore: c.shootoutScore != null && c.shootoutScore !== '' && Number.isFinite(Number(c.shootoutScore)) ? Number(c.shootoutScore) : null,
        linescores: (Array.isArray(c.linescores) ? c.linescores : []).map((l) => (l.displayValue ?? String(l.value ?? ''))),
        leaders: (Array.isArray(c.leaders) ? c.leaders : []).map((l) => {
          const top = l.leaders && l.leaders[0];
          return top && top.athlete ? { label: l.shortDisplayName || l.displayName, value: top.displayValue, name: top.athlete.shortName || top.athlete.displayName } : null;
        }).filter(Boolean).slice(0, 3),
        goalie: (Array.isArray(c.probables) ? c.probables : []).map((p) => p.athlete && { label: p.shortDisplayName || 'Starter', name: p.athlete.shortName || p.athlete.displayName, stat: probableStat(p) }).filter(Boolean)[0] || null,
      };
    }

    function periodText(i) {
      if (cfg.sport === 'baseball') return `Inning ${i + 1}`;
      const lbl = league.periodLabel(i);
      return /^\d+$/.test(lbl) ? `${sport.periodName}${lbl}` : lbl;
    }

    /** ESPN's short status line for a moment of a game, as a scoreboard would give it. */
    const statusAt = (p) => {
      if (cfg.sport === 'baseball') return `${p.n % 2 ? 'Top' : 'Bot'} ${HP.ordinal(p.period)}`;
      if (cfg.sport === 'soccer') return p.ht ? 'HT' : p.clock || HP.ordinal(p.period) + ' half';
      if (p.so) return 'SO';
      const extra = p.period - league.periods;
      return `${p.clock} - ${extra > 0 ? (extra > 1 ? `${extra}OT` : 'OT') : cfg.sport === 'basketball' && league.periods === 2 ? `${HP.ordinal(p.period)} Half` : HP.ordinal(p.period)}`;
    };

    function situationText(comp) {
      const s = comp.situation;
      if (!s) return '';
      if (s.downDistanceText) return s.downDistanceText + (s.isRedZone ? ' · Red zone' : '');
      if (s.outs != null && cfg.sport === 'baseball') {
        const bases = [s.onFirst && '1st', s.onSecond && '2nd', s.onThird && '3rd'].filter(Boolean);
        return `${s.outs} out${s.outs === 1 ? '' : 's'}${bases.length ? ' · on ' + bases.join(', ') : ''}`;
      }
      return '';
    }

    /** The state of play a live scoreboard carries, drawn on the game page: down, distance, possession and timeouts in football;
        runners, count and outs in baseball. Null when ESPN sends none. */
    function fieldOf(comp) {
      const s = comp.situation;
      if (!s) return null;
      const count = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : null);
      if (cfg.sport === 'football') {
        const down = String(s.downDistanceText || '').slice(0, 60), possession = String(s.possession || '');
        const timeouts = { home: count(s.homeTimeouts, 3), away: count(s.awayTimeouts, 3) };
        return down || possession || timeouts.home != null ? { down, redZone: s.isRedZone === true, possession, timeouts } : null;
      }
      if (cfg.sport === 'baseball' && s.outs != null) {
        return { balls: count(s.balls, 4), strikes: count(s.strikes, 3), outs: count(s.outs, 3), bases: [!!s.onFirst, !!s.onSecond, !!s.onThird] };
      }
      return null;
    }

    /** A live hockey game's power play, worked out from its penalties (ESPN has no field for it). */
    function powerPlayOf(j, game) {
      if (cfg.sport !== 'hockey' || game.state !== 'in') return null;
      const m = /^(\d+):(\d{2})/.exec(game.clock), sec = m ? Number(m[1]) * 60 + Number(m[2]) : /^\d+\.\d/.test(game.clock) ? parseFloat(game.clock) : NaN;
      if (!game.period || !Number.isFinite(sec)) return null;
      // The scoreboard clock counts down; a regular season overtime is five minutes, not twenty.
      const length = periodSeconds(game.period, game.playoff);
      const until = /^end/i.test(game.status) ? game.period * 1200 : (game.period - 1) * 1200 + length - sec;
      return HP.powerPlayNow(penaltyPlays(j), [game.away.id, game.home.id], until);
    }

    /** The plays as the penalty replay (and the power play notes) read them. */
    const penaltyPlays = (j) => rawPlays(j).map((p) => ({
      id: String(p.id),
      teamId: p.team && p.team.id != null ? String(p.team.id) : '',
      who: String((p.participants && p.participants[0] && p.participants[0].athlete && p.participants[0].athlete.id) || ''), // whose penalty it is
      period: (p.period && p.period.number) || 0,
      clock: String((p.clock && p.clock.displayValue) || ''),
      type: String((p.type && p.type.text) || ''),
      text: String(p.text || ''),
      minutes: Number(p.type && p.type.penaltyMinutes) || 0,
      strength: String((p.strength && p.strength.abbreviation) || ''),
      scoring: !!p.scoringPlay,
      away: Number(p.awayScore), home: Number(p.homeScore),
      wall: Date.parse(p.wallclock) || 0, // when it happened, 0 if the feed doesn't say
      kind: String((p.scoringType && p.scoringType.name) || ''), // football: touchdown, field-goal, safety
    }));

    /** The plays of a live game as the celebrations read them. Soccer lists only its key events, and football says whose
        score a play was in its scoring list, not on the play itself. */
    function liveList(j) {
      const all = rawPlays(j), source = all.length ? all : Array.isArray(j.keyEvents) ? j.keyEvents : [];
      const scores = new Map((Array.isArray(j.scoringPlays) ? j.scoringPlays : []).map((p) => [String(p.id), p]));
      return penaltyPlays({ plays: source.map((p) => {
        const s = scores.get(String(p.id));
        if (!s) return p;
        const out = Object.assign({}, p, { scoringPlay: true });
        ['team', 'scoringType', 'awayScore', 'homeScore'].forEach((k) => { if (s[k] != null) out[k] = s[k]; });
        return out;
      }) });
    }

    /** "5-5, 4.68 ERA" for a baseball starter, "12-8, 2.61 GAA" style for a goalie, from the stats ESPN sends with the probable. */
    function probableStat(p) {
      const by = {}; (Array.isArray(p.statistics) ? p.statistics : []).forEach((x) => { if (x && x.name && typeof x.displayValue === 'string' && /\d/.test(x.displayValue)) by[x.name] = x.displayValue; });
      const rec = by.wins != null && by.losses != null ? `${by.wins}-${by.losses}` : '';
      const rate = by.ERA != null ? `${by.ERA} ERA` : by.goalsAgainstAverage != null ? `${by.goalsAgainstAverage} GAA` : by.savePct != null ? `${by.savePct} SV%` : '';
      return [rec, rate].filter(Boolean).join(', ').slice(0, 40);
    }
    /** Link to ESPN's game-highlights clip, from a scoreboard `highlights` list or a summary `videos` list (no extra request). Prefers a clip titled "highlights", else the first clip of a scoreboard game. */
    function clipUrl(clips, requireTitle) {
      const ok = (h) => { const w = h && h.links && h.links.web; const u = HP.safeUrl(w && (w.href || (w.short && w.short.href))); return u && /^https:\/\/(www\.)?espn\.com\/video\/clip\//.test(u) ? u : ''; };
      const list = Array.isArray(clips) ? clips : [];
      const hit = list.find((h) => /highlight/i.test((h && h.headline) || '') && ok(h)) || (requireTitle ? null : list.find(ok));
      return hit ? ok(hit) : '';
    }
    /** The current injury from an ESPN `injuries` list, or null. ESPN also lists some players as "Active", which is not an injury. */
    function injuryOf(list) {
      const x = (Array.isArray(list) ? list : []).find((i) => i && typeof i.status === 'string' && i.status && !/^active$/i.test(i.status));
      if (!x) return null;
      const d = x.details || {};
      const said = (v) => (typeof v === 'string' && !/^not specified$/i.test(v) ? v.slice(0, 40) : '');
      const comment = typeof x.shortComment === 'string' && /\s/.test(x.shortComment.trim()) ? x.shortComment.trim().slice(0, 500) : ''; // injured reserve entries often just say "ir"
      return {
        status: x.status.slice(0, 40), type: said(d.type), detail: said(d.detail), side: said(d.side),
        returns: /^\d{4}-\d{2}-\d{2}/.test(d.returnDate) ? d.returnDate.slice(0, 10) : '',
        date: Number.isFinite(Date.parse(x.date)) ? x.date : '', comment,
      };
    }
    /** Ids of the players on a roster who are no longer with the team. ESPN has no field for it, so all of this must hold: old enough
        for a contract to end in free agency, not listed as hurt, not on the team's depth chart, not named in its transactions since
        last season ended, and played in the league last season but not in this one. Any doubt keeps the player: a prospect, someone sent to
        the minors, anyone while the season is young or a feed is missing. */
    const unsure = new Map(); // team id: when this last failed
    const doubtful = (list) => (cfg.staleRosters ? list.filter((p) => p.age >= 27 && !p.injury) : []);
    async function departed(teamId, list) {
      const doubt = doubtful(list);
      if (!doubt.length) return [];
      return wrap(null, `${id}:departed:${teamId}`, 2 * 60 * MIN, async () => {
        if (Date.now() - (unsure.get(String(teamId)) || 0) < 10 * MIN) throw new Error('failed a moment ago'); // not on every redraw
        try { return await leftTeam(teamId, list, doubt); } catch (e) { unsure.set(String(teamId), Date.now()); throw e; }
      }, 'soft');
    }
    async function leftTeam(teamId, list, doubt) {
      const team = encodeURIComponent(teamId);
      const chart = await HP.fetchJSON(`${SITE}/teams/${team}/depthcharts`);
      const year = Number(chart.season && chart.season.year), type = Number(chart.season && chart.season.type);
      if (!year || (type !== 2 && type !== 3) || Date.now() < Date.UTC(year - 1, 10, 15)) return []; // a spare player may not have had a game yet
      const charted = new Set((chart.depthchart || []).flatMap((c) => Object.values(c.positions || {})).flatMap((x) => (x.athletes || []).map((a) => String(a.id))));
      const off = doubt.filter((p) => !charted.has(p.id));
      if (!off.length || charted.size < list.length / 2) return []; // a chart that thin is unfinished
      const summer = Date.UTC(year - 1, 6, 1), spring = Date.UTC(year - 1, 3, 15); // new deals and trades start as the regular season ends
      const years = [year - 1, year].filter((y) => y <= new Date().getFullYear()); // the feed goes by calendar year
      const moves = (await Promise.all(years.map((y) => HP.fetchJSON(`${SITE}/transactions?team=${team}&season=${y}&limit=200`))))
        .flatMap((j) => (Array.isArray(j.transactions) ? j.transactions : [])).filter((x) => x && (Date.parse(x.date) >= spring || /\bextension\b|\b(two|three|four|five|six|seven|eight|multi)-year\b/i.test(x.description))); // or a longer deal signed before it
      if (!moves.some((x) => Date.parse(x.date) >= summer)) return []; // every team makes some: the feed is not telling
      const plain = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').trim();
      const text = plain(moves.map((x) => x.description).join('\n'));
      const named = (p) => ` ${text} `.includes(` ${plain(p.name.replace(/^\S+\s+/, ''))} `); // by surname: the feed's first names vary (Josh, Joshua)
      const silent = off.filter((p) => !named(p));
      const left = await Promise.all(silent.map(async (p) => {
        const log = await HP.fetchJSON(`${WEB}/athletes/${encodeURIComponent(p.id)}/gamelog`).catch((e) => { if (e.status === 404) return null; throw e; }); // no log: never played here
        const played = Object.values((log && log.events) || {}).map((e) => Date.parse(e.gameDate)).filter(Number.isFinite);
        const last = Math.max(...played);
        return last < summer && last >= Date.UTC(year - 2, 6, 1);
      }));
      return silent.filter((p, i) => left[i]).map((p) => p.id);
    }

    /** This season's contract from a roster entry, or null. ESPN has them for the NFL and NBA only; what it sends for other leagues is years old. */
    function contractOf(c, season) {
      const year = Number(c && c.season && c.season.year) || 0;
      if (!cfg.contracts || !c || c.active === false || !(Number(c.salary) > 0) || !year || year < (Number(season) || year)) return null;
      return { season: year, salary: Number(c.salary), signedThrough: Number(c.signedThrough) || 0, yearsLeft: Number(c.yearsRemaining) || 0 };
    }
    const fold = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    /** Whether a clip's headline names the scorer and reads like their goal (not a save, a shot, an assist or a penalty they took). A headline that also
        names another player from the game's goals (`others`) could be either player's, so it is nobody's. */
    function goalHeadline(headline, name, others) {
      const head = fold(headline), rest = head.replace(fold(name), ' ').replace(/\bshots? on goal\b/g, ' ');
      if (!head.includes(fold(name)) || others.some((o) => rest.includes(fold(o))) || /highlights|\b(save[sd]?|stop(s|ped)?|rob(s|bed)?|denie[sd]|miss(es|ed)?|disallowed|ruled out|overturned|no goal|assists?|double|brace|shoot-?out|sets? up|set(s)? the table|feeds?|card|foul)\b/.test(rest)) return false;
      return /\bgoals?\b|scores|scoresheet|\bnets?\b|\blamp\b|tall(y|ies)|snipe|strike|winner|\bbur(y|ies)\b|slots?\b|converts?|equali[sz]|hat trick/.test(rest);
    }
    /** Links one scorer's goals to ESPN's clips, from the summary's `videos` (published a few minutes after a goal, and not for every competition).
        A clip must be newer than its goal, by less than 20 minutes (ESPN usually takes 5 to 10). One that could belong to two quick goals is used only when there is a clip for
        each of the first goals of that quick run, paired in order: a missing link beats a wrong one. */
    function linkClips(goals, videos, others) {
      const clips = videos.filter((v) => goalHeadline(v && v.headline, goals[0].scorer, others))
        .map((v) => ({ at: Date.parse(v.originalPublishDate), url: clipUrl([v], false) }))
        .filter((c) => c.url && c.at).sort((a, b) => a.at - b.at);
      const fits = (g, c) => !!g.at && c.at >= g.at && c.at < g.at + 20 * MIN;
      // Goals close enough to share a clip are settled together, so a later goal never unlinks an earlier one.
      const runs = [];
      goals.forEach((g, i) => { if (i && g.at - goals[i - 1].at < 20 * MIN) runs[runs.length - 1].push(g); else runs.push([g]); });
      runs.forEach((run) => {
        const mine = clips.filter((c) => run.some((g) => fits(g, c)));
        // One clip each for the first goals of the run, none new enough to be a later goal's: pair them in order.
        const next = run[mine.length];
        if (mine.length <= run.length && mine.every((c, i) => fits(run[i], c) && !(next && c.at >= next.at))) { mine.forEach((c, i) => { run[i].clip = c.url; }); return; }
        mine.forEach((c) => {
          const can = run.filter((g) => fits(g, c));
          if (can.length === 1 && !can[0].clip) can[0].clip = c.url;
        });
      });
    }
    /** Hockey and soccer goals, oldest first, with who scored, their count in this game, assists and ESPN's clip where there is one.
        Shootout kicks are left out, as the score leaves them out. */
    function goalList(j) {
      const soccer = cfg.sport === 'soccer';
      const raw = (soccer ? j.keyEvents : j.plays) || [];
      const list = raw.filter((p) => p.scoringPlay && !p.shootout && !/^(SO|shootout)$/i.test((p.period && p.period.displayValue) || ''));
      const comp = j.header && j.header.competitions && j.header.competitions[0];
      const homeId = String((((comp && comp.competitors) || []).find((c) => c.homeAway === 'home') || {}).id || '');
      let away = 0, home = 0;
      const tally = new Map();
      const goals = list.map((p) => {
        const people = Array.isArray(p.participants) ? p.participants : [];
        const scorer = people.find((x) => x.type === 'scorer') || (soccer ? people[0] : null);
        const a = (scorer && scorer.athlete) || {};
        const name = String(a.displayName || '');
        const type = String((p.type && p.type.text) || '');
        const own = /own goal/i.test(type);
        const who = String(a.id || name);
        const n = name && !own ? (tally.get(who) || 0) + 1 : 0;
        if (n) tally.set(who, n);
        const teamId = p.team && String(p.team.id);
        if (soccer && teamId) { if (teamId === homeId) home++; else away++; }
        const strength = (p.strength && p.strength.abbreviation) || '';
        const kind = soccer ? (own ? 'Own goal' : /penalty/i.test(type) ? 'Penalty' : type.replace(/^Goal( - )?/, '')) : strength === 'power-play' ? 'Power play' : strength === 'short-handed' ? 'Shorthanded' : '';
        return {
          period: soccer ? '' : p.period ? (p.period.displayValue || (p.period.number ? periodText(p.period.number - 1) : '')) : '',
          clock: p.clock && p.clock.displayValue,
          text: p.text || type,
          teamId,
          away: soccer ? away : Number(p.awayScore) || 0, home: soccer ? home : Number(p.homeScore) || 0,
          scorer: name, who, tally: n, kind,
          season: Number(scorer && scorer.ytdGoals) || 0,
          assists: people.filter((x) => (soccer ? (people.some((y) => y.type === 'assister') ? x.type === 'assister' : x !== scorer && !own) : x.type === 'assister')).map((x) => String((x.athlete && x.athlete.displayName) || '')).filter(Boolean),
          at: Date.parse(p.wallclock) || 0, clip: '',
        };
      });
      const videos = Array.isArray(j.videos) ? j.videos : [];
      const players = [...new Set(goals.flatMap((g) => [g.scorer, ...g.assists]).filter(Boolean))];
      new Set(goals.filter((g) => g.scorer).map((g) => g.who)).forEach((who) => {
        const mine = goals.filter((g) => g.who === who);
        linkClips(mine, videos, players.filter((p) => p !== mine[0].scorer));
      });
      return goals;
    }
    /* ---------- lineups and previews ---------- */
    /** How far up the pitch a soccer position plays (0 = in goal), and how far to the side (negative = left), from ESPN's "CD-L", "AM-R", "LB"... */
    const depthOf = (p) => (p === 'G' ? 0 : /^(CD|CB|LB|RB|SW)\b/.test(p) ? 1 : /^(DM|LWB|RWB)\b/.test(p) ? 2 : /^AM\b/.test(p) ? 4 : /^(F|CF|LF|RF|LCF|RCF|LW|RW|ST|S)\b/.test(p) ? 5 : 3);
    const sideOf = (p) => (/^(LB|LM|LF|LW|LWB)$/.test(p) ? -2 : /^(RB|RM|RF|RW|RWB)$/.test(p) ? 2 : /-L$|^LCF/.test(p) ? -1 : /-R$|^RCF/.test(p) ? 1 : 0);
    /** The eleven starters in the rows of their formation, goalkeeper first: "4-2-3-1" → [[G], 4, 2, 3, 1]. Empty when the two don't add up. */
    function pitchRows(formation, starters) {
      const sizes = /^\d(-\d){1,4}$/.test(formation) ? formation.split('-').map(Number) : [];
      if (starters.length !== 11 || sizes.reduce((a, b) => a + b, 0) !== 10) return [];
      const order = starters.slice().sort((a, b) => depthOf(a.pos) - depthOf(b.pos));
      let at = 0;
      return [1, ...sizes].map((n) => order.slice(at, (at += n)).sort((a, b) => sideOf(a.pos) - sideOf(b.pos)));
    }
    /** Starting lineups, soccer and baseball only, once ESPN has posted them:
        [{ teamId, formation, rows: [[player]] (soccer), starters: [player], bench: [player] }], a player being { id, name, short, jersey, pos, order, in, out, stats }.
        `order` is the baseball batting spot; `bench` holds the players who have come on (soccer) or taken a batting spot (baseball), and, in soccer, the other substitutes. */
    function lineupList(j) {
      if (cfg.sport !== 'soccer' && cfg.sport !== 'baseball') return [];
      return (Array.isArray(j.rosters) ? j.rosters : []).map((r) => {
        const people = (Array.isArray(r && r.roster) ? r.roster : []).filter((x) => x && x.athlete).map((x) => ({
          id: String(x.athlete.id || ''), name: String(x.athlete.displayName || x.athlete.fullName || ''), short: String(x.athlete.lastName || x.athlete.shortName || x.athlete.displayName || ''),
          jersey: String(x.jersey || ''), pos: String((x.position && x.position.abbreviation) || ''), order: Number(x.batOrder) || 0,
          starter: !!x.starter, in: !!x.subbedIn, out: !!x.subbedOut,
          stats: Object.fromEntries((Array.isArray(x.stats) ? x.stats : []).filter((s) => s && s.abbreviation).map((s) => [String(s.abbreviation), String(s.displayValue ?? s.value ?? '')])),
        })).filter((x) => x.name);
        const starters = people.filter((x) => x.starter);
        if (cfg.sport === 'baseball') starters.sort((a, b) => a.order - b.order);
        const formation = typeof r.formation === 'string' ? r.formation.slice(0, 12) : '';
        return {
          teamId: String((r.team && r.team.id) || ''), formation,
          rows: cfg.sport === 'soccer' ? pitchRows(formation, starters) : [],
          starters, bench: people.filter((x) => !x.starter),
        };
      }).filter((x) => x.teamId && x.starters.length >= 9);
    }
    /** ESPN's pregame chance of each team winning, in percent ({ away, home }), or null. It has one for football and basketball only. */
    function projectionOf(j) {
      const p = j.predictor;
      const n = (side) => { const v = parseFloat(p && p[side] && p[side].gameProjection); return v >= 0 && v <= 100 ? v : null; };
      const away = n('awayTeam'), home = n('homeTeam');
      return away == null || home == null || !(away + home > 0) ? null : { away, home };
    }
    /** Each team's last five games, newest first: [{ teamId, games: [{ id, date, result: 'W'|'L'|'D'|'T', us, them, opp, atHome, comp }] }]. */
    function formList(j) {
      return (Array.isArray(j.lastFiveGames) ? j.lastFiveGames : []).map((x) => {
        const teamId = String((x && x.team && x.team.id) || '');
        const games = (Array.isArray(x && x.events) ? x.events : []).filter((e) => e && /^[WLDT]$/.test(e.gameResult)).map((e) => {
          const home = String(e.homeTeamId) === teamId;
          const num = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
          return {
            id: String(e.id || ''), date: Number.isFinite(Date.parse(e.gameDate)) ? e.gameDate : '', result: e.gameResult,
            us: num(home ? e.homeTeamScore : e.awayTeamScore), them: num(home ? e.awayTeamScore : e.homeTeamScore),
            opp: String((e.opponent && (e.opponent.abbreviation || e.opponent.displayName)) || ''), oppId: String((e.opponent && e.opponent.id) || ''), atHome: e.atVs !== '@',
            comp: cfg.sport === 'soccer' ? String(e.leagueAbbreviation || '') : '',
          };
        }).sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 5);
        return { teamId, games };
      }).filter((x) => x.teamId && x.games.length);
    }
    const highlightUrl = (comp, state) => (state === 'post' ? clipUrl(comp.highlights, false) : '');
    function normalizeEvent(ev) {
      const comp = (ev.competitions && ev.competitions[0]) || {};
      const st = comp.status || ev.status || {};
      const type = st.type || {};
      const comps = Array.isArray(comp.competitors) ? comp.competitors : [];
      const home = comps.find((c) => c.homeAway === 'home') || comps[0];
      const away = comps.find((c) => c.homeAway === 'away') || comps[1];
      if (!home || !away) return null;
      let state = type.state || 'pre';
      if (/POSTPONED|CANCELED|CANCELLED|SUSPENDED|DELAYED_START_TBD|ABANDONED|FORFEIT/.test(type.name || '')) state = 'postponed';
      const halted = /SUSPENDED|ABANDONED|FORFEIT/.test(type.name || ''); // stopped partway: there may be a score to spoil
      const ser = Array.isArray(comp.series) && comp.series[0];
      const sComps = ser && Array.isArray(ser.competitors) ? ser.competitors : [];
      const aggOf = (side) => { const x = sComps.find((c) => String(c.id || (c.team && c.team.id)) === String(side.id || (side.team && side.team.id))); const v = x && x.aggregateScore; return v != null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null; };
      const aa = aggOf(away), ha = aggOf(home);
      const aggregate = aa != null && ha != null ? `Agg: ${aa}–${ha}` : '';
      const leg = comp.leg && comp.leg.displayValue ? String(comp.leg.displayValue) : '';
      const bc = (Array.isArray(comp.broadcasts) ? comp.broadcasts : []).flatMap((b) => b.names || (b.media && b.media.shortName) || []); // team schedules name one channel each, under media
      const geo = (Array.isArray(comp.geoBroadcasts) ? comp.geoBroadcasts : []).map((g) => g.media && g.media.shortName).filter(Boolean);
      const odds = Array.isArray(comp.odds) && comp.odds[0] ? { details: comp.odds[0].details, overUnder: comp.odds[0].overUnder } : null;
      return {
        id: String(ev.id), league: id,
        date: ev.date || comp.date,
        tbd: ev.timeValid === false || comp.timeValid === false, // ESPN has the day but not the time yet (the date then sits at a placeholder hour)
        state,
        status: type.shortDetail || type.description || '',
        detail: type.detail || '',
        period: st.period || 0,
        clock: st.displayClock || '',
        situation: state === 'in' ? situationText(comp) : '',
        field: state === 'in' ? fieldOf(comp) : null,
        home: teamFrom(home), away: teamFrom(away),
        leg, aggregate,
        playoff: !!ev.season && Number(ev.season.type) === 3,
        ...(halted && { halted }),
        neutral: comp.neutralSite === true, // a bowl game or a final: neither side is at home
        venue: comp.venue ? [comp.venue.fullName, comp.venue.address && comp.venue.address.city].filter(Boolean).join(', ') : '',
        place: comp.venue && comp.venue.address ? { city: String(comp.venue.address.city || ''), state: String(comp.venue.address.state || ''), country: String(comp.venue.address.country || '') } : null,
        indoor: comp.venue && typeof comp.venue.indoor === 'boolean' ? comp.venue.indoor : null,
        broadcasts: [...new Set(bc.length ? bc : geo)],
        note: (Array.isArray(comp.notes) && comp.notes[0] && comp.notes[0].headline) || '',
        odds,
        highlight: highlightUrl(comp, state),
        link: cfg.noGameLink ? '' : `https://www.espn.com/${cfg.webPath}/${cfg.gameWord || 'game'}/_/gameId/${encodeURIComponent(ev.id)}`,
      };
    }

    const sortGames = (a, b) => {
      const rank = { in: 0, pre: 1, post: 2, postponed: 3 };
      return (rank[a.state] - rank[b.state]) || (new Date(a.date) - new Date(b.date));
    };

    /** One ESPN scoreboard day (ESPN groups by US Eastern date). Days near today
        refresh quickly because a game can be live, even past midnight. Only days
        near today are saved, and only when there's room (college slates are big),
        so the page can show them the moment it opens; old days are pruned on load. */
    function espnDay(date, run) {
      const key = HP.ymd(date);
      const now = new Date();
      const recent = [-1, 0, 1].some((n) => HP.ymd(HP.addDays(now, n)) === key);
      // A synced clock is held by the scoreboard's, so it is read often (less so for the big college slates).
      const ttl = HP.sync.has(id) ? (cfg.liveTtl ? 15 * 1000 : 4 * 1000) : cfg.liveTtl || 20 * 1000;
      return wrap(run, `${id}:sb:${key}`, recent ? ttl : 10 * MIN, async () => {
        const j = await HP.fetchJSON(`${SITE}/scoreboard?dates=${key}&limit=500${groupsQ}`, 15000, 1, false); // a hung request isn't asked twice: the saved copy shows sooner
        return (j.events || []).map(normalizeEvent).filter(Boolean);
      }, recent ? 'soft' : false);
    }

    /** Which ESPN (Eastern) days can hold games that start on this local day. */
    function espnDaysFor(date) {
      const offsets = [0];
      const et = HP.easternOffsetDiffHours(date); // local minus Eastern, in hours
      if (et > 0) offsets.unshift(-1);            // east of ET: evening ET games fall on our next day
      if (et < 0) offsets.push(1);              // west of ET (Central, Mountain, Pacific, Hawaii, Asia-Pacific)
      return offsets.map((n) => HP.addDays(date, n));
    }

    /** ESPN's team schedule can still list a game as not started (or live) hours after it
        ended. Games from the last week that should have started are read from the scoreboard,
        which may only move a game forward: a saved copy from before the start must not undo it. */
    const progress = (g) => ({ pre: 0, in: 1 }[g.state] ?? 2);
    async function catchUp(games, run) {
      const now = Date.now();
      return Promise.all(games.map(async (g) => {
        const start = new Date(g.date).getTime();
        if ((g.state !== 'pre' && g.state !== 'in') || !(start <= now && start > now - 7 * 24 * 60 * MIN)) return g;
        // A saved-data render has its own tally: a day that was never saved must not make it incomplete.
        // The game is still marked old, so the render is followed by a network one.
        if (run && run.savedOnly) run.old++;
        const day = await league.scoreboard(new Date(start), run && run.savedOnly ? HP.cache.run(true) : run).catch(() => []);
        return day.find((x) => x.id === g.id && progress(x) > progress(g)) || g;
      }));
    }

    /** Points percentage: points earned over points available (2 a game in hockey). Null when the feed lacks the numbers. */
    const fmtPct = (v) => (v >= 1 ? '1.000' : v.toFixed(3).replace(/^0/, ''));
    function pointPct(get) {
      if (cfg.sport !== 'hockey') return null;
      const gp = get('gamesPlayed').value, pts = get('points').value;
      return gp > 0 && Number.isFinite(pts) ? pts / (2 * gp) : null;
    }

    /** Rows with ESPN's overall record ("5-11-1") turned into a win percentage (a tie is half a win), best first. */
    function byRecord(rows, at) {
      const rated = rows.map((r) => {
        const [w = 0, l = 0, t = 0] = String(r.cells[0]).split('-').map((n) => Number(n) || 0);
        const gp = w + l + t, value = gp ? (w + t / 2) / gp : -1; // -1: no games yet, listed after everyone who has played
        const cells = r.cells.slice(), vals = r.vals.slice();
        cells[at] = gp ? fmtPct(value) : '-'; vals[at] = gp ? value : NaN;
        return { row: Object.assign({}, r, { cells, vals, sort: [value, w] }), value, w };
      });
      return rated.sort((a, b) => b.value - a.value || b.w - a.w).map((x) => x.row);
    }

    /** ESPN marks teams in a playoff spot with a note ("Clinched Playoff Berth", with a color). Anything else gives null. */
    function standingNote(n) {
      const text = n && typeof n === 'object' && typeof n.description === 'string' ? n.description.trim().slice(0, 100) : '';
      return text ? { text, color: hex(String(n.color || '').replace(/^#/, ''), '') } : null;
    }

    /** ESPN's clinch mark for a team in the standings: { mark: 'z', text: 'Clinched Division', out: false }, or null. */
    function clinchOf(e) {
      const x = (e.stats || []).find((s) => s.name === 'clincher');
      if (!x || typeof x.displayValue !== 'string' || !x.displayValue.trim() || typeof x.description !== 'string' || !x.description.trim()) return null;
      return { mark: x.displayValue.trim().slice(0, 3), text: x.description.trim().slice(0, 80), out: /eliminat/i.test(x.description) };
    }

    /** The playoff seed ESPN computes (pro leagues, within a conference) or, for soccer tables, the rank. NaN when the feed has neither. */
    function seedOf(get) {
      const v = get('playoffSeed').value;
      if (v > 0) return v;
      const r = get('rank').value; // in the pro leagues "rank" is a place within a division, not a seed, so only soccer falls back to it
      return cfg.sport === 'soccer' && r > 0 ? r : NaN;
    }

    function parseStats(e) {
      const byName = {}, byType = {};
      (e.stats || []).forEach((x) => {
        if (x.name && !(x.name in byName)) byName[x.name] = x;
        if (x.type && !(x.type in byType)) byType[x.type] = x;
      });
      return (k) => {
        const keys = Array.isArray(k) ? k : [k];
        let s = null;
        for (let i = 0; i < keys.length && !s; i++) { const x = keys[i]; s = byName[x] || byType[x] || byType[String(x).toLowerCase()]; }
        return s ? { text: s.displayValue ?? s.summary ?? '', value: typeof s.value === 'number' ? s.value : parseFloat(s.displayValue) } : { text: '', value: NaN };
      };
    }

    /** Every play of a game, oldest first (the last 400, plus every earlier scoring play): { id, period, clock, text, teamId, scoring, away, home }.
        Most sports list them in `plays`; football keeps them inside its drives. */
    function rawPlays(j) {
      let raw = Array.isArray(j.plays) ? j.plays : [];
      if (!raw.length && j.drives) {
        const d = j.drives;
        raw = [...(Array.isArray(d.previous) ? d.previous : []), ...(d.current ? [d.current] : [])].flatMap((x) => (Array.isArray(x.plays) ? x.plays : []));
        // During a live game ESPN lists the drive in progress under both `previous` and `current`, so drop repeats by id.
        const ids = new Set();
        raw = raw.filter((p) => { if (p.id == null) return true; const k = String(p.id); if (ids.has(k)) return false; ids.add(k); return true; });
      }
      return raw;
    }
    function playList(j) {
      const raw = rawPlays(j);
      const num = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
      const keep = raw.length - 400; // the last 400 plays, and every scoring play before them
      // ESPN files a blocked hockey shot under the blocker's team, but the line names the shooter first, so it is labeled with the shooter's.
      const teamOf = new Map();
      if (cfg.sport === 'hockey' && j.boxscore && Array.isArray(j.boxscore.players)) {
        j.boxscore.players.forEach((tp) => (Array.isArray(tp.statistics) ? tp.statistics : []).forEach((g) => (Array.isArray(g.athletes) ? g.athletes : []).forEach((a) => {
          if (a && a.athlete && a.athlete.id != null && tp.team && tp.team.id != null) teamOf.set(String(a.athlete.id), String(tp.team.id));
        })));
      }
      const playTeam = (p) => {
        if (cfg.sport !== 'hockey' || !(p.type && p.type.abbreviation === 'shot-blocked')) return p.team && p.team.id != null ? String(p.team.id) : '';
        const by = (Array.isArray(p.participants) ? p.participants : []).find((x) => x && x.type === 'shooter');
        return (by && by.athlete && teamOf.get(String(by.athlete.id))) || ''; // no label beats the wrong one
      };
      return raw.filter((p, i) => i >= keep || p.scoringPlay).map((p, i) => ({
        id: String(p.id || i),
        period: p.period ? String(p.period.displayValue || (p.period.number ? periodText(p.period.number - 1) : '')) : '',
        clock: String((p.clock && p.clock.displayValue) || ''),
        text: String(p.text || p.shortText || (p.type && p.type.text) || ''),
        teamId: playTeam(p),
        scoring: !!p.scoringPlay,
        away: num(p.awayScore), home: num(p.homeScore),
        wall: Date.parse(p.wallclock) || 0,
      })).filter((p) => p.text);
    }

    /** When each play happened and how the game stood after it, for syncing a game to a stream (see HP.sync). */
    /* The plays at which a game clock stops, and stays stopped until play starts again. */
    const STOPS = {
      hockey: /^(stoppage|goal|period end)/i,
      basketball: /foul|free ?throw|substitution|time ?out|out of bounds|violation|travel|technical|challenge|review|dead ?ball|^end\b/i,
      football: /time ?out|two-minute|incompletion|penalty|touchdown|field goal|punt|kickoff|interception|extra point|^end\b/i,
    };
    const stopsClock = (p) => {
      const type = String((p.type && p.type.text) || ''), text = String(p.text || ''), re = STOPS[cfg.sport];
      if (!re) return false;
      if (re.test(type)) return true;
      if (cfg.sport === 'hockey') return !!(p.type && p.type.penaltyMinutes);
      return cfg.sport === 'basketball' ? /team rebound/i.test(text) : /\b(ran|pushed) ob\b/i.test(text);
    };
    function timelineOf(j, game) {
      const all = rawPlays(j), soccer = cfg.sport === 'soccer', ball = cfg.sport === 'baseball';
      const source = all.length ? all : Array.isArray(j.keyEvents) ? j.keyEvents : [];
      let away = 0, home = 0, half = 0, outs = 0;
      const out = [];
      // A soccer clock never stops within a half, so its time is read off the moment the half began: the plays' own
      // clock values stick at 45 and 90 minutes through stoppage time.
      const starts = new Map();
      if (soccer) source.forEach((p) => {
        const n = Number(p.period && p.period.number) || 0, w = Date.parse(p.wallclock) || 0;
        if (w && !starts.has(n) && /^(kickoff$|start (2nd half|extra))/i.test(String((p.type && p.type.text) || ''))) starts.set(n, { w, value: Number(p.clock && p.clock.value) || 0 });
      });
      source.forEach((p) => {
        const w = Date.parse(p.wallclock) || 0, period = Number(p.period && p.period.number) || 0;
        const clock = String((p.clock && p.clock.displayValue) || '');
        // Soccer's key events carry no score, so goals are counted.
        if (soccer && p.scoringPlay && !p.shootout && p.team) { if (String(p.team.id) === game.home.id) home++; else away++; }
        // Baseball announces a batter with the score and outs as they are after the at-bat.
        // The entries for the break between halves add nothing to the half just played.
        if (ball && (p.summaryType === 'A' || /^(mid|end)/i.test((p.period && p.period.type) || ''))) return;
        if (!soccer && p.awayScore != null && p.homeScore != null) { away = Number(p.awayScore) || 0; home = Number(p.homeScore) || 0; }
        if (!w || !period) return;
        const x = { w, period, n: period, s: 0, clock, away, home };
        if (ball) {
          x.n = period * 2 - (/^bot/i.test(p.period.type) ? 0 : 1);
          if (x.n !== half) { half = x.n; outs = 0; }
          if (p.summaryType !== 'P') outs = Number(p.outs) || 0; // a pitch carries its at-bat's outs before they happen
          x.outs = outs;
          x.s = -outs;
        } else if (soccer) {
          const from = starts.get(period);
          x.s = -Math.round(from ? from.value + Math.max(0, w - from.w) / 1000 : Number(p.clock && p.clock.value) || 0);
          x.clock = `${Math.floor(-x.s / 60)}:${HP.pad(-x.s % 60)}`;
          x.up = true;
          if (/^halftime/i.test(String((p.type && p.type.text) || ''))) x.ht = true;
          // The clock stands until the next half. Delays and substitutions don't stop it.
          if (/^(halftime|end (regular|extra|match)|start shootout)/i.test(String((p.type && p.type.text) || ''))) x.stop = true;
        }
        else {
          const m = /^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(clock);
          if (!m) return;
          const secs = (Number(m[1]) || 0) * 60 + Number(m[2]);
          // ESPN's hockey plays count up; the clock on screen counts down.
          x.s = cfg.sport === 'hockey' ? Math.max(0, periodSeconds(period, game.playoff) - secs) : secs;
          if (cfg.sport === 'hockey') x.clock = `${Math.floor(x.s / 60)}:${HP.pad(x.s % 60)}`;
          if (cfg.sport === 'hockey' && period > 4 && !game.playoff) x.so = true;
          if (x.so || stopsClock(p)) x.stop = true;
        }
        out.push(x);
      });
      return out.sort((a, b) => a.w - b.w);
    }
    const periodSeconds = (period, playoff) => (period > 3 && !playoff ? 300 : 1200); // hockey

    /** The home team's chance of winning after each play (basketball, football and baseball feeds carry it; hockey and soccer do not):
        { home: [0..100, one per play, oldest first], points: [{ period, clock, away, home } | null, one per number], breaks: [{ i, label }] where a period starts, swing: { i, delta, text, period } | null }. */
    function winProb(j) {
      const w = (Array.isArray(j.winprobability) ? j.winprobability : []).filter((x) => x && x.homeWinPercentage != null && x.homeWinPercentage !== '' && Number.isFinite(Number(x.homeWinPercentage))); // an entry with no number is skipped, not drawn as 0%
      if (w.length < 8) return null;
      const byId = new Map(); rawPlays(j).forEach((p) => { if (p && p.id != null) byId.set(String(p.id), p); });
      const pct = (x) => Math.max(0, Math.min(100, Math.round(Number(x.homeWinPercentage) * 1000) / 10));
      const home = w.map(pct);
      const breaks = []; let last = 0;
      w.forEach((x, i) => {
        const p = byId.get(String(x.playId)), n = p && p.period && p.period.number;
        if (n > last) { last = n; breaks.push({ i, label: periodText(n - 1) }); }
      });
      let swing = null;
      for (let i = 1; i < home.length; i++) { const d = home[i] - home[i - 1]; if (!swing || Math.abs(d) > Math.abs(swing.delta)) swing = { i, delta: Math.round(d * 10) / 10 }; }
      const sp = swing && byId.get(String(w[swing.i].playId));
      if (swing) { swing.text = sp ? String(sp.text || sp.shortText || '').slice(0, 160) : ''; swing.period = sp && sp.period ? String(sp.period.displayValue || '') : ''; }
      // When each number was, to say so on hover. Read here from every play: the page's own play list is capped.
      const num = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
      const points = w.map((x) => {
        const p = byId.get(String(x.playId));
        return p ? { period: p.period ? String(p.period.displayValue || (p.period.number ? periodText(p.period.number - 1) : '')) : '', clock: String((p.clock && p.clock.displayValue) || ''), away: num(p.awayScore), home: num(p.homeScore) } : null;
      });
      const walls = w.map((x) => { const p = byId.get(String(x.playId)); return (p && Date.parse(p.wallclock)) || 0; });
      return { home, points, walls, breaks, swing: swing && Math.abs(swing.delta) >= 5 ? swing : null };
    }

    /** Where shots were taken, for hockey (rink feet from center ice, a goal is at x 89) and basketball (ESPN sends hoop-relative feet where (25, 0) is the rim; converted here to baseline-origin court feet where the rim is at (25, 5.25)):
        [{ teamId, x, y, kind: 'goal' | 'shot' | 'miss' | 'make', who, period, clock, en? }]. Every shot is turned to attack the same end, so a team's
        shots from both halves of the game land on one map. Shootout attempts and shots near center ice are left out, and so are blocked hockey shots: ESPN files them under the blocker's team, at the block. */
    function shotList(j) {
      const hockey = cfg.sport === 'hockey', hoops = cfg.sport === 'basketball';
      if (!hockey && !hoops) return [];
      const athleteNames = new Map();
      if (hoops && j.boxscore && Array.isArray(j.boxscore.players)) {
        j.boxscore.players.forEach((tp) => (Array.isArray(tp.statistics) ? tp.statistics : []).forEach((g) => (Array.isArray(g.athletes) ? g.athletes : []).forEach((a) => {
          if (a && a.athlete && a.athlete.id != null && a.athlete.displayName) athleteNames.set(String(a.athlete.id), String(a.athlete.displayName));
        })));
      }
      // Which end each hockey team attacks in each period, from the other shots, to judge empty-net shots from long range.
      const emptyNet = (p) => [p.strength, p.shotInfo].some((s) => s && s.abbreviation === 'empty-net');
      const attack = new Map();
      if (hockey) (Array.isArray(j.plays) ? j.plays : []).forEach((p) => {
        const x = Number(p && p.coordinate && p.coordinate.x);
        if (!(Math.abs(x) >= 25 && Math.abs(x) <= 100 && /^(Goal|Shot|Missed)$/.test(p.type && p.type.text)) || emptyNet(p)) return;
        const per = p.period && p.period.displayValue, tid = String(p.team && p.team.id);
        const t = attack.get(per) || attack.set(per, new Map()).get(per);
        t.set(tid, (t.get(tid) || 0) + Math.sign(x));
      });
      /** 1 or -1 for the end this team attacks in this period, 0 if the feed gives no clue. The other team attacks the opposite end. */
      const endFor = (per, tid) => {
        let own = 0, other = 0;
        (attack.get(per) || []).forEach((v, k) => { if (k === tid) own += v; else other += v; });
        return Math.sign(own || -other);
      };
      const out = [];
      (Array.isArray(j.plays) ? j.plays : []).forEach((p) => {
        const c = p && p.coordinate, tid = p && p.team && p.team.id != null ? String(p.team.id) : '';
        if (!c || !tid) return;
        let x = Number(c.x), y = Number(c.y), kind, en = false;
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        if (hockey) {
          kind = { Goal: 'goal', Shot: 'shot', Missed: 'miss' }[p.type && p.type.text];
          if (!kind || Math.abs(x) > 100 || Math.abs(y) > 43 || Math.abs(x) < 12) return; // near center ice the end is a guess
          if (p.period && /^(so|shootout)/i.test(String(p.period.displayValue || ''))) return; // shootout attempts are not game shots
          en = emptyNet(p);
          if (en && x * endFor(p.period && p.period.displayValue, tid) < 0) return; // shot from the shooter's own half: flipped, it would look like a crease shot
          if (x < 0) { x = -x; y = -y; }
        } else {
          if (!p.shootingPlay || !(Number(p.pointsAttempted) >= 2) || x < 0 || x > 50 || y < -5.25 || y > 41.75) return; // free throws and full-court heaves beyond half-court are left out
          y = Math.round((y + 5.25) * 100) / 100; // ESPN reports y from the hoop (25, 0); court SVG puts the baseline at y = 0
          kind = p.scoringPlay ? 'make' : 'miss';
        }
        const pa = p.participants && p.participants[0] && p.participants[0].athlete;
        const who = (pa && (pa.displayName || (pa.id != null && athleteNames.get(String(pa.id))))) || '';
        const item = { teamId: tid, x, y, kind, who: String(who).slice(0, 60), period: p.period ? String(p.period.displayValue || '') : '', clock: String((p.clock && p.clock.displayValue) || '') };
        const wall = Date.parse(p.wallclock) || 0;
        if (wall) item.wall = wall;
        if (en) item.en = true;
        out.push(item);
      });
      return out.slice(0, 700);
    }

    /** ESPN's write-up of a finished game: { headline, text, url }, or null. */
    function recapOf(j) {
      const a = j.article;
      if (!a || a.type !== 'Recap' || typeof a.headline !== 'string') return null;
      // ESPN writes this one with http; the same page is there over https.
      const url = HP.safeUrl(String((a.links && a.links.web && a.links.web.href) || '').replace(/^http:\/\/(www\.)?espn\.com\//, 'https://www.espn.com/'));
      return { headline: a.headline.slice(0, 200), text: String(a.description || '').replace(/^\s*[—–-]+\s*/, '').slice(0, 400), url };
    }

    /** Scoring plays, three stars and the season series from a summary feed. */
    function summaryExtras(j) {
      const list = sport.scoring === 'scoringPlays' ? j.scoringPlays || [] : [];
      const walls = new Map(rawPlays(j).map((p) => [String(p.id), Date.parse(p.wallclock) || 0]));
      const goals = sport.scoring === 'plays' ? goalList(j) : list.map((p) => ({
        period: p.period ? (p.period.displayValue || (p.period.number ? periodText(p.period.number - 1) : '')) : '',
        clock: p.clock && p.clock.displayValue,
        text: p.text || (p.type && p.type.text) || '',
        teamId: p.team && String(p.team.id),
        away: Number(p.awayScore) || 0, home: Number(p.homeScore) || 0,
        at: Date.parse(p.wallclock) || walls.get(String(p.id)) || 0,
      }));
      const hdr = j.header && j.header.competitions && j.header.competitions[0];
      const stars = ((hdr && hdr.status && hdr.status.featuredAthletes) || [])
        .filter((f) => /star/i.test(f.name || '')).map((f) => ({ label: f.displayName, name: f.athlete && f.athlete.displayName, teamId: f.team && String(f.team.id) }));
      const series = Array.isArray(j.seasonseries) && j.seasonseries[0];
      // Soccer's is head to head across several seasons.
      const met = series && Array.isArray(series.events) ? series.events.length : 0;
      return { goals, stars, seriesSummary: series ? series.summary : '', seriesLabel: cfg.sport !== 'soccer' ? 'Season series' : met ? (met === 1 ? 'Last meeting' : `Last ${met} meetings`) : 'Head to head' };
    }

    const league = {
      id, name: cfg.name, short: cfg.short || cfg.name, sport: cfg.sport, college: !!cfg.college, contracts: !!cfg.contracts, webPath: cfg.webPath,
      teams: TEAMS,
      teamById: (tid) => BY_ID[String(tid)],
      seasonGames: cfg.seasonGames || 0,
      /** Seeds per conference that reach the playoffs (0 where ESPN's own playoff notes decide, or where seeds are not per conference). */
      playoffSpots: cfg.playoffSpots || 0,
      bracket: cfg.bracket || false,
      standingCols: standingCols(),
      standingMore: standingMore(),
      /** ESPN has nothing about single players here: no player pages, following or stats. */
      noPlayers: !!cfg.noPlayers,
      noSeasonDates: !!cfg.noSeasonDates,
      /** ESPN has no table for this league. */
      noStandings: !!cfg.noStandings,
      /** Column label for period index i. Overtimes read OT, 2OT, 3OT…; a hockey
          game decided by shootout labels its last column SO. */
      periodLabel(i, game) {
        if (sport.extraLabels === null || i < sport.periods) return String(i + 1);
        const total = game ? Math.max(game.away.linescores.length, game.home.linescores.length) : 0;
        if (cfg.sport === 'hockey' && game && i === total - 1 && /SO/.test(game.status)) return 'SO';
        if (cfg.sport === 'soccer' && game) {
          const pen = /pen/i.test(game.status);
          if (i === total - 1 && pen) return 'PEN';
          const etTotal = (pen ? total - 1 : total) - sport.periods;
          if (etTotal >= 2) return `ET${i - sport.periods + 1}`;
        }
        const extra = i - sport.periods;
        if (extra < sport.extraLabels.length - 1) return sport.extraLabels[extra];
        const base = sport.extraLabels[sport.extraLabels.length - 1];
        const n = extra - (sport.extraLabels.length - 1) + 1;
        return n === 1 ? base : `${n}${base}`;
      },
      statusAt,
      periods: sport.periods, // regulation periods (3 hockey, 4 basketball and football, 9 baseball, 2 soccer and college basketball)
      statPrefs: (pos) => sport.stats[pos] || sport.stats.default || [],
      lastGamePrefs: (pos) => (sport.lastGame ? (sport.lastGame[pos] || sport.lastGame.default) : []),

      async scoreboard(date, run) {
        const days = espnDaysFor(date);
        const lists = await Promise.all(days.map((d) => espnDay(d, run).catch((e) => (HP.ymd(d) === HP.ymd(date) ? Promise.reject(e) : []))));
        const seen = new Set();
        return lists.flat()
          .filter((g) => !seen.has(g.id) && seen.add(g.id) && HP.sameDay(new Date(g.date), date))
          .sort(sortGames);
      },

      async teamSchedule(teamId, run) {
        const games = await wrap(run, `${id}:sched2:${teamId}`, 10 * MIN, async () => {
          const url = `${SITE}/teams/${encodeURIComponent(teamId)}/schedule`;
          const j = await HP.fetchJSON(url);
          const events = (j.events || []).map(normalizeEvent).filter(Boolean);
          // A failure here fails the whole load, so the last full list is kept rather than overwritten by half of one.
          const add = async (query, optional) => {
            const req = HP.fetchJSON(`${url}?${query}`);
            const more = await (optional ? req.catch(() => ({})) : req);
            const seen = new Set(events.map((g) => g.id));
            (more.events || []).map(normalizeEvent).filter((g) => g && !seen.has(g.id)).forEach((g) => events.push(g));
          };
          // A game long past its start doesn't count as left, however the feed lists it.
          const left = () => events.some((g) => g.state !== 'post' && new Date(g.date).getTime() > Date.now() - 12 * 60 * MIN);
          // Soccer's default feed holds results only; the games still to come are a list of their own.
          if (cfg.sport === 'soccer') await add('fixture=true');
          else {
            // The default is one part of one season. In the postseason or offseason (types 3 and up) it has none of the season just played.
            const year = Number(j.season && j.season.year);
            if (year && Number(j.season.type) >= 3) {
              await add(`season=${year}&seasontype=2`);
              await add(`season=${year}&seasontype=3`);
            } else if (!left()) await add('seasontype=3', true); // with nothing left to play, the postseason (bowls, playoffs) may be next
          }
          return events.sort((a, b) => new Date(a.date) - new Date(b.date));
        });
        return catchUp(games, run);
      },

      /** This season's parts and their dates (see HP.readSeason). ESPN lists them with the standings, so the smallest table is asked for. */
      async season(run) {
        const NONE = 'no season dates'; // thrown, so an empty answer never replaces or outlives a good copy
        return wrap(run, `${id}:season`, 12 * 60 * MIN, async () => {
          // Lacrosse's season dates are whole calendar years; the days its games are on say when it is really played.
          if (cfg.sport === 'lacrosse') {
            const l = ((await HP.fetchJSON(`${SITE}/scoreboard`)).leagues || [])[0] || {};
            const days = (l.calendarType === 'day' && Array.isArray(l.calendar) ? l.calendar : []).map((d) => Date.parse(d)).filter(Number.isFinite);
            // The PLL's days take in its winter and international games, which would draw a season twice as long as its own.
            if (cfg.noSeasonDates || days.length < 2) throw new Error(NONE);
            return { label: String((l.season && (l.season.displayName || l.season.year)) || '').slice(0, 60), name: '', phases: [{ kind: 'regular', start: Math.min(...days), end: Math.max(...days) + 24 * 60 * MIN }], next: null };
          }
          // College hockey has no division groups: asking for one gets an empty answer.
          const q = cfg.college && cfg.sport !== 'hockey' ? `?group=${cfg.sport === 'football' ? 1 : 2}` : cfg.college ? '' : cfg.sport === 'soccer' ? '' : '?level=1';
          const [feed, board] = await Promise.all([
            HP.fetchJSON(`${SITE_V2}/standings${q}`),
            cfg.sport === 'soccer' ? HP.fetchJSON(`${SITE}/scoreboard`) : null, // its game days sharpen the dates: without them they can be months out
          ]);
          const l = board && board.leagues && board.leagues[0];
          const days = l && l.calendarType === 'day' && Array.isArray(l.calendar) ? l.calendar : [];
          const s = HP.readSeason(feed, cfg.sport, days);
          if (!s) throw new Error(NONE);
          return s;
        }).catch((err) => { if (err.message === NONE) return null; throw err; });
      },

      /** Returns { groups: [{ name, parent, rows }] } with rows ready to display. */
      async standings(run) {
        if (cfg.noStandings) return { groups: [], season: 0 };
        return wrap(run, `${id}:standings7`, 10 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE_V2}/standings?level=3`);
          const groups = [];
          const cols = standingCols();
          const more = standingMore();
          const cleanMore = (txt) => (cfg.sport === 'hockey' ? String(txt || '').replace(/,\s*0\s*PTS$/i, '') : txt);
          const walk = (n, parent) => {
            const entries = n.standings && n.standings.entries;
            if (entries && entries.length) {
              let rows = entries.map((e) => {
                const get = parseStats(e);
                const pct = pointPct(get);
                const cell = (key) => (key === 'pointPct' && pct !== null ? { text: fmtPct(pct), value: pct } : get(key));
                return {
                  teamId: String(e.team.id), abbr: e.team.abbreviation, name: e.team.displayName,
                  cells: cols.map(([, key]) => cell(key).text),
                  more: more.map(([, key]) => cleanMore(get(key).text)),
                  vals: cols.map(([, key]) => (key === 'gamesBehind' && cell(key).text === '-' ? 0 : cell(key).value)), // numbers for sorting; NaN where a column has none
                  sort: (sport.sortBy || []).map((k) => (k === 'pointPct' ? (pct ?? 0) : get(k).value)),
                  note: standingNote(e.note),
                  clinch: clinchOf(e),
                  seed: seedOf(get), // ESPN's own rank, with the league's tiebreakers already applied (NaN where the feed has none)
                  rec: { w: get('wins').value, l: get('losses').value, t: get('ties').value || 0, gp: get('gamesPlayed').value, pts: get('points').value },
                };
              });
              if (cfg.rankByRecord) rows = byRecord(rows, cols.findIndex(([label]) => label === 'PCT'));
              // Keep pro division rows in ESPN's tiebreaker-resolved seed order so every consumer (cards, team page, table) agrees.
              if (!cfg.college && rows.length > 0 && rows.every((r) => Number.isFinite(r.seed))) {
                rows = rows.map((r, i) => [r, i]).sort((a, b) => a[0].seed - b[0].seed || a[1] - b[1]).map((x) => x[0]);
              }
              groups.push({ name: String(n.name || '').replace(/ Division$/, ''), parent: parent || '', rows });
            }
            (n.children || []).forEach((c) => walk(c, n === j ? '' : n.name));
          };
          walk(j, '');
          const first = (j.children || [])[0] || {};
          const season = Number((first.standings || (((first.children || [])[0] || {}).standings) || {}).season) || 0;
          return cfg.rankByRecord ? { groups, season, unplaced: true } : { groups, season };
        });
      },

      /** The postseason for a season, see `bracket`: games by round for a knockout (NFL, college), or a list of series.
          Teams not yet decided have ids below zero. */
      async playoffs(season, run) {
        if (cfg.bracket === 'series') return this.playoffSeries(season, run);
        if (cfg.bracket === 'ncaa') {
          // The whole tournament comes in one reply (group 100 is the NCAA's own; 50 would be every Division I game).
          return wrap(run, `${id}:playoffs:${season}`, cfg.liveTtl, async () => {
            const j = await HP.fetchJSON(`${SITE}/scoreboard?seasontype=3&dates=${encodeURIComponent(season)}&groups=100&limit=200`, 25000);
            const all = (j.events || []).map(normalizeEvent).filter((g) => g && /Basketball Championship - /i.test(g.note));
            all.forEach((g) => { const parts = g.note.split(' - '); g.region = parts.length > 2 ? parts[1] : ''; });
            return NCAA_ROUNDS.map(([name, re]) => ({ name, games: all.filter((g) => re.test(g.note.split(' - ').pop())).sort((a, b) => new Date(a.date) - new Date(b.date)) }));
          });
        }
        // The college reply is every bowl game, so it is asked for less often.
        return wrap(run, `${id}:playoffs:${season}`, cfg.bracket === 'cfp' ? cfg.liveTtl : 25 * 1000, async () => {
          if (cfg.bracket === 'cfp') {
            // Every bowl comes in one reply; the playoff games are the ones ESPN's note calls so.
            const j = await HP.fetchJSON(`${SITE}/scoreboard?seasontype=3&dates=${encodeURIComponent(season)}&limit=200${groupsQ}`);
            const all = (j.events || []).map(normalizeEvent).filter((g) => g && /College Football Playoff/i.test(g.note));
            return [['First Round', /First Round/i], ['Quarterfinals', /Quarterfinal/i], ['Semifinals', /Semifinal/i], ['National Championship', /National Championship/i]]
              .map(([name, re]) => ({ name, games: all.filter((g) => re.test(g.note)).sort((a, b) => new Date(a.date) - new Date(b.date)) }));
          }
          const rounds = [[1, 'Wild Card'], [2, 'Divisional'], [3, 'Conference Championships'], [5, 'Super Bowl']]; // week 4 is the Pro Bowl
          return Promise.all(rounds.map(async ([week, name]) => {
            const j = await HP.fetchJSON(`${SITE}/scoreboard?seasontype=3&week=${week}&dates=${encodeURIComponent(season)}`);
            const games = (j.events || []).map(normalizeEvent).filter(Boolean);
            return { name, games: games.sort((a, b) => a.note.localeCompare(b.note) || new Date(a.date) - new Date(b.date)) };
          }));
        });
      },

      /** Playoff series, oldest round first: [{ round, conf, label, total (games it can go), games }]. ESPN has no list of them, so they are
          put together from the postseason games on the scoreboard, a month at a time. Wins are counted from those games (not ESPN's own
          series line), so a synced clock and spoiler settings apply to them too. */
      async playoffSeries(season, run) {
        const months = await Promise.all((cfg.seriesMonths || []).map((month) => {
          const start = new Date(Number(season), month - 1, 1);
          const left = start - Date.now();
          if (left > 14 * 24 * 60 * MIN) return []; // not on the schedule yet
          const over = Date.now() > +new Date(Number(season), month, 3);
          const key = `${id}:playoffs:${season}:${month}`;
          // A month's scoreboard is large, so it is asked for every minute only while a playoff game in it is on or about to be.
          const saved = HP.cache.stale(key);
          const busy = Array.isArray(saved) && saved.some((g) => g.state === 'in' || (g.state === 'pre' && Date.parse(g.date) - Date.now() < 15 * MIN));
          const loaded = wrap(run, key, over ? 6 * 60 * MIN : busy ? 55 * 1000 : 10 * MIN, async () => {
            const j = await HP.fetchJSON(`${SITE}/scoreboard?dates=${encodeURIComponent(season)}${String(month).padStart(2, '0')}&limit=500`, 25000);
            return (j.events || []).map((ev) => {
              const po = HP.playoffRound(((ev.competitions || [])[0] || {}).notes?.[0]?.headline, ev.season && ev.season.slug, Number(ev.season && ev.season.type));
              const g = po && Number(ev.season.year) === Number(season) && normalizeEvent(ev);
              if (!g) return null;
              const ser = ev.competitions[0].series;
              g.po = Object.assign(po, { total: Number(ser && ser.totalCompetitions) || 1 });
              return g;
            }).filter(Boolean);
          });
          // A month still to come has no results to lose: failing to read it must not hide the months that did load.
          return left > 0 ? loaded.catch((e) => { if (run && run.savedOnly) throw e; return []; }) : loaded;
        }));
        const series = new Map();
        months.flat().sort((a, b) => new Date(a.date) - new Date(b.date)).forEach((g) => {
          if (Number(g.home.id) < 0 && Number(g.away.id) < 0) return; // neither team is known yet
          const key = [g.po.round, g.po.conf, ...[g.home.id, g.away.id].sort()].join('|');
          if (!series.has(key)) series.set(key, { round: g.po.round, conf: g.po.conf, label: g.po.label, total: g.po.total, games: [] });
          series.get(key).games.push(g);
        });
        return [...series.values()];
      },

      async roster(teamId, run) {
        return wrap(run, `${id}:roster4:${teamId}`, 15 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE}/teams/${encodeURIComponent(teamId)}/roster`);
          const out = [];
          const season = j.season && j.season.year;
          const add = (a, grp) => out.push({
            id: String(a.id), name: a.displayName || a.fullName, jersey: a.jersey || '',
            pos: (a.position && a.position.abbreviation) || '', group: GROUPS[grp] || grp || (cfg.sport === 'soccer' && a.position && SOCCER_GROUPS[a.position.abbreviation]) || '',
            headshot: HP.safeUrl(a.headshot && a.headshot.href), teamId: String(teamId), age: Number(a.age) || 0,
            injury: injuryOf(a.injuries), contract: contractOf(a.contract, season),
          });
          (j.athletes || []).forEach((g) => { if (Array.isArray(g.items)) g.items.forEach((a) => add(a, g.position)); else if (g && g.id) add(g, ''); });
          return out;
        });
      },

      /** The roster without players who have left. ESPN's hockey rosters can keep someone whose contract ran out, marked active.
          Telling takes more feeds, which never hold a page up: `late` is called when they take someone off a list already given.
          Their failures are not the page's (no `run`), so it doesn't call itself out of date over them. */
      async squad(teamId, run, late) {
        const list = await this.roster(teamId, run);
        // The roster is newer than a saved answer, so only those still in doubt go: someone now listed as hurt is back.
        const without = (gone) => { const out = doubtful(list).filter((p) => (Array.isArray(gone) ? gone : []).includes(p.id)); return out.length ? list.filter((p) => !out.includes(p)) : list; };
        const saved = without(HP.cache.stale(`${id}:departed:${teamId}`));
        let given = null;
        const asked = departed(teamId, list).then(without, () => saved).then((now) => { if (given && late && now.length !== given.length) late(); return now; });
        given = await Promise.race([asked, new Promise((res) => { setTimeout(res, 250, saved); })]);
        return given;
      },

      /** The team ESPN has a player on now: { teamId, jersey }, or {} when that says nothing new. Never cached: an old answer
          could move a player back. A followed player is saved
          with the team they had then, so this is how a trade is noticed. `teamId` is '' for a soccer player who has left the league. */
      async playerTeam(playerId) {
        const j = await HP.fetchJSON(`${WEB}/athletes/${encodeURIComponent(playerId)}`);
        const a = j.athlete || {};
        const teamId = String((a.team && a.team.id) || '');
        if (!teamId) return {};
        if (league.teamById(teamId)) return { teamId, jersey: String(a.jersey || '') };
        // A club outside this league's list: only a domestic soccer league can be sure that means gone. Cups and the
        // World Cup list sides a player's own club need not be among.
        const own = cfg.path.replace('soccer/', ''), home = String((j.league && j.league.slug) || '');
        const domestic = (slug) => /^[a-z]{3}\.(\d|nwsl)$/.test(slug);
        return cfg.sport === 'soccer' && domestic(own) && domestic(home) && home !== own ? { teamId: '', jersey: '' } : {};
      },

      /** Season stat line + most recent game for one player. */
      async player(playerId, run) {
        return wrap(run, `${id}:player4:${playerId}`, 15 * MIN, async () => {
          const j = await HP.fetchJSON(`${WEB}/athletes/${encodeURIComponent(playerId)}/overview`);
          const s = j.statistics || {};
          const splits = Array.isArray(s.splits) ? s.splits : [];
          const SOCCER_SPLIT = { laliga: /la ?liga/i, bundesliga: /bundesliga/i, ligue1: /ligue 1/i, eredivisie: /eredivisie/i, epl: /premier league/i, seriea: /serie a/i, ucl: /champions league/i, uel: /europa league/i, efl: /championship/i, mls: /\bmls\b|major league soccer/i, nwsl: /nwsl/i, ligamx: /liga mx/i, arg: /liga profesional|primera/i, por: /liga portugal|primeira/i, lib: /libertadores/i, wc: /world cup/i };
          const splitRe = cfg.sport === 'soccer' && SOCCER_SPLIT[id];
          const season = (splitRe && splits.find((x) => splitRe.test(x.displayName || ''))) || splits.find((x) => /regular|season/i.test(x.displayName || '')) || splits[0];
          const stats = season ? (s.labels || []).map((label, i) => ({ label, title: colTitles(s)[i] || '', value: season.stats[i] })) : [];
          const games = [];
          const log = j.gameLog || {};
          const st0 = Array.isArray(log.statistics) && log.statistics[0];
          if (st0 && log.events) {
            (st0.events || []).slice(0, 1).forEach((e) => {
              const meta = log.events[e.eventId] || {};
              games.push({ id: String(e.eventId || ''), opp: meta.opponent && meta.opponent.abbreviation, oppId: String((meta.opponent && meta.opponent.id) || ''), atVs: meta.atVs, result: meta.gameResult, score: meta.score, stats: (st0.labels || []).map((l, i) => ({ label: l, title: colTitles(st0)[i] || '', value: e.stats[i] })) });
            });
          }
          return { stats, games };
        });
      },

      /** Everything the dedicated player page shows: { bio, splits: { labels, rows }, log: { labels, rows } }. */
      async playerFull(playerId, run) {
        return wrap(run, `${id}:playerfull4:${playerId}`, 15 * MIN, async () => {
          const [ov, bj] = await Promise.all([
            HP.fetchJSON(`${WEB}/athletes/${encodeURIComponent(playerId)}/overview`, 25000),
            HP.fetchJSON(`${WEB}/athletes/${encodeURIComponent(playerId)}`).catch(() => ({})),
          ]);
          const a = bj.athlete || {};
          const s = ov.statistics || {};
          const labels = Array.isArray(s.labels) ? s.labels.map(String) : [];
          const splits = (Array.isArray(s.splits) ? s.splits : []).map((x) => ({ name: String(x.displayName || ''), stats: (x.stats || []).map(String) })).filter((x) => x.stats.length);
          const log = ov.gameLog || {};
          const st0 = Array.isArray(log.statistics) && log.statistics[0];
          const metas = log.events || {};
          const rows = st0 ? (st0.events || []).slice(0, 10).map((e) => {
            const m = metas[e.eventId] || {};
            return { gameId: String(e.eventId), opp: (m.opponent && m.opponent.abbreviation) || '', oppId: String((m.opponent && m.opponent.id) || ''), atVs: m.atVs || '', result: m.gameResult || '', score: m.score || '', date: m.gameDate || '', stats: (e.stats || []).map(String) };
          }) : [];
          const team = a.team || {};
          const nextUp = (((ov.nextGame && ov.nextGame.league && ov.nextGame.league.events) || [])[0]) || null;
          const sides = (nextUp && Array.isArray(nextUp.competitors)) ? nextUp.competitors : [];
          const opp = sides.find((c) => String(c.id) !== String(team.id));
          const next = nextUp && nextUp.id && opp && sides.length === 2 && Number.isFinite(Date.parse(nextUp.date))
            ? { id: String(nextUp.id), date: nextUp.date, timeValid: nextUp.timeValid !== false, opp: String(opp.displayName || opp.abbreviation || ''), oppId: String(opp.id), atHome: opp.homeAway === 'away' } : null;
          const summary = a.statsSummary || {};
          const ranks = (Array.isArray(summary.statistics) ? summary.statistics : []).filter((x) => x && x.rankDisplayValue && x.displayValue != null)
            .slice(0, 6).map((x) => ({ label: String(x.shortDisplayName || x.abbreviation || x.displayName || ''), value: String(x.displayValue), rank: String(x.rankDisplayValue) }));
          const draft = a.displayDraft || (a.draft && a.draft.displayText) || '';
          return {
            bio: {
              id: String(playerId), name: a.displayName || a.fullName || '', jersey: a.displayJersey || (a.jersey ? '#' + a.jersey : ''),
              pos: (a.position && (a.position.displayName || a.position.abbreviation)) || '', posAbbr: (a.position && a.position.abbreviation) || '',
              teamId: String(team.id || ''), teamName: team.displayName || [team.location, team.name].filter(Boolean).join(' '),
              height: a.displayHeight || '', weight: a.displayWeight || '', age: Number(a.age) || 0,
              birthPlace: a.displayBirthPlace || '', draft, experience: (a.displayExperience || (a.experience && a.experience.displayValue)) || '',
              debutYear: Number(a.debutYear) || 0, status: (a.status && a.status.name) || '', injury: injuryOf(a.injuries),
              headshot: HP.safeUrl(a.headshot && a.headshot.href),
            },
            next, ranks: { title: String(summary.displayName || ''), rows: ranks },
            splits: { labels, titles: colTitles(s), rows: splits },
            log: { labels: st0 && Array.isArray(st0.labels) ? st0.labels.map(String) : [], titles: colTitles(st0), rows },
            note: (ov.rotowire && typeof ov.rotowire.headline === 'string') ? { headline: ov.rotowire.headline.slice(0, 200), story: String(ov.rotowire.story || '').slice(0, 500), date: Number.isFinite(Date.parse(ov.rotowire.published)) ? new Date(ov.rotowire.published).toISOString() : '' } : null,
          };
        });
      },

      /** Home and away, wins and losses and the like: { labels, rows: [{ name, stats }] }. */
      async playerSplits(playerId, run) {
        return wrap(run, `${id}:splits2:${playerId}`, 60 * MIN, async () => {
          const j = await HP.fetchJSON(`${WEB}/athletes/${encodeURIComponent(playerId)}/splits`);
          const pick = /^(home|road|away|vs\.? (left|right|division|conference)|wins(\/ties)?|losses|day|night)$/i;
          const rows = (Array.isArray(j.splitCategories) ? j.splitCategories : []).flatMap((c) => (Array.isArray(c.splits) ? c.splits : []))
            .filter((x) => x && pick.test(x.displayName || '') && Array.isArray(x.stats)).map((x) => ({ name: String(x.displayName), stats: x.stats.map(String) }));
          return { labels: Array.isArray(j.labels) ? j.labels.map(String) : [], titles: colTitles(j), rows };
        }, 'soft');
      },

      /** Season by season, past teams and awards: { tables: [{ title, labels, rows: [{ season, team, stats }], totals }], history: [{ teamId, name, seasons }], awards: [{ name, count, seasons }] }. */
      async playerCareer(playerId, run) {
        return wrap(run, `${id}:career3:${playerId}`, 6 * 60 * MIN, async () => {
          const url = `${WEB}/athletes/${encodeURIComponent(playerId)}`;
          // Soccer players have a history but no stats here (ESPN answers 404). Any other failure fails the load, so half a career is never saved.
          const missing = (err) => { if (err.status === 404) return {}; throw err; };
          const [s, b] = await Promise.all([HP.fetchJSON(`${url}/stats`).catch(missing), HP.fetchJSON(`${url}/bio`).catch(missing)]);
          const teams = Object.values(s.teams || {});
          const abbr = (tid) => { const t = BY_ID[String(tid)] || teams.find((x) => String(x.id) === String(tid)); return (t && (t.abbr || t.abbreviation)) || ''; };
          const tables = (Array.isArray(s.categories) ? s.categories : []).filter((c) => c && Array.isArray(c.labels) && Array.isArray(c.statistics) && c.statistics.length && !/misc|expanded|advanced|scoring/i.test(c.name || ''))
            .slice(0, 2).map((c) => ({
              title: String(c.displayName || 'Career').trim(), labels: colLabels(c.names, c.labels), titles: colTitles(c),
              rows: c.statistics.map((x) => ({ season: String((x.season && (x.season.displayName || x.season.year)) || ''), team: abbr(x.teamId), stats: (x.stats || []).map(String) })).reverse(),
              totals: Array.isArray(c.totals) ? c.totals.map(String) : [],
            }));
          const history = (Array.isArray(b.teamHistory) ? b.teamHistory : []).filter((t) => t && t.displayName).slice(0, 20)
            .map((t) => ({ teamId: String(t.id || ''), name: String(t.displayName), seasons: String(t.seasons || '') }));
          const awards = (Array.isArray(b.awards) ? b.awards : []).filter((a) => a && a.name).slice(0, 30)
            .map((a) => ({ name: String(a.name), count: String(a.displayCount || ''), seasons: (Array.isArray(a.seasons) ? a.seasons : []).map(String).slice(0, 20) }));
          return { tables, history, awards };
        }, 'soft');
      },

      /** The groups that have a full stat table ('batting', 'passing', ...), with each one's starting column. None for soccer. */
      statGroups: (!cfg.noPlayers && STAT_GROUPS[cfg.sport]) || null,
      /** A stat table's name in its address ('goalies'), and the group an address means. ESPN's own names still work, for old links. */
      statSlug: (group) => (STAT_SLUGS[cfg.sport] || {})[group] || group,
      statGroupFrom(slug) {
        const own = STAT_SLUGS[cfg.sport] || {};
        const moved = STAT_MOVED[cfg.sport] || {};
        const g = Object.keys(own).find((k) => own[k] === slug) || (Object.hasOwn(moved, slug) ? moved[slug] : slug);
        return Object.hasOwn(league.statGroups || {}, g) ? g : '';
      },
      /** Which way a column sorts when first chosen. */
      fewestFirst: (stat) => FEWEST_FIRST.test(stat),
      /** The column a table starts sorted by, and whether a column can be sorted at all. */
      statStart: (group) => (cfg.college && cfg.sport === 'basketball' ? COLLEGE_HOOPS_START : STAT_GROUPS[cfg.sport] || {})[group] || '',
      canSort: (stat) => !(cfg.college && cfg.sport === 'basketball' && A_RATE.test(stat)),
      /** The table a leaders category (its `key`) is found in. */
      statGroupOf(key) {
        const t = DEEP[cfg.sport];
        const groups = Object.keys(STAT_GROUPS[cfg.sport] || {});
        // Hockey wins are a goalie's, listed by ESPN under the general group.
        const g = (cfg.sport === 'hockey' && key === 'wins' ? 'defensive' : GROUP_OF[key]) || (t && t.has(key) ? t.get(key).path.split('.')[0] : '');
        return groups.includes(g) ? g : groups[0] || '';
      },
      /** The table a player at this position (ESPN's abbreviation) belongs in. */
      statGroupAt: (pos) => (POSITION_GROUP[cfg.sport] || {})[pos] || Object.keys(STAT_GROUPS[cfg.sport] || {})[0] || '',

      /** What the position filter offers beside a table: { all, list: [{ key, label, group }] }. `group` is the table that position is in, another one
          when hockey's goalies and skaters switch places; `all` is '' where the table holds one position only. */
      statPositions(group) {
        const list = STAT_POSITIONS[posSport] || [];
        const here = list.filter((p) => p.in.includes(group));
        const shown = cfg.sport === 'hockey' ? list : here;
        return { all: cfg.sport !== 'hockey' ? 'All positions' : here.length > 1 ? 'All skaters' : '', list: shown.map((p) => ({ key: p.key, label: p.label, group: p.in.includes(group) ? group : p.in[0] })) };
      },
      /** ESPN answers men's college basketball with an error when asked for a position across the whole league; one team's list is filtered here. */
      positionNeedsTeam: id === 'ncaam',

      /** One page of every player's numbers in a group, sorted by one column: { season, groups: [{ key, name }], cols: [{ key, label, title }], rows: [{ id, name, teamId, team, pos, stats }], pages, total, unranked }.
          `team` (an id) and `pos` (a key from statPositions) narrow it. `unranked` says a rate was sorted with players ESPN does not count as qualified. */
      async statTable(group, sort, asc, page, run, { team = '', pos = '' } = {}) {
        const ids = ((STAT_POSITIONS[posSport] || []).find((p) => p.key === pos && p.in.includes(group)) || {}).ids;
        if (team) {
          const all = await teamTable(group, team, run);
          const at = all.cols.findIndex((c) => c.key === sort);
          const num = (x) => HP.tables.value(x.stats[at] ?? '');
          const rows = all.rows.filter((x) => !ids || ids.includes(x.pos)).sort((a, b) => {
            const x = num(a), y = num(b);
            if (Number.isFinite(x) !== Number.isFinite(y)) return Number.isFinite(x) ? -1 : 1; // no number: always last
            return Number.isFinite(x) ? (asc ? x - y : y - x) : 0;
          });
          return Object.assign({}, all, { rows, pages: 1, total: rows.length, unranked: A_RATE.test(sort) });
        }
        return wrap(run, `${id}:table4:${group}:${sort}:${asc ? 'a' : 'd'}:${page}:${ids ? pos : ''}`, 60 * MIN, async () => {
          const view = (STAT_VIEWS[cfg.sport] || {})[group] || {};
          const lent = [view.first, ...(view.after || []), view.last].find((x) => x && x.keys.includes(sort));
          const from = lent ? lent.sortAs || lent.group : group;
          let season = '';
          const ask = (everyone) => HP.fetchJSON(`${WEB}/statistics/byathlete?limit=${STAT_PAGE}&page=${page}&sort=${encodeURIComponent(`${from}.${(SORT_AS[cfg.sport] || {})[sort] || sort}`)}:${asc ? 'asc' : 'desc'}${view.only ? `&category=${encodeURIComponent(view.only)}` : ''}${ids ? `&position=${ids.join(',')}` : ''}${everyone ? '&isqualified=false' : ''}${season}`, 20000, 2);
          const rate = A_RATE.test(sort);
          let j = await ask(!rate);
          if ((season = regular(j))) j = await ask(!rate); // the regular season, like the leaders
          // Nobody qualifies (relief pitchers, or the first days of a season): everyone, rather than an empty table.
          const unranked = rate && !!j.pagination && !j.pagination.count;
          if (unranked) j = await ask(true);
          return Object.assign(readTable(j, group), { pages: Number(j.pagination && j.pagination.pages) || 1, unranked });
        }, 'soft');
      },

      /** This season's team stats with their league ranking: { season, teams: n, rows: [{ label, value, rank }] } for one team, or null. */
      async teamStats(teamId, run) {
        const spec = cfg.noPlayers ? null : TEAM_STATS[cfg.sport];
        // ESPN's college basketball list stops at 400 of the teams, so a rank in it would be wrong.
        if (!spec || (cfg.college && cfg.sport === 'basketball')) return null;
        // One list covers the whole league, so it is kept, trimmed to what is shown, for every team page of the league.
        const all = await wrap(run, `${id}:teamstats`, 6 * 60 * MIN, async () => {
          const j = await HP.fetchJSON(`${WEB.replace(/\/$/, '')}/statistics/byteam?seasontype=2&limit=${cfg.college ? 400 : 40}`, 25000);
          const names = {};
          (Array.isArray(j.categories) ? j.categories : []).forEach((c) => { if (Array.isArray(c.names)) names[c.name] = c.names; });
          const teams = {};
          (Array.isArray(j.teams) ? j.teams : []).forEach((t) => {
            teams[String(t.team && t.team.id)] = spec.map(([, cat, side, stat]) => {
              const c = (t.categories || []).find((x) => x.name === cat && String(x.displayName || '').startsWith(side));
              const i = stat.split('|').map((s) => (names[cat] || []).indexOf(s)).find((n) => n >= 0);
              const value = c && i !== undefined && c.values ? c.values[i] : null;
              return typeof value === 'number' && Number.isFinite(value) ? value : null;
            });
          });
          return { season: Number(j.requestedSeason && j.requestedSeason.year) || 0, teams };
        }, 'soft');
        const mine = all.teams[String(teamId)];
        if (!mine) return null;
        const text = (v, label) => (/average|%$/i.test(label) && v < 1.5 ? v.toFixed(3).replace(/^0/, '') : /ERA|WHIP|Goals/.test(label) ? v.toFixed(2) : String(Math.round(v * 10) / 10));
        const list = Object.values(all.teams);
        const rank = (i, [, , side, stat]) => 1 + list.filter((t) => t[i] != null && (side === 'Opponent' || LOWER_IS_BETTER.test(stat) ? t[i] < mine[i] : t[i] > mine[i])).length;
        return { season: all.season, teams: list.length, rows: spec.map((x, i) => mine[i] != null && { label: x[0], value: text(mine[i], x[0]), rank: rank(i, x) }).filter(Boolean) };
      },

      /** A team's latest signings and moves, newest first: [{ date, text }]. Pro leagues only. */
      async transactions(teamId, run) {
        if (cfg.college || cfg.sport === 'soccer') return [];
        return wrap(run, `${id}:moves:${teamId}`, 60 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE}/transactions?team=${encodeURIComponent(teamId)}`);
          return (Array.isArray(j.transactions) ? j.transactions : [])
            .filter((x) => x && typeof x.description === 'string' && Number.isFinite(Date.parse(x.date)))
            .sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 8)
            .map((x) => ({ date: x.date, text: x.description.slice(0, 300) }));
        }, 'soft');
      },

      async news(teamId, run, deep) {
        // A team's own feed is about that team, whatever order ESPN lists a story's categories in.
        const teamOfStory = (a) => {
          if (teamId) return String(teamId);
          const c = (Array.isArray(a.categories) ? a.categories : []).find((x) => x && x.type === 'team' && x.teamId); return c ? String(c.teamId) : ''; };
        return wrap(run, `${id}:news3:${teamId || 'all'}${deep ? ':50' : ''}`, 10 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE}/news?limit=${deep ? 50 : 20}${teamId ? '&team=' + encodeURIComponent(teamId) : ''}`);
          return (j.articles || []).map((a) => ({
            id: String(a.id), headline: a.headline, published: Number.isFinite(Date.parse(a.published)) ? a.published : '',
            description: typeof a.description === 'string' ? a.description.slice(0, 240) : '',
            // ESPN's college basketball previews link to http://www.espn.com/...; that host serves https, so upgrade it rather than drop the story.
            url: HP.safeUrl(String((a.links && a.links.web && a.links.web.href) || '').replace(/^http:\/\/((?:www\.)?espn\.com\/)/i, 'https://$1')),
            image: HP.safeUrl(a.images && a.images[0] && a.images[0].url),
            league: id,
            kind: a.type === 'Media' ? 'video' : 'story', // ESPN's Media items are video clips; everything else is an article
            teamId: teamOfStory(a),
          })).filter((a) => a.url && a.headline);
        }, deep ? 'soft' : true);
      },

      /** Scoring summary + extras for one game. */
      async gameDetail(gameId, live, run) {
        return wrap(run, `${id}:game3:${gameId}`, live ? 15 * 1000 : 30 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE}/summary?event=${encodeURIComponent(gameId)}`);
          return summaryExtras(j);
        });
      },

      /** The plays of a game in progress, for celebrations and hockey power plays: [{ id, teamId, period, clock, type, text,
          minutes (penalties), strength, scoring, away, home, wall, kind }], oldest first. */
      async livePlays(gameId, run) {
        return wrap(run, `${id}:live:${gameId}`, 10 * 1000, async () => {
          const j = await HP.fetchJSON(`${SITE}/summary?event=${encodeURIComponent(gameId)}`);
          return liveList(j);
        }, false);
      },

      /** Everything the dedicated game page shows, from one summary feed:
          { game, info, teamStats, box, leaders, plays, goals, stars, seriesSummary }. */
      async gameFull(gameId, live, run) {
        return wrap(run, `${id}:gamefull14:${gameId}`, live ? (HP.sync.lag(id, gameId) ? 4 : 15) * 1000 : 5 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE}/summary?event=${encodeURIComponent(gameId)}`, 25000, 1, false);
          const hc = j.header && j.header.competitions && j.header.competitions[0];
          if (!hc) throw new Error('Game not found');
          const gi = j.gameInfo || {};
          const bc = [...new Set((Array.isArray(hc.broadcasts) ? hc.broadcasts : []).map((b) => (b.media && b.media.shortName) || (b.names && b.names[0])).filter(Boolean))];
          const venue = gi.venue ? [gi.venue.fullName, gi.venue.address && [gi.venue.address.city, gi.venue.address.state].filter(Boolean).join(', ')].filter(Boolean).join(', ') : '';
          const game = normalizeEvent({ id: gameId, date: hc.date || (j.header && j.header.date), timeValid: j.header && j.header.timeValid, season: j.header.season, competitions: [Object.assign({}, hc, { venue: undefined })] });
          if (!game) throw new Error('Game not found');
          game.venue = venue; game.broadcasts = bc;
          if (!game.note && typeof j.header.gameNote === 'string') game.note = j.header.gameNote.slice(0, 100);
          if (game.state === 'post' && !game.highlight) game.highlight = clipUrl(j.videos, true);
          if (gi.venue && gi.venue.address) { game.place = { city: String(gi.venue.address.city || ''), state: String(gi.venue.address.state || ''), country: String(gi.venue.address.country || '') }; game.indoor = typeof gi.venue.indoor === 'boolean' ? gi.venue.indoor : null; }
          game.outdoorSport = ['football', 'baseball', 'soccer'].includes(cfg.sport);
          const pc = Array.isArray(j.pickcenter) && j.pickcenter[0];
          if (pc && pc.details) game.odds = { details: String(pc.details), overUnder: pc.overUnder };
          const t = (x) => String((x && x.team && x.team.id) || '');
          const box = (j.boxscore && Array.isArray(j.boxscore.players) ? j.boxscore.players : []).map((tp) => ({
            teamId: t(tp),
            groups: (Array.isArray(tp.statistics) ? tp.statistics : []).map((g) => ({
              name: String(g.name || g.type || ''),
              labels: (g.labels || []).map(String),
              titles: (g.descriptions || []).map(String),
              totals: Array.isArray(g.totals) ? g.totals.map(String) : [],
              rows: (Array.isArray(g.athletes) ? g.athletes : []).filter((a) => a.athlete && Array.isArray(a.stats) && a.stats.length).slice(0, 40).map((a) => ({
                id: String(a.athlete.id || ''), name: a.athlete.displayName || a.athlete.shortName || '', short: a.athlete.shortName || a.athlete.displayName || '',
                pos: (a.athlete.position && a.athlete.position.abbreviation) || '', jersey: a.athlete.jersey || '',
                headshot: HP.safeUrl(a.athlete.headshot && a.athlete.headshot.href),
                starter: !!a.starter, stats: a.stats.map(String),
              })),
            })).filter((g) => g.rows.length),
          }));
          const teamStats = (j.boxscore && Array.isArray(j.boxscore.teams) ? j.boxscore.teams : []).map((tt) => ({
            teamId: t(tt),
            stats: (Array.isArray(tt.statistics) ? tt.statistics : []).filter((x) => x.label && x.displayValue != null).map((x) => ({ label: String(x.label), value: statText(x) }))
              .filter((x, i, all) => all.findIndex((y) => y.label === x.label && y.value === x.value) === i), // football lists interceptions twice
          }));
          const leaders = (Array.isArray(j.leaders) ? j.leaders : []).map((tl) => ({
            teamId: t(tl),
            cats: (Array.isArray(tl.leaders) ? tl.leaders : []).map((c) => {
              const top = Array.isArray(c.leaders) && c.leaders[0];
              if (!top || !top.athlete) return null;
              return { label: String(c.displayName || c.name || ''), value: String(top.displayValue ?? ''), id: String(top.athlete.id || ''), name: top.athlete.displayName || top.athlete.shortName || '', headshot: HP.safeUrl(top.athlete.headshot && top.athlete.headshot.href), pos: (top.athlete.position && top.athlete.position.abbreviation) || '' };
            }).filter(Boolean),
          })).filter((x) => x.cats.length);
          const w = gi.weather;
          const info = {
            attendance: Number(gi.attendance) || 0,
            officials: (Array.isArray(gi.officials) ? gi.officials : []).map((o) => o.displayName || o.fullName).filter(Boolean).slice(0, 6),
            weather: w ? [w.displayValue, w.temperature != null ? `${w.temperature}°` : ''].filter(Boolean).join(', ') : '',
          };
          const injuries = (Array.isArray(j.injuries) ? j.injuries : []).map((ti) => ({
            teamId: t(ti),
            rows: (Array.isArray(ti.injuries) ? ti.injuries : []).map((x) => {
              const a = (x && x.athlete) || {};
              const injury = injuryOf([x]);
              return injury && a.id ? { id: String(a.id), name: a.displayName || a.fullName || '', pos: (a.position && a.position.abbreviation) || '', injury } : null;
            }).filter(Boolean),
          })).filter((x) => x.rows.length);
          game.powerPlay = powerPlayOf(j, game);
          return Object.assign({ timeline: timelineOf(j, game), halves: cfg.sport === 'baseball', game, info, injuries, teamStats, box, leaders, plays: playList(j), shots: shotList(j), winProb: winProb(j), lineups: lineupList(j), projection: projectionOf(j), form: formList(j), recap: game.state === 'post' ? recapOf(j) : null }, summaryExtras(j));
        });
      },

      /** College polls: [{ name, short, rows: [{ rank, prev, teamId, abbr, name, record, points, firstVotes }] }]. */
      async rankings(run) {
        if (!cfg.college) return [];
        return wrap(run, `${id}:rankings`, 60 * MIN, async () => {
          const j = await HP.fetchJSON(`${SITE}/rankings`);
          return (Array.isArray(j.rankings) ? j.rankings : []).map((r) => ({
            name: String(r.name || 'Poll'),
            short: String(r.shortName || r.name || 'Poll').replace(/ Poll$/, ''),
            rows: (Array.isArray(r.ranks) ? r.ranks : []).map((x) => {
              const t = x.team || {};
              const known = BY_ID[String(t.id)] || {};
              return {
                rank: Number(x.current) || 0, prev: Number(x.previous) || 0,
                teamId: String(t.id || ''), abbr: t.abbreviation || known.abbr || '',
                name: known.city || t.location || t.name || t.nickname || '',
                record: x.recordSummary || '', points: Number(x.points) || 0, firstVotes: Number(x.firstPlaceVotes) || 0,
              };
            }).filter((x) => x.rank > 0).slice(0, 25),
          })).filter((p) => p.rows.length);
        });
      },

      /** Season stat leaders, league-wide or for one team: [{ name, abbr, rows: [{ id, name, teamId, value, headshot }] }]. The feed is large, so it is cached for hours. */
      async leaders(teamId, run, deep) {
        if (!teamId && cfg.sport === 'soccer' && (cfg.noLeaders || cfg.noLeagueLeaders)) {
          // ESPN's leaders feed has nothing for these; its statistics feed lists the top scorers and assisters.
          return wrap(run, `${id}:scorers${deep ? ':all' : ''}`, 6 * 60 * MIN, async () => {
            const j = await HP.fetchJSON(`${SITE}/statistics`, 20000, 2);
            return (Array.isArray(j.stats) ? j.stats : []).map((c) => ({
              name: String(c.displayName || c.name || ''), key: String(c.name || ''), abbr: String(c.abbreviation || c.shortDisplayName || ''),
              rows: (Array.isArray(c.leaders) ? c.leaders : []).slice(0, deep ? 50 : 5).map((x) => {
                const a = x.athlete || {};
                return { id: String(a.id || ''), name: a.displayName || '', short: a.shortName || a.displayName || '', teamId: String((a.team && a.team.id) || ''), value: String(x.value ?? ''), headshot: HP.safeUrl(a.headshot && a.headshot.href) };
              }).filter((x) => x.name),
            })).filter((c) => c.name && c.rows.length);
          });
        }
        if (teamId && cfg.noLeaders && cfg.sport === 'soccer') {
          return wrap(run, `${id}:squadleaders:${teamId}${deep ? ':all' : ''}`, 60 * MIN, async () => {
            const j = await HP.fetchJSON(`${SITE}/teams/${encodeURIComponent(teamId)}/roster`);
            const squad = (j.athletes || []).filter((a) => a && a.id).map((a) => {
              const cats = (a.statistics && a.statistics.splits && a.statistics.splits.categories) || [];
              return { a, get: (block, stat) => { const c = cats.find((x) => x.name === block); const s = c && (c.stats || []).find((x) => x.name === stat); return s ? Number(s.value) : 0; } };
            });
            return SOCCER_TEAM_STATS.map(([name, key, abbr, block, stat]) => ({
              name, key, abbr,
              rows: squad.map((p) => ({ p, v: p.get(block, stat) })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v).slice(0, deep ? 50 : 5).map(({ p, v }) => ({
                id: String(p.a.id), name: p.a.displayName || '', short: p.a.shortName || p.a.displayName || '', teamId: String(teamId), value: String(v), headshot: HP.safeUrl(p.a.headshot && p.a.headshot.href),
              })).filter((x) => x.name),
            })).filter((c) => c.rows.length).map((c) => ({ ...c, complete: c.rows.length < (deep ? 50 : 5) }));
          });
        }
        if (cfg.noLeaders || (!teamId && cfg.noLeagueLeaders)) return []; // ESPN has no leaders feed for this league (it answers 404 or empty)
        // With a team: that team's leaders, a much smaller feed. `deep` asks for as many as there are instead of the top 5: the top 10 here (ESPN answers with an error above about 10), and up to 50 from the soccer statistics feed or a squad.
        const key = `${id}:leaders4${teamId ? ':' + teamId : ''}${deep ? ':10' : ''}`;
        let playoff = false;
        const out = await wrap(run, key, (teamId ? 60 : 6 * 60) * MIN, async () => {
          const url = (n) => `https://site.api.espn.com/apis/site/v3/sports/${cfg.path}/leaders?limit=${n}${teamId ? '&team=' + encodeURIComponent(teamId) : ''}`;
          // In the postseason and after it, ESPN's pro feeds switch to playoff numbers, a few games' worth: ask for the regular season.
          // College feeds keep whole-season totals, and soccer numbers its season types its own way.
          const get = async (n) => {
            const first = await HP.fetchJSON(url(n), 20000, 2);
            const s = first.requestedSeason;
            const after = !cfg.college && cfg.sport !== 'soccer' && s && s.type && Number(s.type.type) >= 3 && Number(s.year);
            if (!after) return first;
            try { return await HP.fetchJSON(`${url(n)}&season=${Number(s.year)}&seasontype=2`, 20000, 2); } catch (e) {
              if (HP.cache.stale(key) !== undefined) throw e; // the saved regular season is better than a few playoff games
              playoff = true; return first;
            }
          };
          const j = deep ? await get(10).catch(() => get(5)) : await get(5);
          const cats = (j.leaders && Array.isArray(j.leaders.categories)) ? j.leaders.categories : [];
          const seen = new Set(); // soccer lists some categories twice (Goals, Assists): keep the first
          return cats.filter((c) => { const k = String(c.displayName || c.name || ''); if (k && seen.has(k)) return false; seen.add(k); return true; }).map((c) => ({
            name: String(c.displayName || c.name || ''),
            key: String(c.name || ''),
            abbr: String(c.abbreviation || c.shortDisplayName || ''),
            rows: (Array.isArray(c.leaders) ? c.leaders : []).slice(0, deep ? 10 : 5).map((x) => {
              const a = x.athlete || {};
              const team = x.team || a.team || {};
              return {
                id: String(a.id || ''), name: a.displayName || a.fullName || '', short: a.shortName || a.displayName || '',
                teamId: String(team.id || ''), value: leaderText(cfg.sport, String(c.name || ''), x),
                headshot: HP.safeUrl(a.headshot && a.headshot.href),
              };
            }).filter((x) => x.name),
          })).filter((c) => c.name && c.rows.length);
        });
        if (playoff) HP.cache.prune((k) => k === key); // shown once, then asked for again
        return out;
      },

      /** A hockey team's season leader in shots on goal, shaped like one of leaders()'s lists (the leaders feed has no shots). */
      async shotLeaders(teamId, run) {
        if (cfg.noPlayers) return [];
        return wrap(run, `${id}:shotleaders:${teamId}`, 60 * MIN, async () => {
          const url = `${SITE}/teams/${encodeURIComponent(teamId)}/athletes/statistics`;
          let j = await HP.fetchJSON(url, 20000, 2);
          const s = j.requestedSeason;
          // As in leaders(): in the postseason and after it, ask for the regular season.
          if (s && Number(s.type) >= 3 && Number(s.year)) j = await HP.fetchJSON(`${url}?season=${Number(s.year)}&seasontype=2`, 20000, 2);
          let best = 0, top = null;
          (Array.isArray(j.results) ? j.results : []).forEach((list) => (list.leaders || []).forEach((x) => {
            const stat = (x.statistics || []).flatMap((c) => c.stats || []).find((y) => y.name === 'shotsTotal');
            if (stat && Number(stat.value) > best) { best = Number(stat.value); top = x.athlete || {}; }
          }));
          const name = top && (top.displayName || top.fullName);
          return name ? [{ key: 'shots', rows: [{ id: String(top.id || ''), name, value: String(best), headshot: HP.safeUrl(top.headshot && top.headshot.href) }] }] : [];
        });
      },

      /** Whether this stat (a leaders category's `key`) can be listed past the top 10. */
      hasDeepLeaders(key) {
        const t = DEEP[cfg.sport];
        return !!t && t.has(key) && !(cfg.college && cfg.sport === 'basketball' && t.get(key).how !== 'c');
      },

      /** One page (25 players) of the whole league's list for a stat, best first: { rows: [same as leaders()], pages: how many pages there are }. */
      async deepLeaders(key, page, run) {
        const { path, how } = DEEP[cfg.sport].get(key);
        const [group, stat] = path.split('.');
        return wrap(run, `${id}:deep:${key}:${page}`, 6 * 60 * MIN, async () => {
          const url = `https://site.web.api.espn.com/apis/common/v3/sports/${cfg.path}/statistics/byathlete?limit=${DEEP_PAGE}&page=${page}&sort=${path}:${how === 'a' ? 'asc' : 'desc'}${how === 'c' ? '&isqualified=false' : ''}`;
          let j = await HP.fetchJSON(url, 20000, 2);
          const season = regular(j); // the regular season, like the top 10 this list continues (see leaders)
          if (season) j = await HP.fetchJSON(url + season, 20000, 2);
          const meta = (Array.isArray(j.categories) ? j.categories : []).find((c) => c.name === group);
          const at = meta && Array.isArray(meta.names) ? meta.names.indexOf(stat) : -1;
          if (at < 0) throw new Error('ESPN no longer lists this stat');
          const rows = (Array.isArray(j.athletes) ? j.athletes : []).map((x) => {
            const a = x.athlete || {};
            const c = (Array.isArray(x.categories) ? x.categories : []).find((y) => y.name === group) || {};
            return {
              id: String(a.id || ''), name: a.displayName || '', short: a.shortName || a.displayName || '',
              teamId: String(a.teamId || ''), value: String((c.totals && c.totals[at]) ?? ''),
              headshot: HP.safeUrl(a.headshot && a.headshot.href),
            };
          }).filter((x) => x.name);
          return { rows, pages: Number(j.pagination && j.pagination.pages) || 1 };
        }, 'soft'); // extra pages are the first to go when storage is short
      },
    };
    return league;
  }

  /* ---------- tournament and series playoffs ---------- */
  // The NCAA's rounds as ESPN's notes name them ("... Championship - East Region - Sweet 16"); the opening round was the First Four until 2027.
  const NCAA_ROUNDS = [['Opening Round', /Opening Round|First Four/i], ['1st Round', /1st Round|First Round/i], ['2nd Round', /2nd Round|Second Round/i],
    ['Sweet 16', /Sweet (16|Sixteen)/i], ['Elite 8', /Elite (8|Eight)/i], ['Final Four', /Final Four/i], ['National Championship', /National Championship/i]];
  const MLB_ROUNDS = { WC: 'Wild Card Series', DS: 'Division Series', CS: 'Championship Series' };
  const MLS_ROUNDS = [['Wild Card', /wild-card/], ['Round One', /round-one/], ['Conference Semifinals', /semifinals/], ['Conference Finals', /---final$/], ['MLS Cup', /^mls-cup$/]];
  /** Which round (and conference or league) a postseason game belongs to, from its note or, for MLS, its season slug. Null for any other game. */
  HP.playoffRound = (note, slug, type) => {
    const mls = MLS_ROUNDS.find(([, re]) => re.test(slug || ''));
    if (mls) { const side = /^(eastern|western)-/.exec(slug); return { round: mls[0], conf: side ? (side[1] === 'eastern' ? 'East' : 'West') : '', label: '' }; }
    // Older notes write "GAME 3", an en dash or "FINALS": one series must not split over them.
    const head = String(note || '').split(/\s[-–]\s+game\b/i)[0].replace(/\bFINALS\b/, 'Finals').trim();
    if (type !== 3 && type !== 5) return null;
    if (!head) return null;
    if (type === 5 || /play-in/i.test(head)) return { round: 'Play-In', conf: (/\b(East|West)\b/.exec(head) || [])[1] || '', label: head.split(' - ').pop() };
    const mlb = /^(AL|NL)(WC|DS|CS)$/.exec(head);
    if (mlb) return { round: MLB_ROUNDS[mlb[2]], conf: mlb[1], label: '' };
    const side = /^(East|West)(?:ern Conference)? (.+)$/.exec(head);
    if (!side) return { round: head, conf: '', label: '' };
    const round = /^(semi)?finals?$/i.test(side[2]) ? `Conference ${/^semi/i.test(side[2]) ? 'Semifinals' : 'Finals'}` : side[2];
    return { round, conf: side[1], label: '' };
  };

  /* ---------- the leagues ---------- */
  const LEAGUES = [
    { seasonGames: 17, playoffSpots: 7, bracket: true, contracts: true, id: 'nfl', name: 'NFL', sport: 'football', path: 'football/nfl', webPath: 'nfl' },
    { bracket: 'series', seriesMonths: [4, 5, 6], seasonGames: 82, playoffSpots: 6, contracts: true, id: 'nba', name: 'NBA', sport: 'basketball', path: 'basketball/nba', webPath: 'nba' },
    { bracket: 'series', seriesMonths: [9, 10, 11], seasonGames: 162, playoffSpots: 6, id: 'mlb', name: 'MLB', sport: 'baseball', path: 'baseball/mlb', webPath: 'mlb' },
    { bracket: 'series', seriesMonths: [4, 5, 6], staleRosters: true, seasonGames: 82, playoffSpots: 8, id: 'nhl', name: 'NHL', sport: 'hockey', path: 'hockey/nhl', webPath: 'nhl' },
    { id: 'ncaaf', name: 'College Football', short: 'NCAAF', sport: 'football', path: 'football/college-football', webPath: 'college-football', college: true, groups: 80, liveTtl: 55 * 1000, bracket: 'cfp' },
    { bracket: 'ncaa', id: 'ncaam', name: "Men's College Basketball", short: 'NCAAM', sport: 'basketball', path: 'basketball/mens-college-basketball', webPath: 'mens-college-basketball', college: true, groups: 50, liveTtl: 55 * 1000, overrides: { periods: 2, periodName: 'H' } },
    { bracket: 'ncaa', id: 'ncaaw', name: "Women's College Basketball", short: 'NCAAW', sport: 'basketball', path: 'basketball/womens-college-basketball', webPath: 'womens-college-basketball', college: true, groups: 50, liveTtl: 55 * 1000 },
    Object.assign({ id: 'ncaamh', name: "Men's College Hockey", short: 'NCAAM Hockey', sport: 'hockey', path: 'hockey/mens-college-hockey', webPath: 'mens-college-hockey' }, COLLEGE_HOCKEY),
    Object.assign({ id: 'ncaawh', name: "Women's College Hockey", short: 'NCAAW Hockey', sport: 'hockey', path: 'hockey/womens-college-hockey', webPath: 'womens-college-hockey' }, COLLEGE_HOCKEY),
    Object.assign({ id: 'pll', name: 'Premier Lacrosse League', short: 'PLL', path: 'lacrosse/pll', webPath: 'pll', noSeasonDates: true }, LACROSSE),
    Object.assign({ id: 'nll', name: 'National Lacrosse League', short: 'NLL', path: 'lacrosse/nll', webPath: 'nll' }, LACROSSE),
    Object.assign({ id: 'ncaaml', name: "Men's College Lacrosse", short: 'NCAAM Lacrosse', path: 'lacrosse/mens-college-lacrosse', webPath: 'mens-college-lacrosse' }, COLLEGE_LACROSSE),
    Object.assign({ id: 'ncaawl', name: "Women's College Lacrosse", short: 'NCAAW Lacrosse', path: 'lacrosse/womens-college-lacrosse', webPath: 'womens-college-lacrosse' }, COLLEGE_LACROSSE),
    { bracket: 'series', seriesMonths: [9, 10], id: 'wnba', name: 'WNBA', sport: 'basketball', path: 'basketball/wnba', webPath: 'wnba' },
    { bracket: 'series', seriesMonths: [5, 10, 11, 12], noLeagueLeaders: true, id: 'mls', name: 'MLS', sport: 'soccer', path: 'soccer/usa.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'epl', name: 'Premier League', short: 'EPL', sport: 'soccer', path: 'soccer/eng.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'laliga', name: 'La Liga', sport: 'soccer', path: 'soccer/esp.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'bundesliga', name: 'Bundesliga', sport: 'soccer', path: 'soccer/ger.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'seriea', name: 'Serie A', sport: 'soccer', path: 'soccer/ita.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'ligue1', name: 'Ligue 1', sport: 'soccer', path: 'soccer/fra.1', webPath: 'soccer', gameWord: 'match' },
    { noLeagueLeaders: true, id: 'ucl', name: 'Champions League', short: 'UCL', sport: 'soccer', path: 'soccer/uefa.champions', webPath: 'soccer', gameWord: 'match' },
    { id: 'nwsl', name: 'NWSL', sport: 'soccer', path: 'soccer/usa.nwsl', webPath: 'soccer', gameWord: 'match' },
    { id: 'ligamx', name: 'Liga MX', sport: 'soccer', path: 'soccer/mex.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'eredivisie', name: 'Eredivisie', sport: 'soccer', path: 'soccer/ned.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'uel', name: 'Europa League', short: 'UEL', sport: 'soccer', path: 'soccer/uefa.europa', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'efl', name: 'EFL Championship', short: 'EFL', sport: 'soccer', path: 'soccer/eng.2', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'wc', name: 'FIFA World Cup', short: 'WC', sport: 'soccer', path: 'soccer/fifa.world', webPath: 'soccer', gameWord: 'match' },
    { id: 'arg', name: 'Liga Profesional', short: 'ARG', sport: 'soccer', path: 'soccer/arg.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'por', name: 'Liga Portugal', short: 'POR', sport: 'soccer', path: 'soccer/por.1', webPath: 'soccer', gameWord: 'match' },
    { noLeaders: true, id: 'lib', name: 'Copa Libertadores', short: 'LIB', sport: 'soccer', path: 'soccer/conmebol.libertadores', webPath: 'soccer', gameWord: 'match' },
  ];
  LEAGUES.forEach((c) => HP.registerLeague(createLeague(c)));
  // The last tabs are not games between teams: Formula 1 (js/f1.js), then golf, tennis, UFC and NASCAR, whose pages
  // are drawn by js/events.js. That file is loaded only when one of them is opened or its widget is on the page, so it costs other visitors nothing.
  if (HP.f1) HP.registerLeague(HP.f1.tab);
  [['golf', 'Golf', 'golf'], ['tennis', 'Tennis', 'tennis'], ['ufc', 'UFC', 'mma'], ['nascar', 'NASCAR', 'racing']].forEach(([id, name, sport]) =>
    HP.registerLeague({ id, name, short: name, sport, special: true, events: true, teams: [], teamById: () => null, playerById: () => null }));

  /* ---------- search for a team or a player (the Teams and Players pages) ---------- */
  /** Lower case without accents, apostrophes or periods, so "Montreal" finds "Montréal" and "oneal" finds "O'Neal". */
  const fold = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').toLowerCase();
  const wordsOf = (q) => fold(q).split(/[\s-]+/).filter(Boolean).slice(0, 6);

  /** Edits between two short words, counting two swapped neighbours as one. */
  function edits(a, b) {
    const d = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i++) {
      d[i] = [i];
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  /** How far the typed words are from a name: 0 when each word starts one of its words, a small number for typos
      (none allowed under four letters, one up to six, two beyond), Infinity when some word is nowhere close. */
  function typoDistance(typed, name, also = '') {
    const parts = wordsOf(name);
    let total = 0;
    for (const w of typed) {
      if (parts.some((x) => x.startsWith(w)) || (also && also.includes(w))) continue;
      const allowed = w.length < 4 ? 0 : w.length <= 6 ? 1 : 2;
      let best = Infinity;
      if (allowed) {
        parts.forEach((x) => {
          // against the whole word, and against its start (a name still being typed)
          [x.length, w.length - 1, w.length, w.length + 1].forEach((n) => { best = Math.min(best, edits(w, x.slice(0, n))); });
        });
      }
      if (best > allowed) return Infinity;
      total += best;
    }
    return total;
  }

  /** Teams in every league whose city, name, abbreviation, school or group contains each word typed, best matches first;
      when none does, the teams a typo away. Offline: the team list is bundled. `keep` narrows the leagues looked in. */
  HP.findTeams = (q, limit = 30, keep = () => true) => {
    const words = wordsOf(q);
    if (!words.length) return [];
    const whole = words.join(' ');
    const hits = []; const near = [];
    Object.values(HP.leagues).forEach((L, li) => (keep(L.id) ? L.teams : []).forEach((t) => {
      const parts = [t.city, t.nickname, t.name, t.abbr].map((x) => wordsOf(x).join(' '));
      const group = fold(t.group);
      const hay = `${parts.join(' ')} ${group}`;
      if (words.every((w) => hay.includes(w))) {
        // 0: the whole phrase is a name or abbreviation, 1: every word starts a word of the name, 2: anything else that matches
        const rank = parts.includes(whole) || `${parts[0]} ${parts[1]}`.trim() === whole ? 0 : words.every((w) => parts.join(' ').split(/\s+/).some((x) => x.startsWith(w))) ? 1 : 2;
        hits.push({ lg: L.id, team: t, rank, li });
      } else if (!hits.length) {
        const rank = typoDistance(words, parts.join(' '), group);
        if (rank < Infinity) near.push({ lg: L.id, team: t, rank, li });
      }
    }));
    const found = hits.length ? hits : near;
    found.sort((a, b) => a.rank - b.rank || a.li - b.li || a.team.name.localeCompare(b.team.name));
    const list = found.slice(0, limit).map(({ lg, team }) => ({ lg, team }));
    if (!hits.length && list.length) list.fuzzy = true;
    return list;
  };

  /** ESPN's league slug (the last part of a league's path) → HomePlate league id. */
  const LEAGUE_BY_SLUG = Object.create(null); // no inherited names: a feed's "constructor" is not a league
  LEAGUES.forEach((c) => { if (!c.noPlayers) LEAGUE_BY_SLUG[c.path.split('/')[1].toLowerCase()] = c.id; });
  /** The event sports' athletes are searched for too: HomePlate's tab, ESPN's sport, and the leagues ESPN files them under. */
  const ATHLETES = [['golf', 'golf', ['pga', 'lpga']], ['tennis', 'tennis', ['atp', 'wta']], ['ufc', 'mma', ['mma', 'ufc']], ['nascar', 'racing', ['nascar-premier']]];
  ATHLETES.forEach(([id, , slugs]) => slugs.forEach((slug) => { LEAGUE_BY_SLUG[slug] = id; }));

  const asked = new Map(); // answers kept for a few minutes, so deleting a letter does not ask again
  /** One ESPN player search: the players in leagues HomePlate covers, in ESPN's order. `scope` narrows what ESPN looks through (see playerScopes). */
  async function searchPlayers(text, scope = '') {
    const key = JSON.stringify([text, scope]);
    const kept = asked.get(key);
    if (kept && Date.now() - kept.at < 10 * MIN) return kept.out;
    const j = await HP.fetchJSON(`https://site.web.api.espn.com/apis/common/v3/search?query=${encodeURIComponent(text)}&limit=50&type=player${scope}`, 12000, 1);
    const out = [];
    (Array.isArray(j && j.items) ? j.items : []).forEach((a) => {
      const lg = LEAGUE_BY_SLUG[String(a.league || a.defaultLeagueSlug || '').toLowerCase()]; // MMA fighters have only a default league
      if (!lg || a.type !== 'player' || !/^\d{1,24}$/.test(String(a.id)) || !a.displayName) return;
      const rel = (Array.isArray(a.teamRelationships) ? a.teamRelationships : []).map((r) => r && r.core && String(r.core.id)).find((id) => id && HP.leagues[lg].teamById(id));
      out.push({
        lg, id: String(a.id), name: String(a.displayName), pos: a.position && typeof a.position === 'object' ? String(a.position.abbreviation || '') : '',
        jersey: a.jersey ? String(a.jersey) : '', headshot: HP.safeUrl(a.headshot && a.headshot.href) || '', teamId: rel || '', active: a.isActive !== false,
      });
    });
    if (asked.size >= 40) asked.delete(asked.keys().next().value);
    asked.set(key, { at: Date.now(), out });
    return out;
  }

  /** When only some leagues are wanted, ESPN is asked sport by sport (up to three), so their players are not crowded out of
      its fifty answers by every other sport. Soccer is never narrowed to a league: ESPN files a player under one competition of many. */
  function playerScopes(only) {
    const covered = LEAGUES.filter((c) => !c.noPlayers).concat(ATHLETES.map(([id, sport]) => ({ id, sport })));
    const wanted = only ? covered.filter((c) => only.includes(c.id)) : covered;
    const sports = [...new Set(wanted.map((c) => c.sport))];
    if (sports.length > 3 || wanted.length === covered.length) return [''];
    return sports.map((sport) => {
      const mine = wanted.filter((c) => c.sport === sport);
      const one = sport !== 'soccer' && mine.length === 1 && covered.filter((c) => c.sport === sport).length > 1;
      return `&sport=${sport}${one ? `&league=${mine[0].path.split('/')[1]}` : ''}`;
    });
  }
  /** One name asked in each scope, the answers taken in turn. A scope that fails leaves the others' players; only when
      they found nobody is it an error, since "nobody found" would be wrong. */
  async function searchScopes(text, scopes, only) {
    const answers = await Promise.allSettled(scopes.map((scope) => searchPlayers(text, scope)));
    const lists = answers.map((a) => a.value || []);
    const all = [];
    for (let i = 0; lists.some((l) => i < l.length); i++) lists.forEach((l) => { if (l[i]) all.push(l[i]); });
    const out = only ? all.filter((p) => only.includes(p.lg)) : all;
    const failed = answers.find((a) => a.status === 'rejected');
    if (!out.length && failed) throw failed.reason;
    return out;
  }

  /** ESPN matches the start of names only, so a misspelled one finds nothing. These shorter pieces of what was typed are
      asked instead: each whole word (when there are several), then the first letters of the longest one. */
  function looserQueries(text) {
    const words = text.split(' ').sort((a, b) => b.length - a.length);
    const long = words[0];
    const tries = [...(words.length > 1 ? words.filter((w) => w.length >= 3).slice(0, 2) : []), ...(long.length >= 4 ? [long.slice(0, Math.min(4, long.length - 1)), long.slice(0, 3)] : [])];
    return [...new Set(tries)].filter((q) => q !== text).slice(0, 3);
  }

  /** Players in the leagues HomePlate covers: [{ lg, id, name, pos, jersey, headshot, teamId, active }]. When the words
      find nobody, the closest names are returned instead and the list is marked `fuzzy`.
      The words (or pieces of them) are sent to ESPN's search feed, the host the rest of the page already uses; the caller decides when.
      `only` is a list of league ids to keep to (null for all of them). */
  HP.findPlayers = async (q, limit = 20, unwanted = () => false, only = null) => {
    const text = String(q || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    if (text.length < 2) return [];
    const scopes = playerScopes(only);
    if (!scopes.length) return []; // none of the wanted leagues has players to find
    let out = await searchScopes(text, scopes, only);
    let fuzzy = false;
    if (!out.length && !unwanted()) { // once the box is closed or retyped, nothing more is sent
      const typed = wordsOf(text);
      const answers = await Promise.allSettled(looserQueries(text).map((x) => searchScopes(x, scopes, only)));
      const seen = new Set();
      out = answers.flatMap((a) => a.value || [])
        .filter((p) => !seen.has(`${p.lg}:${p.id}`) && seen.add(`${p.lg}:${p.id}`))
        .map((p) => ({ p, far: typoDistance(typed, p.name) }))
        .filter((x) => x.far < Infinity)
        .sort((a, b) => a.far - b.far || b.p.active - a.p.active)
        .map((x) => x.p);
      fuzzy = out.length > 0;
      const failed = answers.find((a) => a.status === 'rejected');
      if (!fuzzy && failed) throw failed.reason; // "nobody found" would be wrong: not everything could be asked
    }
    // Exact answers: active players first. Close matches stay nearest first (active first only between equals, sorted above).
    const list = (fuzzy ? out : [...out.filter((p) => p.active), ...out.filter((p) => !p.active)]).slice(0, limit);
    list.fuzzy = fuzzy;
    return list;
  };

  // Saved scoreboards are only kept for days near today (the ones espnDay saves).
  const near = new Set([-1, 0, 1].map((n) => HP.ymd(HP.addDays(new Date(), n))));
  HP.cache.prune((k) => { const m = /:sb:(\d{8})$/.exec(k); return !!m && !near.has(m[1]); });
})(window.HP);
