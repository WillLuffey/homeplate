/* HomePlate: the optional Golf, Tennis, UFC and NASCAR tabs, from ESPN's public feeds, the same hosts the rest of the site uses.

   These sports are events and leaderboards, not two teams and a score, so each is a special tab (like Formula 1, js/f1.js):
   no teams, games or players, and its page is a list of cards. Nothing here runs unless the visitor opens one of the tabs,
   and the requests carry nothing about them (a league and a range of dates). Every answer is reduced to plain strings and numbers.

   HP.events.cards(tab, { run, h24, hide }) gives the tab's cards: [{ title, wide, load: () => Promise<body HTML> }].
   `hide` is spoiler-free mode: cards that would give a result away are replaced by one that says so.

   Event: { id, name, start: ISO | '', end: ISO | '', state: 'pre'|'in'|'post', status, tv, venue, place, comps: [...] } */
(function (HP) {
  'use strict';

  const SITE = 'https://site.api.espn.com/apis';
  const MIN = 60 * 1000, DAY = 86400000;
  const str = (v, n = 80) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, n) : '');
  const int = (v) => { const n = parseInt(v, 10); return isFinite(n) ? n : 0; };
  const list = (v) => (Array.isArray(v) ? v : []);
  const iso = (v) => { const d = new Date(str(v)); return isFinite(d.getTime()) ? d.toISOString() : ''; };
  const stateOf = (x) => { const s = x && x.status && x.status.type && x.status.type.state; return s === 'in' || s === 'post' ? s : 'pre'; };
  const called = (x) => /CANCEL|POSTPONE/.test(str(x && x.status && x.status.type && x.status.type.name));
  const nameOf = (c) => str((c && ((c.athlete && c.athlete.displayName) || (c.team && c.team.displayName) || (c.roster && c.roster.displayName))) || '', 60);
  const countryOf = (c) => str(c && c.athlete && c.athlete.flag && c.athlete.flag.alt, 40);
  const tvOf = (c) => str(c && (c.broadcast || list(c.broadcasts).flatMap((b) => list(b && b.names)).join('/')), 60);
  const cityOf = (v) => { const a = (v && v.address) || {}; return [str(a.city, 40), str(a.state || a.country, 40)].filter(Boolean).join(', '); };

  /* ---------- reading the feeds ---------- */

  /** What every event has, whatever the sport. */
  const head = (e) => {
    const first = list(e.competitions)[0] || {};
    return {
      id: str(e.id, 30), name: str(e.name), start: iso(e.date), end: iso(e.endDate || e.date), state: stateOf(e),
      status: str(e.status && e.status.type && (e.status.type.shortDetail || e.status.type.description), 40),
      tv: tvOf(first), venue: str(first.venue && first.venue.fullName), place: cityOf(first.venue),
    };
  };
  const events = (j) => list(j && j.events).filter((e) => e && e.name && !called(e))
    .sort((a, b) => (Date.parse(a.date) || 0) - (Date.parse(b.date) || 0));

  /** A golf leaderboard. Positions are worked out here (ESPN sends only the order): ties share one, and once the third round
      is over, those who did not play it are marked as having missed the cut (during it, a player yet to tee off looks the same). */
  function golfField(e) {
    const comp = list(e.competitions)[0] || {};
    const round = int(comp.status && comp.status.period), state = stateOf(comp.status ? comp : e);
    const rows = list(comp.competitors).filter((c) => c && nameOf(c)).sort((a, b) => int(a.order) - int(b.order)).map((c) => {
      const rounds = list(c.linescores).filter((l) => l && int(l.period)).map((l) => ({ n: int(l.period), total: int(l.value), par: str(l.displayValue, 4), holes: list(l.linescores).length }));
      const now = rounds.find((r) => r.n === round);
      return {
        name: nameOf(c), country: countryOf(c), score: str(c.score && typeof c.score === 'object' ? c.score.displayValue : c.score, 6),
        rounds: rounds.filter((r) => r.total > 0 && (r.holes === 0 || r.holes >= 18)).map((r) => ({ n: r.n, total: r.total })),
        today: state === 'in' && now && now.holes ? now.par : '', thru: state === 'in' && now && now.holes ? (now.holes >= 18 ? 'F' : String(now.holes)) : '',
        played: rounds.filter((r) => r.total > 0 || r.holes > 0).length, cut: false, pos: '',
      };
    });
    const most = Math.max(0, ...rows.map((r) => r.played));
    if (most >= 3 && (state === 'post' || round >= 4)) rows.forEach((r) => { r.cut = r.played < 3; });
    // A playoff leaves the winner level on score with the runner up: the winner stays 1st on their own.
    const playoff = state === 'post' && rows.length > 1 && !!rows[0].score && rows[0].score === rows[1].score;
    const made = rows.filter((r) => !r.cut);
    made.forEach((r, i) => {
      if (!r.score) return;
      if (playoff && i === 0) { r.pos = '1'; return; }
      const level = made.filter((x, k) => x.score === r.score && !(playoff && k === 0));
      r.pos = `${level.length > 1 ? 'T' : ''}${made.indexOf(level[0]) + 1}`;
    });
    return Object.assign(head(e), { state, round, rows: made.concat(rows.filter((r) => r.cut)) });
  }

  /** A tour's singles matches, by tournament. ESPN lists a joint tournament in both tours' feeds, so the tour picks its draw. */
  function tennisEvents(j, slug) {
    return events(j).map((e) => {
      const draws = list(e.groupings).filter((g) => g && g.grouping && g.grouping.slug === slug);
      const matches = draws.flatMap((g) => list(g.competitions)).filter(Boolean).map((c) => ({
        id: str(c.id, 30), start: iso(c.date), timed: c.timeValid !== false, state: stateOf(c), status: str(c.status && c.status.type && (c.status.type.shortDetail || c.status.type.description), 40),
        round: str(c.round && c.round.displayName, 40), court: str(c.venue && c.venue.court, 40),
        players: list(c.competitors).slice().sort((a, b) => int(a && a.order) - int(b && b.order)).map((p) => ({
          name: nameOf(p), country: countryOf(p), winner: !!(p && p.winner),
          sets: list(p && p.linescores).map((s) => ({ games: int(s && s.value), tie: s && s.tiebreak !== undefined ? int(s.tiebreak) : null, won: !!(s && s.winner) })),
        })),
      })).filter((m) => m.players.length === 2 && m.players.every((p) => p.name && p.name !== 'TBD'));
      // A tournament's own status can read final while it is still being played, so it is told by its matches.
      const state = matches.some((m) => m.state === 'in') ? 'in' : matches.length && matches.every((m) => m.state === 'post') ? 'post' : 'pre';
      return Object.assign(head(e), { state, matches });
    });
  }

  /** UFC cards, each with its fights from the main event down (ESPN lists them from the first bout up). */
  function fightEvents(j) {
    return events(j).map((e) => Object.assign(head(e), {
      fights: list(e.competitions).filter(Boolean).map((c) => {
        const how = list(c.details).map((d) => str(d && d.type && d.type.text, 60)).find((t) => /Winner/i.test(t)) || '';
        return {
          state: stateOf(c), weight: str(c.type && c.type.abbreviation, 30), round: int(c.status && c.status.period), clock: str(c.status && c.status.displayClock, 8),
          method: /kotko/i.test(how) ? 'KO/TKO' : /submission/i.test(how) ? 'Submission' : /decision/i.test(how) ? 'Decision' : /draw/i.test(how) ? 'Draw' : /no contest/i.test(how) ? 'No contest' : '',
          fighters: list(c.competitors).slice().sort((a, b) => int(a && a.order) - int(b && b.order)).map((f) => ({
            name: nameOf(f), country: countryOf(f), winner: !!(f && f.winner), record: str((list(f && f.records)[0] || {}).summary, 20),
          })),
        };
      }).filter((f) => f.fighters.length === 2 && f.fighters.every((x) => x.name)).reverse(),
    }));
  }

  /** NASCAR races, each with its running or finishing order. */
  function raceEvents(j) {
    return events(j).map((e) => {
      const race = list(e.competitions)[0] || {};
      return Object.assign(head(e), {
        state: stateOf(race.status ? race : e),
        order: list(race.competitors).filter((c) => c && nameOf(c) && int(c.order)).map((c) => ({ pos: int(c.order), name: nameOf(c) })).sort((a, b) => a.pos - b.pos),
      });
    });
  }

  /** The NASCAR drivers' championship: { season, rows: [{ pos, name, points, wins }] }. */
  function raceStandings(j) {
    const table = list(j && j.children)[0], st = (table && table.standings) || {};
    const value = (e, name) => Number((list(e.stats).find((s) => s && s.name === name) || {}).value) || 0;
    const rows = list(st.entries).filter((e) => e && e.athlete).map((e) => ({ pos: value(e, 'rank'), name: str(e.athlete.displayName || e.athlete.name, 60), points: value(e, 'championshipPts'), wins: value(e, 'wins') }))
      .filter((r) => r.pos && r.name).sort((a, b) => a.pos - b.pos);
    return { season: int(st.season), rows };
  }

  /** Ranking lists (tennis points): [{ name, rows: [{ pos, name, points }] }]. */
  function rankings(j) {
    return list(j && j.rankings).filter(Boolean).map((r) => ({
      name: str(r.name),
      rows: list(r.ranks).filter((x) => x && x.athlete && x.athlete.displayName).map((x) => ({
        pos: int(x.current), name: str(x.athlete.displayName, 60), points: Number(x.points) || 0,
      })),
    })).filter((r) => r.rows.length);
  }

  /* ---------- asking ---------- */
  const day = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
  const live = (out) => list(out).some((e) => e && (e.state === 'in' || list(e.matches).some((m) => m && m.state === 'in')));
  /** One feed, reduced and cached: for a minute while something in it is being played (judged by the saved answer, so a
      reload knows it too), else for `ttl`. */
  const get = (run, key, url, norm, ttl) => HP.cache.wrap(`ev:${key}`, live(HP.cache.stale(`ev:${key}`)) ? MIN : ttl, async () => norm(await HP.fetchJSON(url)), true, run);
  const board = (path, from, to) => `${SITE}/site/v2/sports/${path}/scoreboard${from === undefined ? '' : `?dates=${day(from)}-${day(to)}`}`;
  /** What is on now (or next), what has finished lately, and what is coming. */
  const now = (run, path, norm) => get(run, `${path}:now`, board(path), norm, 10 * MIN);
  const past = (run, path, norm, days) => get(run, `${path}:past`, board(path, Date.now() - days * DAY, Date.now()), norm, 30 * MIN);
  const coming = (run, path, norm, days) => get(run, `${path}:${norm === schedule ? 'sched' : 'next'}`, board(path, Date.now(), Date.now() + days * DAY), norm, 6 * 60 * MIN);
  /** A tour's rankings. ESPN sometimes lists none, as it did at the turn of the year: a season is then asked for by name,
      this one and then the last, and failing those the saved list stays. */
  const tennisRankings = (run, path) => HP.cache.wrap(`ev:${path}:rank`, 6 * 60 * MIN, async () => {
    const url = `${SITE}/site/v2/sports/${path}/rankings`, year = new Date().getUTCFullYear();
    for (const q of ['', `?season=${year}`, `?season=${year - 1}`]) {
      const out = rankings(await HP.fetchJSON(url + q));
      if (out.length) return out;
    }
    return HP.cache.stale(`ev:${path}:rank`) || [];
  }, true, run);
  const schedule = (j) => events(j).filter((e) => stateOf(e) === 'pre').slice(0, 6).map(head);

  /* ---------- drawing ---------- */
  const esc = (s) => HP.esc(s);
  const empty = (t) => `<div class="empty">${esc(t)}</div>`;
  /** ESPN stamps a day with no set time (a tournament's first and last, a race not yet timed) as midnight Eastern. */
  const dayOnly = (t) => /T0[45]:00(:00(\.000)?)?Z$/.test(t);
  /** Such a day is read in UTC, where it keeps its date; a real start time is read where the viewer is. */
  const date = (t) => new Date(t).toLocaleDateString(undefined, Object.assign({ month: 'short', day: 'numeric' }, dayOnly(t) && { timeZone: 'UTC' }));
  const span = (e) => (!e.start ? '' : !e.end || date(e.end) === date(e.start) ? date(e.start) : `${date(e.start)} – ${date(e.end)}`);
  const when = (t, h24, untimed = dayOnly(t)) => (!t ? '' : untimed ? date(t) : `${HP.fmtDayLabel(new Date(t))}, ${HP.fmtGameTime({ date: t }, h24)}`);
  const chip = (e) => (e.state === 'in' ? '<span class="chip live">Live</span>' : e.state === 'post' ? '<span class="chip">Final</span>' : '');
  const title = (e, sub) => `<div class="st-pick ev-head"><div class="grow"><b>${esc(e.name)}</b><div class="sub">${[sub, e.tv].filter(Boolean).map(esc).join(' · ')}</div></div>${chip(e)}</div>`;
  const table = (sort, label, heads, rows) => `<div class="st-wrap ev-scroll" tabindex="0" role="group" aria-label="${esc(label)}"><table class="st" data-sort="${esc(sort)}"><caption class="sr-only">${esc(label)}</caption><thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const who = (pos, name) => `<td class="team"><span class="rk">${esc(pos)}</span><span>${esc(name)}</span></td>`;
  const upcoming = (items, sub, none) => (items.length
    ? `<ul class="ev-list">${items.map((e) => `<li><span class="grow"><b>${esc(e.name)}</b>${sub(e) ? `<small class="muted">${esc(sub(e))}</small>` : ''}</span><span class="muted">${esc(span(e))}</span></li>`).join('')}</ul>`
    : empty(none));

  /** Sorting reads "E", level par, as 0. */
  const level = (v) => (v === 'E' ? ' data-v="0"' : '');
  function leaderboard(tour, e) {
    if (!e || !e.rows.length) return empty('No leaderboard to show yet.');
    const rounds = [...new Set(e.rows.flatMap((r) => r.rounds.map((x) => x.n)))].sort((a, b) => a - b);
    const live = e.state === 'in';
    const rows = e.rows.map((r) => `<tr>${who(r.cut ? 'CUT' : r.pos, r.name)}<td${level(r.score)}><b>${esc(r.score || '–')}</b></td>${live ? `<td${level(r.today)}>${esc(r.today || '–')}</td><td${r.thru === 'F' ? ' data-v="18"' : ''}>${esc(r.thru || '–')}</td>` : ''}${rounds.map((n) => `<td>${esc((r.rounds.find((x) => x.n === n) || {}).total || '–')}</td>`).join('')}</tr>`).join('');
    const sub = [span(e), live && e.round ? `Round ${e.round}` : ''].filter(Boolean).join(' · ');
    return `${title(e, sub)}${table(`golf:${tour}:${e.id}`, `${e.name} leaderboard`, ['Player', 'Score', ...(live ? ['Today', 'Thru'] : []), ...rounds.map((n) => `R${n}`)], rows)}`;
  }

  /** The tournament being played, or the last one finished, or failing both the next one's dates. */
  async function golfBoard(run, path, tour) {
    const norm = (j) => events(j).map(golfField);
    const current = (await now(run, path, norm)).filter((e) => e.rows.length);
    let e = current.find((x) => x.state === 'in') || current[current.length - 1];
    if (!e) e = (await past(run, path, norm, 60)).filter((x) => x.rows.length).pop();
    return leaderboard(tour, e);
  }

  const setsOf = (p) => p.sets.map((s) => `<span class="ev-set${s.won ? ' won' : ''}">${esc(s.games)}${s.tie !== null && !s.won ? `<sup>${esc(s.tie)}</sup>` : ''}</span>`).join('');
  const match = (m, h24) => `<li class="ev-match"><div class="ev-meta"><span>${esc([m.round, m.court].filter(Boolean).join(' · '))}</span><span>${m.state === 'in' ? `<span class="chip live">${esc(m.status || 'Live')}</span>` : esc(m.state === 'post' ? m.status || 'Final' : when(m.start, h24, !m.timed))}</span></div>${m.players.map((p) => `<div class="ev-side${p.winner ? ' won' : ''}"><span class="grow">${esc(p.name)}${p.country ? ` <small class="muted">${esc(p.country)}</small>` : ''}${p.winner ? '<span class="sr-only"> (won)</span>' : ''}</span><span class="ev-sets">${setsOf(p)}</span></div>`).join('')}</li>`;

  /** Live matches, then the next ones, then the latest results, tournament by tournament. */
  function tennisBody(evs, h24) {
    const blocks = evs.map((e) => {
      const at = (m) => Date.parse(m.start) || 0;
      const of = (state) => e.matches.filter((m) => m.state === state).sort((a, b) => at(a) - at(b));
      const groups = [['Live now', of('in')], ['Coming up', of('pre').slice(0, 6)], ['Latest results', of('post').slice(-8).reverse()]].filter(([, m]) => m.length);
      if (!groups.length) return '';
      return `${title(e, [span(e), e.place || e.venue].filter(Boolean).join(' · '))}${groups.map(([h, ms]) => `<h3 class="ev-sub">${h}</h3><ul class="ev-matches">${ms.map((m) => match(m, h24)).join('')}</ul>`).join('')}`;
    }).filter(Boolean);
    return blocks.length ? `<div class="ev-scroll tall" tabindex="0" role="group" aria-label="Matches">${blocks.join('')}</div>` : empty('No singles matches on right now.');
  }

  const fight = (f) => {
    const result = f.state === 'post' ? [f.method || 'Final', f.method && f.method !== 'Decision' && f.round ? `R${f.round} ${f.clock}` : ''].filter(Boolean).join(' · ') : f.state === 'in' ? `Round ${f.round}` : '';
    return `<li class="ev-match"><div class="ev-meta"><span>${esc(f.weight)}</span><span>${f.state === 'in' ? `<span class="chip live">${esc(result)}</span>` : esc(result)}</span></div>${f.fighters.map((x) => `<div class="ev-side${x.winner ? ' won' : ''}"><span class="grow">${esc(x.name)}${x.country ? ` <small class="muted">${esc(x.country)}</small>` : ''}${x.winner ? '<span class="sr-only"> (won)</span>' : ''}</span><span class="muted">${esc(x.record)}</span></div>`).join('')}</li>`;
  };
  const card = (e, h24) => (e ? `${title(e, [e.state === 'pre' ? when(e.start, h24) : span(e), e.venue, e.place].filter(Boolean).join(' · '))}<ul class="ev-matches ev-scroll tall" tabindex="0" aria-label="${esc(e.name)} fights">${e.fights.map(fight).join('')}</ul>` : empty('No fight card to show.'));

  const simple = (rows, extra, label) => (rows.length
    ? `<ol class="ev-list" aria-label="${esc(label)}">${rows.map((r) => `<li><span class="rk">${esc(r.pos)}</span><span class="grow"><b>${esc(r.name)}</b></span><span class="muted">${esc(extra(r))}</span></li>`).join('')}</ol>`
    : empty('Nothing listed right now.'));

  const HIDDEN = (tab, what) => ({ title: what, wide: true, load: async () => `<div class="empty">${esc(what)} are hidden in spoiler-free mode.<br><br><button type="button" class="pill-btn" data-act="reveal" data-id="sec:${tab}">Reveal</button></div>` });

  /* ---------- the tabs ---------- */
  const GOLF = [['PGA Tour', 'golf/pga', 'pga'], ['LPGA Tour', 'golf/lpga', 'lpga']];
  const TENNIS = [['ATP', 'tennis/atp', 'mens-singles'], ['WTA', 'tennis/wta', 'womens-singles']];
  const PAGES = {
    golf({ run, hide }) {
      const boards = hide ? [HIDDEN('golf', 'Leaderboards')] : GOLF.map(([name, path, tour]) => ({ title: name, wide: true, load: () => golfBoard(run, path, tour) }));
      return boards.concat(GOLF.map(([name, path]) => ({ title: `${name} schedule`, load: async () => upcoming(await coming(run, path, schedule, 90), (e) => e.tv, 'No tournaments are listed in the next three months.') })));
    },
    tennis({ run, h24, hide }) {
      const tournaments = TENNIS.map(([name, path, slug]) => ({ tour: name, path, norm: (j) => tennisEvents(j, slug) }));
      if (hide) {
        // The matches ahead say who has won, so only the tournaments themselves are listed.
        return [HIDDEN('tennis', 'Matches and rankings'), ...tournaments.map((t) => ({ title: `${t.tour} tournaments`, load: async () => upcoming(await now(run, t.path, t.norm), (e) => e.place || e.venue, 'No tournaments on right now.') }))];
      }
      return [
        ...tournaments.map((t) => ({ title: `${t.tour} matches`, load: async () => tennisBody(await now(run, t.path, t.norm), h24) })),
        ...TENNIS.map(([name, path]) => ({ title: `${name} rankings`, load: async () => {
          const r = (await tennisRankings(run, path))[0];
          return simple(r ? r.rows.slice(0, 20) : [], (x) => (x.points ? `${x.points.toLocaleString()} pts` : ''), `${name} rankings`);
        } })),
      ];
    },
    ufc({ run, h24, hide }) {
      const path = 'mma/ufc';
      const next = { title: 'Next event', wide: true, load: async () => {
        const live = await now(run, path, fightEvents);
        let e = live.find((x) => x.state === 'in') || live.find((x) => x.state === 'pre');
        if (!e) e = (await coming(run, path, fightEvents, 120)).find((x) => x.state === 'pre');
        // Spoiler-free: a card under way is shown as its line-up, with no results.
        if (e && hide && e.state !== 'pre') e = Object.assign({}, e, { state: 'pre', fights: e.fights.map((f) => Object.assign({}, f, { state: 'pre', fighters: f.fighters.map((x) => Object.assign({}, x, { winner: false, record: '' })) })) });
        return card(e, h24);
      } };
      const ahead = { title: 'Coming up', load: async () => upcoming(await coming(run, path, schedule, 120), (e) => [e.venue, e.place].filter(Boolean).join(', '), 'No events are listed yet.') };
      // No champions or rankings card: ESPN's UFC rankings feed is years out of date.
      const last = { title: 'Last event', wide: true, load: async () => {
        const done = (await now(run, path, fightEvents)).concat(await past(run, path, fightEvents, 60)).filter((e) => e.state === 'post');
        done.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
        return card(done.pop(), h24);
      } };
      return [next, hide ? HIDDEN('ufc', 'Results') : last, ahead];
    },
    nascar({ run, h24, hide }) {
      const path = 'racing/nascar-premier';
      const next = { title: 'Next race', wide: true, load: async () => {
        const current = await now(run, path, raceEvents);
        let e = current.find((x) => x.state !== 'post');
        if (!e) e = (await coming(run, path, raceEvents, 120)).find((x) => x.state === 'pre');
        if (!e) return empty('No race is on the calendar yet.');
        const order = e.state === 'in' && !hide ? table(`nascar:live:${e.id}`, `${e.name} running order`, ['Driver'], e.order.map((r) => `<tr>${who(r.pos, r.name)}</tr>`).join('')) : '';
        return `${title(e, [when(e.start, h24), e.venue, e.place].filter(Boolean).join(' · '))}${order}`;
      } };
      const ahead = { title: 'Coming up', load: async () => upcoming(await coming(run, path, schedule, 120), (e) => e.tv, 'No races are listed yet.') };
      if (hide) return [next, HIDDEN('nascar', 'Results and standings'), ahead];
      return [
        next,
        { title: 'Last race', load: async () => {
          let done = (await now(run, path, raceEvents)).filter((e) => e.state === 'post' && e.order.length);
          if (!done.length) done = (await past(run, path, raceEvents, 120)).filter((e) => e.state === 'post' && e.order.length);
          const e = done.pop();
          return e ? `${title(e, span(e))}${table(`nascar:last:${e.id}`, `${e.name} result`, ['Driver'], e.order.map((r) => `<tr>${who(r.pos, r.name)}</tr>`).join(''))}` : empty('No race results in the last few months.');
        } },
        { title: "Drivers' standings", load: async () => {
          const s = await get(run, `${path}:standings`, `${SITE}/v2/sports/${path}/standings`, raceStandings, 30 * MIN);
          if (!s.rows.length) return empty('No standings yet this season.');
          return `${s.season ? `<p class="note">${esc(s.season)} season</p>` : ''}${table(`nascar:standings:${s.season}`, 'Driver standings', ['Driver', 'Points', 'Wins'], s.rows.map((r) => `<tr>${who(r.pos, r.name)}<td>${esc(r.points)}</td><td>${esc(r.wins)}</td></tr>`).join(''))}`;
        } },
        ahead,
      ];
    },
  };

  const BY_ID = new Map(Object.entries(PAGES)); // a Map, so a name such as "constructor" finds nothing
  const tab = (id, name, sport) => ({ id, name, short: name, sport, special: true, teams: [], teamById: () => null, playerById: () => null });

  HP.events = {
    tabs: [tab('golf', 'Golf', 'golf'), tab('tennis', 'Tennis', 'tennis'), tab('ufc', 'UFC', 'mma'), tab('nascar', 'NASCAR', 'racing')],
    has: (id) => BY_ID.has(id),
    cards: (id, opts) => { const page = BY_ID.get(id); return typeof page === 'function' ? page(opts) : []; },
    golfField, tennisEvents, fightEvents, raceEvents, raceStandings, rankings,
  };
})(window.HP);
