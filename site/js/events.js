/* HomePlate: the optional Golf, Tennis, UFC and NASCAR tabs, from ESPN's public feeds, the same hosts the rest of the site uses.

   These sports are events and leaderboards, not two teams and a score, so each is a special tab (like Formula 1, js/f1.js):
   no teams, games or players, and its page is a list of cards. This file is loaded only when the visitor opens one of the tabs (js/leagues/espn.js lists them) or has one of their widgets on the page,
   and the requests carry nothing about them (a league and a range of dates). Every answer is reduced to plain strings and numbers.

   HP.events.widget(tab, { run, h24, hide }) gives the body of that sport's dashboard card, built around the athletes followed.
   HP.events.cards(tab, { run, h24, hide, news }) gives the tab's cards: [{ title, wide, load: () => Promise<body HTML> }].
   `hide` is spoiler-free mode: cards that would give a result away are replaced by one that says so.
   `news` is the "News from ESPN" setting. Athlete photos and country flags are pictures from ESPN's image host, asked for
   by the athlete's number; where there is no photo, the initials under it show instead.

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
  /** A flag's picture, only if it is one of ESPN's country flags. */
  const flagOf = (a) => { const u = str(a && a.flag && a.flag.href, 200); return /^https:\/\/a\.espncdn\.com\/i\/teamlogos\/countries\/\d+\/[\w-]+\.png$/.test(u) ? u : ''; };
  const digits = (v) => { const t = str(v, 20); return /^\d+$/.test(t) ? t : ''; };
  /** Who an entry is: their name, country (with its flag) and ESPN number (which their photo is filed under). */
  const person = (c) => ({ id: digits((c && c.athlete && c.athlete.id) || (c && c.id)), name: nameOf(c), country: str(c && c.athlete && c.athlete.flag && c.athlete.flag.alt, 40), flag: flagOf(c && c.athlete) });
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
        ...person(c), score: str(c.score && typeof c.score === 'object' ? c.score.displayValue : c.score, 6),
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
      const drawn = draws.flatMap((g) => list(g.competitions)).filter(Boolean);
      const matches = drawn.map((c) => ({
        id: str(c.id, 30), start: iso(c.date), timed: c.timeValid !== false, state: stateOf(c), status: str(c.status && c.status.type && (c.status.type.shortDetail || c.status.type.description), 40),
        round: str(c.round && c.round.displayName, 40), court: str(c.venue && c.venue.court, 40),
        players: list(c.competitors).slice().sort((a, b) => int(a && a.order) - int(b && b.order)).map((p) => ({
          ...person(p), winner: !!(p && p.winner),
          sets: list(p && p.linescores).map((s) => ({ games: int(s && s.value), tie: s && s.tiebreak !== undefined ? int(s.tiebreak) : null, won: !!(s && s.winner) })),
        })),
      })).filter((m) => m.players.length === 2 && m.players.every((p) => p.name && p.name !== 'TBD'));
      // A tournament's own status can read final while it is still being played, so it is told by its matches.
      const state = matches.some((m) => m.state === 'in') ? 'in' : drawn.length && drawn.every((c) => stateOf(c) === 'post') ? 'post' : 'pre';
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
            ...person(f), winner: !!(f && f.winner), record: str((list(f && f.records)[0] || {}).summary, 20),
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
        order: list(race.competitors).filter((c) => c && nameOf(c) && int(c.order)).map((c) => ({ pos: int(c.order), ...person(c) })).sort((a, b) => a.pos - b.pos),
      });
    });
  }

  /** The NASCAR drivers' championship: { season, rows: [{ pos, name, points, wins }] }. */
  function raceStandings(j) {
    const table = list(j && j.children)[0], st = (table && table.standings) || {};
    const value = (e, name) => Number((list(e.stats).find((s) => s && s.name === name) || {}).value) || 0;
    const rows = list(st.entries).filter((e) => e && e.athlete).map((e) => ({ pos: value(e, 'rank'), name: str(e.athlete.displayName || e.athlete.name, 60), id: digits(e.athlete.id), flag: flagOf(e.athlete), country: str(e.athlete.flag && e.athlete.flag.alt, 40), points: value(e, 'championshipPts'), wins: value(e, 'wins') }))
      .filter((r) => r.pos && r.name).sort((a, b) => a.pos - b.pos);
    return { season: int(st.season), rows };
  }

  /** A tour's headlines. */
  const headlines = (j) => list(j && j.articles).filter(Boolean).map((a) => ({
    headline: str(a.headline, 200), description: str(a.description, 240), published: iso(a.published),
    url: HP.safeUrl(String((a.links && a.links.web && a.links.web.href) || '').replace(/^http:\/\/((?:www\.)?espn\.com\/)/i, 'https://$1')),
    image: HP.safeUrl(list(a.images)[0] && a.images[0].url), kind: a.type === 'Media' ? 'video' : 'story',
  })).filter((a) => a.url && a.headline);

  /* ---------- asking ---------- */
  const day = (t) => new Date(t).toISOString().slice(0, 10).replace(/-/g, '');
  const live = (out) => list(out).some((e) => e && (e.state === 'in' || list(e.matches).some((m) => m && m.state === 'in')));
  /** One feed, reduced and cached: for a minute while something in it is being played (judged by the saved answer, so a
      reload knows it too), else for `ttl`. */
  const get = (run, key, url, norm, ttl) => HP.cache.wrap(`ev2:${key}`, live(HP.cache.stale(`ev2:${key}`)) ? MIN : ttl, async () => norm(await HP.fetchJSON(url)), true, run);
  const board = (path, from, to) => `${SITE}/site/v2/sports/${path}/scoreboard${from === undefined ? '' : `?dates=${day(from)}-${day(to)}`}`;
  /** What is on now (or next), what has finished lately, and what is coming. */
  const now = (run, path, norm) => get(run, `${path}:now`, board(path), norm, 10 * MIN);
  const past = (run, path, norm, days) => get(run, `${path}:past`, board(path, Date.now() - days * DAY, Date.now()), norm, 30 * MIN);
  const coming = (run, path, norm, days) => get(run, `${path}:${norm === schedule ? 'sched' : 'next'}`, board(path, Date.now(), Date.now() + days * DAY), norm, 6 * 60 * MIN);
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
  /* ---------- pictures ---------- */
  const initials = (name) => { const w = String(name).split(/\s+/).filter(Boolean); return ((w[0] || '').charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase(); };
  /** An athlete's photo, over their initials (which are drawn by the stylesheet, so they are not part of a table's text).
      A photo ESPN does not have removes itself (the app's image error handler), leaving the initials. */
  const face = (sport, p, big) => {
    const src = p.id ? `https://a.espncdn.com/combiner/i?img=/i/headshots/${sport}/players/full/${p.id}.png&w=${big ? 350 : 96}&h=${big ? 254 : 70}` : '';
    return `<span class="ev-face${big ? ' big' : ''}" aria-hidden="true">${src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">` : ''}<i data-i="${esc(initials(p.name))}"></i></span>`;
  };
  /** A country's flag, or its name where ESPN sends no picture. */
  const flag = (p) => (p.flag ? ` <img class="ev-flag" src="${esc(p.flag)}" alt="${esc(p.country)}" title="${esc(p.country)}" loading="lazy">` : p.country ? ` <small class="muted">${esc(p.country)}</small>` : '');
  /** The top few of a leaderboard, with their photos: [{ pos, name, note, ... }]. */
  const podium = (sport, rows, label) => (rows.length ? `<ol class="ev-podium" aria-label="${esc(label)}">${rows.map((r) => `<li>${face(sport, r, true)}<span class="ev-who"><span class="rk">${esc(r.pos)}</span> <b>${esc(r.name)}</b>${flag(r)}</span>${r.note ? `<span class="muted">${esc(r.note)}</span>` : ''}</li>`).join('')}</ol>` : '');
  /** Two opponents face to face. */
  const versus = (sport, two, note) => `<div class="ev-versus">${two.map((p) => `<div class="ev-corner${p.winner ? ' won' : ''}">${face(sport, p, true)}<b>${esc(p.name)}${p.winner ? '<span class="sr-only"> (won)</span>' : ''}</b><span class="muted">${flag(p)}${note(p) ? ` ${esc(note(p))}` : ''}</span></div>`).join('<span class="cd-vs">vs</span>')}</div>`;

  /** How long until something starts: a ticking clock for a set time (the app's header clock runs it), else whole days. */
  const countdown = (start, untimed = dayOnly(start)) => {
    if (!start) return '';
    if (!untimed) return Date.parse(start) > Date.now() ? `<div class="cd-clock" data-countdown="${esc(start)}" role="timer" aria-label="Time until the start"></div>` : '';
    // The stamp's UTC date is the day meant; count from the viewer's own date.
    const today = new Date(), days = Math.round((Date.parse(`${start.slice(0, 10)}T00:00:00Z`) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / DAY);
    return days > 0 ? `<div class="cd-clock"><span class="cd-u"><b>${days}</b><small>${days === 1 ? 'day' : 'days'}</small></span></div>` : '';
  };
  /** The big top of a card about one event. */
  const hero = (e, kicker, sub, body = '') => `<div class="ev-hero"><div class="ev-hero-top"><p class="ev-kicker">${esc(kicker)}</p>${chip(e)}</div><h3>${esc(e.name)}</h3><p class="muted">${[...sub, e.tv].filter(Boolean).map(esc).join(' · ')}</p>${body}</div>`;

  const table = (sort, label, heads, rows) => `<div class="st-wrap ev-scroll" tabindex="0" role="group" aria-label="${esc(label)}"><table class="st" data-sort="${esc(sort)}"><caption class="sr-only">${esc(label)}</caption><thead><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  /* ---------- followed athletes ---------- */
  /** The tab whose athletes a photo folder holds. */
  const TAB = { golf: 'golf', tennis: 'tennis', mma: 'ufc', rpm: 'nascar' };
  const follows = (sport, p) => !!p.id && HP.favs.isPlayer(TAB[sport], p.id);
  /** The follow button beside an athlete. The star is drawn by the stylesheet, so it is not part of a table's text. */
  const star = (sport, p) => (p.id ? `<button type="button" class="ev-star" data-act="follow-athlete" data-lg="${TAB[sport]}" data-id="${esc(p.id)}" data-name="${esc(p.name)}" aria-pressed="${follows(sport, p)}" aria-label="Follow ${esc(p.name)}" title="Follow ${esc(p.name)}"></button>` : '');
  const who = (sport, pos, p) => `<td class="team${follows(sport, p) ? ' ev-mine' : ''}"><span class="rk">${esc(pos)}</span>${face(sport, p)}<span>${esc(p.name)}${flag(p)}</span>${star(sport, p)}</td>`;
  const upcoming = (items, sub, none) => (items.length
    ? `<ul class="ev-list">${items.map((e) => `<li><span class="grow"><b>${esc(e.name)}</b>${sub(e) ? `<small class="muted">${esc(sub(e))}</small>` : ''}</span><span class="muted">${esc(span(e))}</span></li>`).join('')}</ul>`
    : empty(none));

  /** Sorting reads "E", level par, as 0. */
  const level = (v) => (v === 'E' ? ' data-v="0"' : '');
  function leaderboard(tour, e) {
    if (!e || !e.rows.length) return empty('No leaderboard to show yet.');
    const rounds = [...new Set(e.rows.flatMap((r) => r.rounds.map((x) => x.n)))].sort((a, b) => a - b);
    const live = e.state === 'in';
    const rows = e.rows.map((r) => `<tr>${who('golf', r.cut ? 'CUT' : r.pos, r)}<td${level(r.score)}><b>${esc(r.score || '–')}</b></td>${live ? `<td${level(r.today)}>${esc(r.today || '–')}</td><td${r.thru === 'F' ? ' data-v="18"' : ''}>${esc(r.thru || '–')}</td>` : ''}${rounds.map((n) => `<td>${esc((r.rounds.find((x) => x.n === n) || {}).total || '–')}</td>`).join('')}</tr>`).join('');
    const sub = [span(e), live && e.round ? `Round ${e.round}` : ''].filter(Boolean).join(' · ');
    const top = live || e.state === 'post' ? e.rows.slice(0, 3).filter((r) => r.pos && !r.cut).map((r) => ({ ...r, note: r.score })) : [];
    return `${title(e, sub)}${podium('golf', top, `${e.name} leaders`)}${table(`golf:${tour}:${e.id}`, `${e.name} leaderboard`, ['Player', 'Score', ...(live ? ['Today', 'Thru'] : []), ...rounds.map((n) => `R${n}`)], rows)}`;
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
  const match = (m, h24) => `<li class="ev-match"><div class="ev-meta"><span>${esc([m.round, m.court].filter(Boolean).join(' · '))}</span><span>${m.state === 'in' ? `<span class="chip live">${esc(m.status || 'Live')}</span>` : esc(m.state === 'post' ? m.status || 'Final' : when(m.start, h24, !m.timed))}</span></div>${m.players.map((p) => `<div class="ev-side${p.winner ? ' won' : ''}${follows('tennis', p) ? ' ev-mine' : ''}">${face('tennis', p)}<span class="grow">${esc(p.name)}${flag(p)}${p.winner ? '<span class="sr-only"> (won)</span>' : ''}</span><span class="ev-sets">${setsOf(p)}</span>${star('tennis', p)}</div>`).join('')}</li>`;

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
    return `<li class="ev-match"><div class="ev-meta"><span>${esc(f.weight)}</span><span>${f.state === 'in' ? `<span class="chip live">${esc(result)}</span>` : esc(result)}</span></div>${f.fighters.map((x) => `<div class="ev-side${x.winner ? ' won' : ''}${follows('mma', x) ? ' ev-mine' : ''}">${face('mma', x)}<span class="grow">${esc(x.name)}${flag(x)}${x.winner ? '<span class="sr-only"> (won)</span>' : ''}</span><span class="muted">${esc(x.record)}</span>${star('mma', x)}</div>`).join('')}</li>`;
  };
  const fights = (e) => `<ul class="ev-matches ev-scroll tall" tabindex="0" aria-label="${esc(e.name)} fights">${e.fights.map(fight).join('')}</ul>`;
  const card = (e, h24) => (e ? `${title(e, [e.state === 'pre' ? when(e.start, h24) : span(e), e.venue, e.place].filter(Boolean).join(' · '))}${fights(e)}` : empty('No fight card to show.'));

  /** A card of headlines from one or two tours, newest first. */
  const newsCard = (run, paths, art = () => '') => ({ title: 'News', wide: true, load: async () => {
    const got = await each(paths, (path) => get(run, `${path}:news`, `${SITE}/site/v2/sports/${path}/news?limit=8`, headlines, 10 * MIN));
    const seen = new Set();
    const items = got.flatMap((x) => x || []).filter((a) => !seen.has(a.url) && seen.add(a.url)).sort((a, b) => (Date.parse(b.published) || 0) - (Date.parse(a.published) || 0)).slice(0, 8);
    if (!items.length) return empty('No news right now.');
    return `<div class="ev-news"><div class="news-list">${items.map((a) => `<a class="news" data-key="${esc(a.url)}" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer"><div class="news-t"><div class="h">${esc(a.headline)}</div>${a.description ? `<p class="d">${esc(a.description)}</p>` : ''}<div class="m">${esc([a.published ? HP.timeAgo(a.published) : '', 'ESPN'].filter(Boolean).join(' · '))}</div></div>${a.image ? `<img src="${esc(a.image)}" alt="" loading="lazy" data-art="${esc(a.kind)}">` : art(a.kind)}</a>`).join('')}</div></div>`;
  } });

  /** Asks for several tours at once; one that fails is left out (null), and only all of them failing is an error. */
  const each = async (paths, ask) => {
    let failed;
    const got = await Promise.all(paths.map((x) => ask(x).catch((e) => { failed = e; return null; })));
    if (got.every((x) => x === null)) throw failed;
    return got;
  };

  const HIDDEN = (tab, what) => ({ title: what, wide: true, load: async () => `<div class="empty">${esc(what)} are hidden in spoiler-free mode.<br><br><button type="button" class="pill-btn" data-act="reveal" data-id="sec:${tab}">Reveal</button></div>` });

  /* ---------- the tabs ---------- */
  const GOLF = [['PGA Tour', 'golf/pga', 'pga'], ['LPGA Tour', 'golf/lpga', 'lpga']];
  const TENNIS = [['ATP', 'tennis/atp', 'mens-singles'], ['WTA', 'tennis/wta', 'womens-singles']];
  const PAGES = {
    golf({ run, hide }) {
      /** Each tour's tournament now being played, with who leads it, or else its next one. */
      const featured = { title: 'Now and next', wide: true, load: async () => {
        const tiles = await each(GOLF, async ([name, path]) => {
          const on = (await now(run, path, (j) => events(j).map(golfField))).find((x) => x.state === 'in');
          if (on) return hero(on, name, [span(on), on.round ? `Round ${on.round}` : ''], hide ? '' : podium('golf', on.rows.slice(0, 3).filter((r) => r.pos).map((r) => ({ ...r, note: r.score })), `${on.name} leaders`));
          const next = (await coming(run, path, schedule, 90))[0];
          return next ? hero(next, `${name} · next`, [span(next), next.venue, next.place], countdown(next.start)) : '';
        });
        return tiles.some(Boolean) ? `<div class="ev-heroes">${tiles.join('')}</div>` : empty('No tournaments are listed in the next three months.');
      } };
      const boards = hide ? [HIDDEN('golf', 'Leaderboards')] : GOLF.map(([name, path, tour]) => ({ title: name, wide: true, load: () => golfBoard(run, path, tour) }));
      return [featured, ...boards, ...GOLF.map(([name, path]) => ({ title: `${name} schedule`, load: async () => upcoming(await coming(run, path, schedule, 90), (e) => e.tv, 'No tournaments are listed in the next three months.') }))];
    },
    tennis({ run, h24, hide }) {
      const tournaments = TENNIS.map(([name, path, slug]) => ({ tour: name, path, norm: (j) => tennisEvents(j, slug) }));
      /** One match to look at: the first being played, else the next one. In spoiler-free mode, only the tournament. */
      const featured = { title: 'Featured match', wide: true, load: async () => {
        const evs = (await each(tournaments, async (t) => (await now(run, t.path, t.norm)).map((e) => ({ e, tour: t.tour })))).flatMap((x) => x || []);
        const all = evs.flatMap(({ e, tour }) => e.matches.map((m) => ({ m, e, tour })));
        const at = (x) => Date.parse(x.m.start) || 0;
        const pick = hide ? null : all.find((x) => x.m.state === 'in') || all.filter((x) => x.m.state === 'pre' && at(x) > Date.now() - (x.m.timed ? 3 * 60 * MIN : DAY)).sort((a, b) => at(a) - at(b))[0];
        if (!pick) {
          const on = (evs.find((x) => x.e.state === 'in') || evs.find((x) => x.e.state === 'pre') || {}).e;
          return on ? hero({ ...on, state: 'pre' }, 'On the calendar', [span(on), on.place || on.venue]) : empty('No tournaments on right now.');
        }
        const { m, e, tour } = pick;
        const sets = (p) => p.sets.map((s) => s.games).join(' ');
        return hero({ ...m, name: e.name, tv: e.tv }, [tour, m.round].filter(Boolean).join(' · '), [m.state === 'pre' ? when(m.start, h24, !m.timed) : m.status, m.court],
          versus('tennis', m.players.map((p) => ({ ...p, winner: false })), sets) + (m.state === 'pre' ? countdown(m.start, !m.timed) : ''));
      } };
      if (hide) {
        // The matches ahead say who has won, so only the tournaments themselves are listed.
        return [featured, HIDDEN('tennis', 'Matches'), ...tournaments.map((t) => ({ title: `${t.tour} tournaments`, load: async () => upcoming(await now(run, t.path, t.norm), (e) => e.place || e.venue, 'No tournaments on right now.') }))];
      }
      return [
        featured,
        ...tournaments.map((t) => ({ title: `${t.tour} matches`, load: async () => tennisBody(await now(run, t.path, t.norm), h24) })),
      ];
    },
    ufc({ run, h24, hide }) {
      const path = 'mma/ufc';
      const next = { title: 'Next event', wide: true, load: async () => {
        const live = await now(run, path, fightEvents);
        let e = live.find((x) => x.state === 'in') || live.find((x) => x.state === 'pre');
        // The schedule is kept for hours, so one it still calls upcoming may have finished since.
        if (!e) e = (await coming(run, path, fightEvents, 120)).find((x) => x.state === 'pre' && stillAhead(x) && !live.some((c) => c.id === x.id));
        // Spoiler-free: a card under way is shown as its line-up, with no results.
        if (e && hide && e.state !== 'pre') e = Object.assign({}, e, { state: 'pre', fights: e.fights.map((f) => Object.assign({}, f, { state: 'pre', fighters: f.fighters.map((x) => Object.assign({}, x, { winner: false, record: '' })) })) });
        if (!e) return card(e, h24);
        const main = e.fights[0];
        const sub = [e.state === 'pre' ? when(e.start, h24) : span(e), e.venue, e.place];
        const faceOff = (main ? versus('mma', main.fighters, (x) => x.record) : '') + (e.state === 'pre' ? countdown(e.start) : '');
        return `${hero(e, main && main.weight ? `Main event · ${main.weight}` : 'Fight card', sub, faceOff)}${fights(e)}`;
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
        if (!e) e = (await coming(run, path, raceEvents, 120)).find((x) => x.state === 'pre' && stillAhead(x) && !current.some((c) => c.id === x.id));
        if (!e) return empty('No race is on the calendar yet.');
        const running = e.state === 'in' && !hide;
        const order = running ? podium('rpm', e.order.slice(0, 3), `${e.name} leaders`) + table(`nascar:live:${e.id}`, `${e.name} running order`, ['Driver'], e.order.map((r) => `<tr>${who('rpm', r.pos, r)}</tr>`).join('')) : '';
        return `${hero(e, e.state === 'in' ? 'Racing now' : 'Next race', [when(e.start, h24), e.venue, e.place], e.state === 'pre' ? countdown(e.start) : '')}${order}`;
      } };
      const ahead = { title: 'Coming up', load: async () => upcoming(await coming(run, path, schedule, 120), (e) => e.tv, 'No races are listed yet.') };
      if (hide) return [next, HIDDEN('nascar', 'Results and standings'), ahead];
      return [
        next,
        { title: 'Last race', load: async () => {
          let done = (await now(run, path, raceEvents)).filter((e) => e.state === 'post' && e.order.length);
          if (!done.length) done = (await past(run, path, raceEvents, 120)).filter((e) => e.state === 'post' && e.order.length);
          const e = done.pop();
          return e ? `${title(e, span(e))}${podium('rpm', e.order.slice(0, 3), `${e.name} top three`)}${table(`nascar:last:${e.id}`, `${e.name} result`, ['Driver'], e.order.map((r) => `<tr>${who('rpm', r.pos, r)}</tr>`).join(''))}` : empty('No race results in the last few months.');
        } },
        { title: "Drivers' standings", load: async () => {
          const s = await get(run, `${path}:standings`, `${SITE}/v2/sports/${path}/standings`, raceStandings, 30 * MIN);
          if (!s.rows.length) return empty('No standings yet this season.');
          return `${s.season ? `<p class="note">${esc(s.season)} season</p>` : ''}${table(`nascar:standings:${s.season}`, 'Driver standings', ['Driver', 'Points', 'Wins'], s.rows.map((r) => `<tr>${who('rpm', r.pos, r)}<td>${esc(r.points)}</td><td>${esc(r.wins)}</td></tr>`).join(''))}`;
        } },
        ahead,
      ];
    },
  };

  /* ---------- the dashboard widgets ----------
     One short card for each sport: what is on, and how the followed athletes are doing. With nobody followed, the leaders. */
  const NOUN = { golf: 'golfers', tennis: 'tennis players', ufc: 'fighters', nascar: 'drivers' };
  const mine = (tab) => HP.favs.players(tab);
  const optional = (x) => x.catch(() => []);
  /** The schedule is kept for hours, so an event in it that should long be over is not offered as the next one. */
  const stillAhead = (e) => !(Date.parse(e.start) < Date.now() - 12 * 60 * MIN);
  const wHead = (e, kicker, sub) => `<div class="ev-w-head"><div class="grow"><p class="ev-kicker">${esc(kicker)}</p><b>${esc(e.name)}</b>${sub.filter(Boolean).length ? `<div class="sub muted">${sub.filter(Boolean).map(esc).join(' · ')}</div>` : ''}</div>${chip(e)}</div>`;
  /** One athlete's line: `value` is what matters most about them right now. */
  const line = (sport, p, sub, value = '') => `<li class="${follows(sport, p) ? 'ev-mine' : ''}">${face(sport, p)}<span class="grow"><b>${esc(p.name)}</b>${sub ? `<small class="muted">${esc(sub)}</small>` : ''}</span>${value ? `<span class="ev-w-v">${esc(value)}</span>` : ''}</li>`;
  const lines = (items) => (items.length ? `<ul class="ev-w-list">${items.join('')}</ul>` : '');
  const note = (t) => `<p class="note ev-w-note">${esc(t)}</p>`;
  const absent = (people, why) => (people.length ? note(`${why}: ${people.map((p) => p.name).join(', ')}`) : '');
  const hidden = (tab) => `<div class="ev-w-note"><p class="note">Results are hidden in spoiler-free mode.</p><button type="button" class="pill-btn" data-act="reveal" data-id="sec:${tab}">Reveal</button></div>`;
  const foot = (tab, name) => `<div class="ev-w-foot"><button type="button" class="pill-btn" data-act="find-athletes" data-v="${tab}">Follow ${NOUN[tab]}</button><button type="button" class="pill-btn" data-act="open-tab" data-v="${tab}">${name} tab ›</button></div>`;

  async function golfWidget({ run, hide }) {
    const norm = (j) => events(j).map(golfField);
    const followed = mine('golf'), found = new Set();
    /** Whether a field that should be checked is missing: then nobody is said to be absent. */
    let missed = false, fields = 0;
    const opt = (x) => x.catch(() => { missed = true; return []; });
    const theirs = (e) => e.rows.filter((r) => followed.some((p) => p.id === r.id));
    const blocks = await each(GOLF, async ([name, path]) => {
      const current = await now(run, path, norm);
      const live = current.find((x) => x.state === 'in'), entry = live ? null : current.find((x) => x.state === 'pre' && x.rows.length);
      const e = live || current.filter((x) => x.rows.length && x.state === 'post').pop()
        || (await opt(past(run, path, norm, 60))).filter((x) => x.rows.length && x.state === 'post').pop();
      const next = live ? null : (await opt(coming(run, path, schedule, 90))).find((x) => !e || x.id !== e.id);
      if (live || entry) fields++; else if (next && Date.parse(next.start) - Date.now() < 7 * DAY) missed = true;
      let html = '';
      if (e) {
        html += wHead(e, name, [span(e), e.state === 'in' && e.round ? `Round ${e.round}` : '']);
        if (!hide) {
          const yours = theirs(e);
          // This week's finished event counts too, unless this tour's next field is already out.
          if (live || (!entry && Date.now() - Date.parse(e.end || e.start) < 3 * DAY)) yours.forEach((r) => found.add(r.id));
          html += lines((yours.length ? yours : e.rows.slice(0, followed.length ? 1 : 3)).map((r) => line('golf', r,
            [r.cut ? 'Missed the cut' : r.pos, e.state === 'in' ? (r.thru ? `${r.today} today, ${r.thru === 'F' ? 'finished' : `thru ${r.thru}`}` : 'Yet to play') : ''].filter(Boolean).join(' · '), r.score)));
        }
      }
      const ahead = entry || next;
      if (ahead && (!e || ahead.id !== e.id)) {
        html += wHead(ahead, `${name} · next`, [span(ahead), ahead.venue]);
        if (entry) { const yours = theirs(entry); yours.forEach((r) => found.add(r.id)); html += lines(yours.map((r) => line('golf', r, 'In the field'))); }
      }
      return html;
    });
    const body = blocks.filter(Boolean).join('');
    if (!body) return empty('No tournaments to show right now.');
    const sure = fields && !missed && !blocks.includes(null);
    return body + (hide ? hidden('golf') : sure ? absent(followed.filter((p) => !found.has(p.id)), "Not in this week's fields") : '');
  }

  async function tennisWidget({ run, h24, hide }) {
    const got = await each(TENNIS, async ([, path, slug]) => (await now(run, path, (j) => tennisEvents(j, slug))));
    const evs = got.flatMap((x) => x || []);
    const on = evs.filter((e) => e.state !== 'post');
    const heads = (list) => list.slice(0, 2).map((e) => wHead(e, 'Tournament', [span(e), e.place || e.venue])).join('');
    if (hide) return evs.length ? heads(on.length ? on : evs) + hidden('tennis') : empty('No tournaments on right now.');
    const all = evs.flatMap((e) => e.matches.map((m) => ({ m, e })));
    if (!all.length) return on.length ? heads(on) : empty(evs.length ? 'No singles matches on right now.' : 'No tournaments on right now.');
    const at = (x) => Date.parse(x.m.start) || 0;
    const byTime = all.slice().sort((a, b) => at(a) - at(b));
    const games = (p) => p.sets.map((s) => s.games).join(' ');
    /** A match as one player sees it. */
    const show = ({ m, e }, id) => {
      const me = m.players.find((p) => p.id === id) || m.players[0], other = m.players.find((p) => p !== me);
      const score = me.sets.map((s, i) => `${s.games}-${(other.sets[i] || {}).games ?? 0}`).join(' ');
      const value = m.state === 'pre' ? when(m.start, h24, !m.timed) : m.state === 'in' ? score || 'Live' : `${me.winner ? 'Won' : other.winner ? 'Lost' : 'Final'} ${score}`;
      return line('tennis', me, [m.state === 'in' ? 'Live' : '', `vs ${other.name}`, m.round, e.name].filter(Boolean).join(' · '), value.trim());
    };
    const followed = mine('tennis');
    if (followed.length) {
      const picks = followed.map((p) => {
        const his = byTime.filter((x) => x.m.players.some((q) => q.id === p.id));
        return { p, x: his.find((x) => x.m.state === 'in') || his.find((x) => x.m.state === 'pre') || his.filter((x) => x.m.state === 'post').pop() };
      });
      return lines(picks.filter((y) => y.x).map((y) => show(y.x, y.p.id))) + (got.includes(null) ? '' : absent(picks.filter((y) => !y.x).map((y) => y.p), "Not in this week's draws")) + (picks.some((y) => y.x) ? '' : heads(on));
    }
    const live = byTime.filter((x) => x.m.state === 'in'), ahead = byTime.filter((x) => x.m.state === 'pre' && at(x) > Date.now() - DAY);
    const pick = (live.length ? live : ahead.length ? ahead : byTime.slice().reverse()).slice(0, 3);
    return `<ul class="ev-matches">${pick.map(({ m }) => `<li class="ev-match"><div class="ev-meta"><span>${esc(m.round)}</span><span>${m.state === 'in' ? '<span class="chip live">Live</span>' : esc(m.state === 'post' ? 'Final' : when(m.start, h24, !m.timed))}</span></div>${m.players.map((p) => `<div class="ev-side${p.winner ? ' won' : ''}">${face('tennis', p)}<span class="grow">${esc(p.name)}</span><span class="muted">${esc(games(p))}</span></div>`).join('')}</li>`).join('')}</ul>`;
  }

  async function ufcWidget({ run, h24, hide }) {
    const path = 'mma/ufc';
    const current = await now(run, path, fightEvents);
    let missed = false;
    const opt = (x) => x.catch(() => { missed = true; return []; });
    const later = await opt(coming(run, path, fightEvents, 120));
    const seen = new Set(current.filter((e) => e.state === 'post').map((e) => e.id));
    const ahead = current.concat(later.filter(stillAhead)).filter((e) => e.state !== 'post' && !seen.has(e.id) && seen.add(e.id)).sort((a, b) => (Date.parse(a.start) || 0) - (Date.parse(b.start) || 0));
    const followed = mine('ufc');
    const next = ahead[0];
    let html = '';
    if (next) {
      const main = next.fights[0];
      html += wHead(hide ? { ...next, state: 'pre' } : next, next.state === 'in' && !hide ? 'Fighting now' : 'Next event', [when(next.start, h24), next.venue]);
      if (main) html += `${versus('mma', main.fighters.map((f) => ({ ...f, winner: false })), () => '')}${next.state === 'pre' ? countdown(next.start) : ''}`;
    }
    if (!followed.length) return html || empty('No events are listed yet.');
    const done = current.concat(await opt(past(run, path, fightEvents, 60)));
    done.sort((a, b) => (Date.parse(b.start) || 0) - (Date.parse(a.start) || 0));
    const boutIn = (list, id, ok) => {
      for (const e of list) { const f = e.fights.find((x) => ok(x) && x.fighters.some((y) => y.id === id)); if (f) return { e, f }; }
      return null;
    };
    const rows = [], none = [];
    followed.forEach((p) => {
      // Spoiler-free: a bout already over on a card still going is listed, without how it went.
      const x = boutIn(ahead, p.id, (f) => f.state !== 'post') || (hide ? boutIn(ahead, p.id, () => true) : boutIn(done, p.id, (f) => f.state === 'post'));
      if (!x) { none.push(p); return; }
      const me = x.f.fighters.find((y) => y.id === p.id), other = x.f.fighters.find((y) => y !== me);
      const value = x.f.state === 'pre' ? date(x.e.start) : hide && x.f.state === 'post' ? 'Result hidden' : x.f.state === 'in' ? (hide ? 'Now' : `Round ${x.f.round}`) : [me.winner ? 'Won' : other.winner ? 'Lost' : '', x.f.method].filter(Boolean).join(' · ') || 'Final';
      rows.push(line('mma', me, `vs ${other.name} · ${x.e.name}`, value));
    });
    return html + lines(rows) + (missed ? '' : absent(none, hide ? 'No fight scheduled' : 'No fight listed')) + (hide ? hidden('ufc') : '');
  }

  async function nascarWidget({ run, h24, hide }) {
    const path = 'racing/nascar-premier';
    const current = await now(run, path, raceEvents);
    const next = current.find((x) => x.state !== 'post') || (await optional(coming(run, path, raceEvents, 120))).find((x) => x.state === 'pre' && stillAhead(x) && !current.some((c) => c.id === x.id));
    const running = !!next && next.state === 'in' && !hide;
    let html = next ? wHead(hide ? { ...next, state: 'pre' } : next, running ? 'Racing now' : 'Next race', [when(next.start, h24), next.venue, next.tv]) + (next.state === 'pre' ? countdown(next.start) : '') : '';
    if (hide) return html ? html + hidden('nascar') : empty('No race is on the calendar yet.');
    const table = await get(run, `${path}:standings`, `${SITE}/v2/sports/${path}/standings`, raceStandings, 30 * MIN).catch(() => ({ rows: [] }));
    const followed = mine('nascar');
    const points = (r) => `${r.pos}${r.pos % 100 > 10 && r.pos % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][r.pos % 10] || 'th'} in points · ${r.points}`;
    const season = table.rows.length ? note(`${table.season || ''} standings`.trim()) : '';
    if (followed.length) {
      html += season;
      let last = current.filter((e) => e.state === 'post' && e.order.length).pop();
      if (!last && !running) last = (await optional(past(run, path, raceEvents, 120))).filter((e) => e.state === 'post' && e.order.length).pop();
      html += lines(followed.map((p) => {
        const row = table.rows.find((r) => r.id === p.id);
        const live = running && next.order.find((r) => r.id === p.id);
        const was = !running && last && last.order.find((r) => r.id === p.id);
        return line('rpm', { ...p, ...(row || {}), id: p.id, name: p.name }, row ? points(row) : '', live ? `Running P${live.pos}` : was ? `Last race P${was.pos}` : '');
      }));
    } else if (running) html += lines(next.order.slice(0, 3).map((r) => line('rpm', r, '', `P${r.pos}`)));
    else if (table.rows.length) html += season + lines(table.rows.slice(0, 3).map((r) => line('rpm', r, points(r))));
    return html || empty('No race is on the calendar yet.');
  }

  /** Saved data shown because ESPN couldn't be reached says what was last seen, never that it is live. */
  const unlive = (html) => html.replace(/<span class="chip live">[^<]*<\/span>/g, '<span class="chip">Last seen</span>').replace(/(Fighting|Racing) now/g, 'Last seen').replace(/(<small class="muted">)Live · /g, '$1');
  const widgetBody = (tab, name, body) => async (opts) => {
    const html = await body(opts);
    return `<div class="ev-w">${opts.run && opts.run.fellBack ? unlive(html) : html}${foot(tab, name)}</div>`;
  };
  const WIDGETS = new Map([['golf', widgetBody('golf', 'Golf', golfWidget)], ['tennis', widgetBody('tennis', 'Tennis', tennisWidget)], ['ufc', widgetBody('ufc', 'UFC', ufcWidget)], ['nascar', widgetBody('nascar', 'NASCAR', nascarWidget)]]);

  /** Each tab's headline feeds. */
  const NEWS = new Map([['golf', GOLF], ['tennis', TENNIS], ['ufc', [['UFC', 'mma/ufc']]], ['nascar', [['NASCAR', 'racing/nascar-premier']]]]);
  const BY_ID = new Map(Object.entries(PAGES)); // a Map, so a name such as "constructor" finds nothing
  HP.events = {
    has: (id) => BY_ID.has(id),
    widget: (id, opts) => (WIDGETS.has(id) ? WIDGETS.get(id)(opts) : Promise.resolve('')),
    cards: (id, opts) => {
      const page = BY_ID.get(id);
      if (typeof page !== 'function') return [];
      const out = page(opts);
      // Headlines give results away: in spoiler-free mode they come back with the rest, on Reveal.
      return opts.news === false || opts.hide ? out : out.concat(newsCard(opts.run, NEWS.get(id).map(([, path]) => path), opts.art));
    },
    golfField, tennisEvents, fightEvents, raceEvents, raceStandings,
  };
})(window.HP);
