/* HomePlate: UI. Plain DOM, event delegation, no frameworks, no inline handlers. */
(function (HP) {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const S = () => HP.settings.get();
  const lg = () => HP.leagues[S().league];
  const h24 = () => S().timeFormat === '24';
  const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : '#667085');

  const ui = {
    date: new Date(),          // day shown in the games widget
    expanded: new Set(),       // expanded game ids
    revealed: new Set(),       // spoiler-free mode: games whose score was revealed
    schedTeam: null,
    pickerTab: 'teams',
    pickerTeam: null,
    pickerQuery: '',
    token: 0,
    seq: {},             // per-widget request counter (drops stale responses)
    liveSeen: false,
    tick: 0,
  };

  /* ---------------- small view helpers ---------------- */
  function logo(t, cls = '') {
    const c = safeColor(t.color);
    if (!S().showLogos) return `<span class="badge ${cls}" style="background:${c}">${HP.esc(t.abbr)}</span>`;
    return `<img class="logo ${cls}" src="${HP.esc(HP.safeUrl(t.logo))}" alt="" loading="lazy" data-abbr="${HP.esc(t.abbr)}" data-color="${c}">`;
  }
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (img && img.tagName === 'IMG' && img.classList.contains('logo')) {
      const b = document.createElement('span');
      b.className = 'badge';
      b.style.background = img.dataset.color || '#667085';
      b.textContent = img.dataset.abbr || '?';
      img.replaceWith(b);
    } else if (img && img.tagName === 'IMG' && img.classList.contains('avatar')) {
      img.removeAttribute('src');
    } else if (img && img.tagName === 'IMG') {
      img.remove();
    }
  }, true);

  const teamOf = (id) => lg().teamById(id);
  const skeleton = (n = 3) => Array.from({ length: n }, () => '<div class="skeleton"></div>').join('');
  const errBox = (msg) => `<div class="err">Couldn't load this right now (${HP.esc(msg)}). It will retry automatically.</div>`;

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status');
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  /* ---------------- header: clock & greeting ---------------- */
  function updateClock() {
    const now = new Date();
    const s = S();
    $('#clock').classList.toggle('hidden', !s.showClock);
    $('#clock-t').textContent = HP.fmtTime(now, h24());
    $('#clock-d').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  }
  let heroLine = '';
  function renderGreeting() {
    const s = S();
    const el = $('#greet');
    el.classList.toggle('hidden', !s.showGreeting);
    const hr = new Date().getHours();
    const part = hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening';
    $('#greet-h').textContent = `Good ${part}${s.userName ? ', ' + s.userName : ''}`;
    $('#greet-p').textContent = heroLine || 'Here is what is happening around the league.';
  }

  /* ---------------- widgets ---------------- */
  const W = {};

  /* --- My teams (hero cards) --- */
  W.myteams = {
    bare: true, col: 'main',
    async body() {
      const L = lg();
      const ids = HP.favs.teams(L.id).filter((id) => teamOf(id));
      if (!ids.length) return `<div class="card"><div class="empty">Pick your favorite teams to see their next game, live score and record right here.<br><br><button class="btn primary" data-act="open-picker" data-v="teams">Choose teams</button></div></div>`;
      const [standings, today, yday] = await Promise.all([L.standings().catch(() => []), L.scoreboard(new Date()).catch(() => []), L.scoreboard(HP.addDays(new Date(), -1)).catch(() => [])]);
      const todays = [...today, ...yday.filter((g) => g.state === 'in')];
      const cards = await HP.pool(ids, 4, async (id) => {
        const t = teamOf(id);
        const sched = await L.teamSchedule(id).catch(() => []);
        const fresh = (g) => todays.find((x) => x.id === g.id) || g;
        const now = Date.now();
        let live = sched.map(fresh).find((g) => g.state === 'in');
        let next = sched.map(fresh).find((g) => g.state === 'pre' && new Date(g.date).getTime() > now - 3 * 3600e3);
        let last = [...sched].reverse().map(fresh).find((g) => g.state === 'post');
        const todayFinal = todays.find((g) => g.state === 'post' && (g.home.id === id || g.away.id === id));
        if (todayFinal && HP.sameDay(new Date(todayFinal.date), new Date())) last = todayFinal;
        const game = live || next;
        const row = standings.find((r) => r.teamId === String(id));
        return { t, game, live: !!live, last, row };
      });
      if (cards.some((c) => c && c.live)) ui.liveSeen = true;
      const first = cards[0];
      if (first && first.game) {
        const g = first.game; const opp = g.home.id === first.t.id ? g.away : g.home; const home = g.home.id === first.t.id;
        const d = new Date(g.date);
        heroLine = first.live ? `${first.t.short} are playing right now.` : `${first.t.short} ${HP.sameDay(d, new Date()) ? 'play today' : 'play ' + HP.fmtDayLabel(d).toLowerCase()} ${home ? 'vs' : 'at'} ${opp.short} at ${HP.fmtTime(d, h24())}.`;
        renderGreeting();
      }
      return `<div class="hero-grid">${cards.filter(Boolean).map(heroCard).join('')}</div>`;
    },
  };

  function heroCard(c) {
    const { t, game: g, last, row } = c;
    const s = S();
    const color = safeColor(t.color2 && HP.luminance(t.color) < 0.04 ? HP.mix(t.color, t.color2, 0.55) : t.color);
    let inner = '';
    if (g) {
      const live = g.state === 'in';
      const d = new Date(g.date);
      const hide = s.hideScores && !ui.revealed.has(g.id);
      const side = (x) => `<div class="hero-team">${logo(x, 'lg')}<span>${HP.esc(x.short)}</span><small>${HP.esc(x.record || '')}</small></div>`;
      const mid = live
        ? `<div class="hero-score">${hide ? '<span class="hidden-score">• – •</span>' : `${HP.esc(g.away.score ?? 0)} – ${HP.esc(g.home.score ?? 0)}`}</div><div class="hero-sub">${HP.esc(g.status)}</div>`
        : `<div class="hero-when">${HP.esc(HP.fmtDayLabel(d))}</div><div class="hero-score" style="font-size:1.5rem">${HP.esc(HP.fmtTime(d, h24()))}</div>`;
      inner = `<div class="lbl">${live ? '<span class="chip live">Live</span>' : 'Next game'} <span class="tn">${HP.esc(t.name)}</span></div>
        <div class="hero-row">${side(g.away)}<div class="hero-mid">${mid}</div>${side(g.home)}</div>
        <div class="hero-foot">${g.venue ? `<span>${HP.esc(g.venue)}</span>` : ''}${g.broadcasts.length ? `<span>📺 ${HP.esc(g.broadcasts.join(', '))}</span>` : ''}${g.note ? `<span>${HP.esc(g.note)}</span>` : ''}</div>`;
    } else {
      inner = `<div class="lbl">${HP.esc(t.name)}</div><div class="hero-row"><div class="hero-team">${logo(t, 'lg')}</div><div class="hero-mid hero-sub">No upcoming games scheduled</div><div></div></div>`;
    }
    let lastLine = '';
    if (last) {
      const home = last.home.id === t.id; const me = home ? last.home : last.away; const opp = home ? last.away : last.home;
      const won = me.score > opp.score;
      const hide = s.hideScores && !ui.revealed.has(last.id);
      lastLine = `<span>Last: <b>${hide ? 'hidden' : (won ? 'W' : 'L') + ' ' + HP.esc(me.score) + '–' + HP.esc(opp.score)}</b> ${home ? 'vs' : 'at'} ${HP.esc(opp.abbr)}${/OT|SO/.test(last.status) ? ' (' + HP.esc(last.status.replace('Final/', '')) + ')' : ''}</span>`;
    }
    const rec = row ? `<span><b>${HP.esc(row.w)}-${HP.esc(row.l)}-${HP.esc(row.otl)}</b> record</span><span><b>${HP.esc(row.pts)}</b> pts</span><span>${HP.esc(row.streak)}</span>` : '';
    const foot = (rec || lastLine) ? `<div class="hero-rec">${rec}${lastLine}</div>` : '';
    return `<article class="card hero ${g && g.state === 'in' ? 'live' : ''}" style="--tc:${color}">${inner}${foot}</article>`;
  }

  /* --- Games for a day --- */
  W.games = {
    col: 'main', title: 'Games',
    head() {
      const s = S();
      return `<div class="seg" role="group" aria-label="Filter games"><button data-act="filter" data-v="all" aria-pressed="${s.gamesFilter === 'all'}">All</button><button data-act="filter" data-v="favorites" aria-pressed="${s.gamesFilter === 'favorites'}">Favorites</button></div>
        <div class="date-nav"><button class="pill-btn" data-act="date-prev" aria-label="Previous day">‹</button><button class="pill-btn" data-act="date-today">Today</button><button class="pill-btn" data-act="date-next" aria-label="Next day">›</button></div>`;
    },
    async body() {
      const s = S(); const L = lg();
      const today = new Date(); today.setHours(12, 0, 0, 0);
      const sel = new Date(ui.date); sel.setHours(12, 0, 0, 0);
      const start = new Date(Math.min(HP.addDays(today, -s.daysBack), HP.addDays(sel, -1)));
      const end = new Date(Math.max(HP.addDays(today, s.daysAhead), HP.addDays(sel, 1)));
      const days = [];
      for (let d = new Date(start); d <= end; d = HP.addDays(d, 1)) days.push(new Date(d));
      const strip = `<div class="day-strip" role="group" aria-label="Pick a day">${days.map((d) => `<button class="day" data-act="date-pick" data-v="${HP.ymd(d)}" aria-pressed="${HP.sameDay(d, sel)}">${d.toLocaleDateString([], { weekday: 'short' })}<b>${d.getDate()}</b>${HP.sameDay(d, today) ? '<span class="dot"></span>' : ''}</button>`).join('')}</div>`;
      let games = await L.scoreboard(sel);
      if (games.some((g) => g.state === 'in')) ui.liveSeen = true;
      const favIds = HP.favs.teams(L.id);
      if (s.gamesFilter === 'favorites') games = games.filter((g) => HP.favs.gameFav(L.id, g));
      if (s.favoritesFirst) games = games.slice().sort((a, b) => (!!HP.favs.gameFav(L.id, b) - !!HP.favs.gameFav(L.id, a)) || 0);
      const label = `<div class="row" style="background:var(--surface2)"><b>${HP.esc(HP.fmtDayLabel(sel))}</b><span class="muted">${HP.esc(sel.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }))}</span><span class="right muted" style="margin-left:auto">${games.length} game${games.length === 1 ? '' : 's'}</span></div>`;
      if (!games.length) return strip + label + `<div class="empty">${s.gamesFilter === 'favorites' && favIds.length ? 'None of your teams play this day.' : 'No games scheduled.'}</div>`;
      return strip + label + games.map(gameRow).join('');
    },
  };

  function gameRow(g) {
    const s = S(); const L = lg();
    const favId = HP.favs.gameFav(L.id, g);
    const ft = favId ? teamOf(favId) : null;
    const started = g.state === 'in' || g.state === 'post';
    const hide = s.hideScores && !ui.revealed.has(g.id) && started;
    const showScore = started;
    const lost = (me, other) => !hide && g.state === 'post' && me.score < other.score;
    const team = (x, o) => `<div class="tm ${lost(x, o) ? 'lost' : ''} ${HP.favs.isTeam(L.id, x.id) ? 'isfav' : ''}">${logo(x)}<span class="nm">${HP.esc(x.name)}${HP.favs.isTeam(L.id, x.id) ? ' <span class="star" title="Favorite">★</span>' : ''}<span class="rec">${HP.esc(x.record)}</span></span>${showScore ? `<span class="sc">${hide ? '<span class="hidden-score">–</span>' : x.score ?? ''}</span>` : ''}</div>`;
    const d = new Date(g.date);
    let side;
    if (g.state === 'in') side = `<span class="chip live">Live</span><span class="big">${HP.esc(g.status)}</span>`;
    else if (g.state === 'post') side = `<span class="chip">${HP.esc(g.status)}</span>`;
    else if (g.state === 'postponed') side = `<span class="chip">${HP.esc(g.status || 'Postponed')}</span>`;
    else side = `<span class="big">${HP.esc(HP.fmtTime(d, h24()))}</span><span>${HP.esc(g.broadcasts.slice(0, 2).join(', '))}</span>`;
    const open = ui.expanded.has(g.id);
    return `<div class="game ${favId ? 'fav' : ''}" style="--tc:${ft ? safeColor(ft.color2 && HP.luminance(ft.color) < 0.04 ? HP.mix(ft.color, ft.color2, 0.55) : ft.color) : 'transparent'}" data-gid="${HP.esc(g.id)}">
      <button class="game-main" data-act="game-toggle" data-id="${HP.esc(g.id)}" aria-expanded="${open}">
        <div>${team(g.away, g.home)}${team(g.home, g.away)}</div>
        <div class="game-side">${side}</div>
      </button>
      ${open ? `<div class="detail" id="d-${HP.esc(g.id)}">${detailStatic(g, hide)}<div data-dyn>Loading…</div></div>` : ''}
    </div>`;
  }

  function detailStatic(g, hide) {
    const bits = [];
    if (g.venue) bits.push(`<span>📍 ${HP.esc(g.venue)}</span>`);
    if (g.broadcasts.length) bits.push(`<span>📺 ${HP.esc(g.broadcasts.join(', '))}</span>`);
    if (g.odds && g.odds.details) bits.push(`<span>Line: ${HP.esc(g.odds.details)}${g.odds.overUnder ? ' · O/U ' + HP.esc(g.odds.overUnder) : ''}</span>`);
    if (g.note) bits.push(`<span>${HP.esc(g.note)}</span>`);
    let html = `<div class="meta-line">${bits.join('')}</div>`;
    if (hide) html += `<div><button class="pill-btn" data-act="reveal" data-id="${HP.esc(g.id)}">Reveal score &amp; details</button></div>`;
    return html;
  }

  async function loadDetail(gid) {
    const box = document.querySelector(`#d-${CSS.escape(gid)} [data-dyn]`);
    if (!box) return;
    const L = lg();
    const day = await L.scoreboard(ui.date).catch(() => []);
    const g = day.find((x) => x.id === gid);
    if (!g) { box.textContent = ''; return; }
    const started = g.state === 'in' || g.state === 'post';
    if (S().hideScores && !ui.revealed.has(gid) && started) { box.textContent = ''; return; }
    let html = '';
    const leaders = [g.away, g.home].filter((t) => t.leaders && t.leaders.length);
    if (g.state === 'pre') {
      const goalies = [g.away, g.home].filter((t) => t.goalie);
      if (goalies.length) html += `<div><h4>Probable goalies</h4>${goalies.map((t) => `<div>${HP.esc(t.abbr)}: ${HP.esc(t.goalie.name)}</div>`).join('')}</div>`;
    }
    try {
      const d = await L.gameDetail(gid, g.state === 'in');
      if (d.goals.length) {
        html += `<div><h4>Scoring</h4>${d.goals.map((x) => { const t = x.teamId && teamOf(x.teamId); return `<div class="goal"><span class="when">${HP.esc(x.period || '')} ${HP.esc(x.clock || '')}</span><span>${t ? `<b>${HP.esc(t.abbr)}</b> ` : ''}${HP.esc(x.text)}${x.strength && x.strength !== 'Even Strength' ? ' · ' + HP.esc(x.strength) : ''}</span><span class="scr">${HP.esc(x.away)}–${HP.esc(x.home)}</span></div>`; }).join('')}</div>`;
      } else if (started) html += `<div class="muted">No goals yet.</div>`;
      if (d.stars.length) html += `<div><h4>Three stars</h4>${d.stars.map((x) => `<div>${HP.esc(x.label)}: <b>${HP.esc(x.name)}</b> ${x.teamId && teamOf(x.teamId) ? '(' + HP.esc(teamOf(x.teamId).abbr) + ')' : ''}</div>`).join('')}</div>`;
      if (d.seriesSummary) html += `<div class="muted">Season series: ${HP.esc(d.seriesSummary)}</div>`;
    } catch (e) { html += `<div class="muted">Game details are not available yet.</div>`; }
    if (leaders.length && started) html += `<div class="leaders">${leaders.map((t) => `<div><h4>${HP.esc(t.abbr)} leaders</h4>${t.leaders.map((l) => `<div>${HP.esc(l.label)}: <b>${HP.esc(l.name)}</b> (${HP.esc(l.value)})</div>`).join('')}</div>`).join('')}</div>`;
    html += `<div><a href="${HP.esc(HP.safeUrl(g.link))}" target="_blank" rel="noopener noreferrer">Full game page on ESPN ↗</a></div>`;
    if (document.body.contains(box)) box.innerHTML = html;
  }

  /* --- Team schedule --- */
  W.schedule = {
    col: 'side', title: 'Team schedule',
    head() { return ''; },
    async body() {
      const L = lg(); const ids = HP.favs.teams(L.id).filter((id) => teamOf(id));
      if (!ids.length) return `<div class="empty">Choose a favorite team to see its schedule.</div>`;
      if (!ids.includes(ui.schedTeam)) ui.schedTeam = ids[0];
      const tabs = ids.length > 1 ? `<div class="team-tabs">${ids.map((id) => `<button class="pill-btn" data-act="sched-team" data-id="${HP.esc(id)}" aria-pressed="${id === ui.schedTeam}">${HP.esc(teamOf(id).abbr)}</button>`).join('')}</div>` : '';
      const sched = await L.teamSchedule(ui.schedTeam);
      const now = Date.now();
      const done = sched.filter((g) => g.state === 'post').slice(-3);
      const upcoming = sched.filter((g) => (g.state === 'pre' || g.state === 'in') && new Date(g.date).getTime() > now - 6 * 3600e3).slice(0, 6);
      const t = teamOf(ui.schedTeam); const s = S();
      const row = (g) => {
        const home = g.home.id === t.id; const opp = home ? g.away : g.home; const me = home ? g.home : g.away;
        const d = new Date(g.date);
        let r;
        if (g.state === 'post') {
          const won = me.score > opp.score; const hide = s.hideScores && !ui.revealed.has(g.id);
          r = hide ? '<span class="chip">Final</span>' : `<span class="chip ${won ? 'win' : 'loss'}">${won ? 'W' : 'L'}</span> ${HP.esc(me.score)}–${HP.esc(opp.score)}${/OT|SO/.test(g.status) ? ' ' + HP.esc(g.status.replace('Final/', '')) : ''}`;
        } else if (g.state === 'in') r = `<span class="chip live">Live</span>`;
        else if (g.state === 'postponed') r = `<span class="chip">Postponed</span>`;
        else r = `${HP.esc(HP.fmtTime(d, h24()))}`;
        return `<div class="row">${logo(opp, 'sm')}<div class="grow"><div class="t1">${home ? 'vs' : '@'} ${HP.esc(opp.name)}</div><div class="t2">${HP.esc(HP.fmtShortDate(d))}</div></div><div class="r">${r}</div></div>`;
      };
      return tabs + `<div style="padding-top:8px">${done.map(row).join('')}${upcoming.map(row).join('') || '<div class="empty">No more games scheduled.</div>'}</div>`;
    },
  };

  /* --- Standings --- */
  W.standings = {
    col: 'side', title: 'Standings',
    head() {
      const v = S().standingsView;
      return `<div class="seg" role="group" aria-label="Standings view">${['division', 'conference', 'league'].map((x) => `<button data-act="standings-view" data-v="${x}" aria-pressed="${v === x}">${x[0].toUpperCase() + x.slice(1, x === 'conference' ? 4 : undefined)}${x === 'conference' ? '.' : ''}</button>`).join('')}</div>`;
    },
    async body() {
      const L = lg(); const s = S();
      const rows = await L.standings();
      const favs = HP.favs.teams(L.id);
      const anchor = rows.find((r) => r.teamId === favs[0]);
      const cmp = (a, b) => (b.ptsNum - a.ptsNum) || (parseFloat(b.rw) - parseFloat(a.rw));
      let groups = [];
      if (s.standingsView === 'division') {
        const div = anchor ? anchor.division : 'Metropolitan';
        groups = [{ name: div + ' Division', rows: rows.filter((r) => r.division === div).sort(cmp) }];
      } else if (s.standingsView === 'conference') {
        const conf = anchor ? anchor.conference : 'East';
        groups = [{ name: conf + 'ern Conference', rows: rows.filter((r) => r.conference === conf).sort(cmp) }];
      } else groups = [{ name: 'League', rows: rows.slice().sort(cmp) }];
      const tr = (r, i) => `<tr class="${favs.includes(r.teamId) ? 'fav' : ''}"><td class="team"><span class="rk">${i + 1}</span>${logo({ logo: r.logo, abbr: r.abbr, color: (teamOf(r.teamId) || {}).color }, 'sm')}${HP.esc(r.abbr)}</td><td>${HP.esc(r.gp)}</td><td>${HP.esc(r.w)}</td><td>${HP.esc(r.l)}</td><td>${HP.esc(r.otl)}</td><td class="pts">${HP.esc(r.pts)}</td><td>${HP.esc(r.diff)}</td></tr>`;
      return `<table class="st"><thead><tr><th>Team</th><th>GP</th><th>W</th><th>L</th><th>OTL</th><th>PTS</th><th>DIFF</th></tr></thead><tbody>${groups.map((gp) => `<tr class="grp"><td colspan="7">${HP.esc(gp.name)}</td></tr>${gp.rows.map(tr).join('')}`).join('')}</tbody></table>`;
    },
  };

  /* --- Favorite players --- */
  const SKATER = ['GP', 'G', 'A', 'PTS', '+/-'];
  const GOALIE = ['GP', 'WINS', 'L', 'GAA', 'SV%'];
  const LABEL = { WINS: 'W' };
  const LAST_SKATER = ['G', 'A', 'S', 'TOI/G'];
  const LAST_GOALIE = ['SA', 'GA', 'SV', 'SV%'];
  W.players = {
    col: 'side', title: 'My players',
    head() { return `<button class="pill-btn" data-act="open-picker" data-v="players">Edit</button>`; },
    async body() {
      const L = lg(); const ps = HP.favs.players(L.id);
      if (!ps.length) return `<div class="empty">Follow players to see their season stats here.<br><br><button class="btn primary" data-act="open-picker" data-v="players">Choose players</button></div>`;
      const out = await HP.pool(ps, 4, async (p) => ({ p, d: await L.player(p.id).catch(() => null) }));
      return out.filter(Boolean).map(({ p, d }) => {
        const t = teamOf(p.teamId) || { abbr: '', color: '#667085' };
        let stats = '';
        if (d && d.stats.length) {
          const pref = p.pos === 'G' ? GOALIE : SKATER;
          let pick = pref.map((l) => d.stats.find((s) => s.label === l)).filter(Boolean);
          if (pick.length < 3) pick = d.stats.slice(0, 5);
          stats = `<div class="stats">${pick.map((x) => `<div class="stat"><b>${HP.esc(x.value)}</b><span>${HP.esc(LABEL[x.label] || x.label)}</span></div>`).join('')}</div>`;
        } else stats = `<div class="sub">Stats not available</div>`;
        const lg0 = d && d.games && d.games[0];
        if (lg0) {
          const want = p.pos === 'G' ? LAST_GOALIE : LAST_SKATER;
          const bits = want.map((l) => lg0.stats.find((x) => x.label === l)).filter((x) => x && x.value !== undefined).map((x) => `${HP.esc(x.label === 'TOI/G' ? 'TOI' : x.label)} ${HP.esc(x.value)}`);
          const hide = S().hideScores;
          stats += `<div class="sub" style="margin-top:6px">Last game: ${HP.esc(lg0.atVs || '')} ${HP.esc(lg0.opp || '')}${hide ? '' : ` · ${HP.esc(lg0.result || '')} ${HP.esc(lg0.score || '')}`} · ${bits.join(' · ')}</div>`;
        }
        return `<div class="player" style="--tc:${safeColor(t.color2 && HP.luminance(t.color) < 0.04 ? HP.mix(t.color, t.color2, 0.55) : t.color)}">
          ${p.headshot ? `<img class="avatar" src="${HP.esc(HP.safeUrl(p.headshot))}" alt="" loading="lazy">` : '<span class="avatar"></span>'}
          <div><div class="nm">${HP.esc(p.name)}</div><div class="sub">${HP.esc(t.abbr)} · ${HP.esc(p.pos)}${p.jersey ? ' · #' + HP.esc(p.jersey) : ''}${d ? ' · ' + HP.esc(d.statsTitle) : ''}</div>${stats}</div></div>`;
      }).join('');
    },
  };

  /* --- News --- */
  W.news = {
    col: 'side', title: 'News',
    head() { return ''; },
    async body() {
      const L = lg(); const ids = HP.favs.teams(L.id).slice(0, 3);
      const lists = await Promise.all((ids.length ? ids : [null]).map((id) => L.news(id).catch(() => [])));
      const seen = new Set(); const items = [];
      lists.flat().sort((a, b) => new Date(b.published) - new Date(a.published)).forEach((a) => { if (!seen.has(a.id)) { seen.add(a.id); items.push(a); } });
      if (!items.length) return `<div class="empty">No news right now.</div>`;
      return items.slice(0, 8).map((a) => `<a class="news" href="${HP.esc(HP.safeUrl(a.url))}" target="_blank" rel="noopener noreferrer"><div><div class="h">${HP.esc(a.headline)}</div><div class="m">${HP.esc(HP.timeAgo(a.published))} · ESPN</div></div>${a.image ? `<img src="${HP.esc(HP.safeUrl(a.image))}" alt="" loading="lazy">` : ''}</a>`).join('');
    },
  };

  /* ---------------- layout & refresh ---------------- */
  function renderLayout() {
    const s = S();
    const cols = { main: [], side: [] };
    s.widgets.filter((w) => w.on && W[w.id]).forEach((w) => cols[W[w.id].col].push(w.id));
    const shell = (id) => W[id].bare
      ? `<section data-w="${id}"><div data-body>${skeleton(1)}</div></section>`
      : `<section class="card" data-w="${id}"><div class="card-h"><h2>${HP.esc(W[id].title)}</h2><div class="right" data-head></div></div><div data-body>${skeleton(3)}</div></section>`;
    $('#col-main').innerHTML = cols.main.map(shell).join('');
    $('#col-side').innerHTML = cols.side.map(shell).join('');
    const grid = $('.grid');
    grid.style.gridTemplateColumns = cols.side.length ? '' : '1fr';
    $('#col-side').classList.toggle('hidden', !cols.side.length);
    $('#col-main').classList.toggle('hidden', !cols.main.length);
    if (!cols.main.length) grid.style.gridTemplateColumns = '1fr';
    [...cols.main, ...cols.side].forEach((id) => refreshWidget(id));
  }

  async function refreshWidget(id, token = ui.token) {
    const sec = document.querySelector(`[data-w="${id}"]`);
    if (!sec || !W[id]) return;
    const head = sec.querySelector('[data-head]');
    if (head && W[id].head) head.innerHTML = W[id].head();
    const seq = (ui.seq[id] = (ui.seq[id] || 0) + 1);
    try {
      const html = await W[id].body();
      if (token !== ui.token || seq !== ui.seq[id] || !document.body.contains(sec)) return;
      sec.querySelector('[data-body]').innerHTML = html;
      if (id === 'games') [...ui.expanded].forEach((gid) => loadDetail(gid));
    } catch (e) {
      if (token !== ui.token || seq !== ui.seq[id]) return;
      sec.querySelector('[data-body]').innerHTML = errBox(e.message || 'network error');
    }
    $('#updated').textContent = 'Updated ' + HP.fmtTime(new Date(), h24());
  }

  function renderAll() {
    ui.token++;
    HP.applyTheme();
    document.body.classList.toggle('no-logos', !S().showLogos);
    updateClock(); renderGreeting();
    renderLayout();
  }

  function refreshLive() {
    ['myteams', 'games', 'schedule'].forEach((id) => refreshWidget(id));
  }

  /* ---------------- settings drawer ---------------- */
  const sel = (key, val, opts) => `<select class="input" data-set="${key}">${opts.map(([v, l]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const sw = (key, val) => `<span class="switch"><input type="checkbox" data-set="${key}" ${val ? 'checked' : ''}><span></span></span>`;
  const field = (label, ctl, id) => `<div class="field"><label ${id ? `for="${id}"` : ''}>${label}</label>${ctl}</div>`;

  function renderDrawer() {
    const s = S(); const L = lg();
    const favTeams = HP.favs.teams(L.id).filter((id) => teamOf(id));
    const themes = HP.THEMES.map((t) => `<button class="theme-opt" data-act="theme" data-v="${t.id}" aria-pressed="${s.theme === t.id}"><span class="sw" style="background:${t.sw[0]}"><i style="background:${t.sw[1]}"></i></span>${HP.esc(t.name)}</button>`).join('');
    const wnames = { myteams: 'My teams', games: 'Games', schedule: 'Team schedule', standings: 'Standings', players: 'My players', news: 'News' };
    const widgets = s.widgets.map((w, i) => `<div class="witem"><span class="grow">${wnames[w.id]}</span><button class="mini" data-act="widget-move" data-id="${w.id}" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="mini" data-act="widget-move" data-id="${w.id}" data-v="1" ${i === s.widgets.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><span class="switch"><input type="checkbox" data-act="widget-toggle" data-id="${w.id}" ${w.on ? 'checked' : ''} aria-label="Show ${wnames[w.id]}"><span></span></span></div>`).join('');
    const teams = favTeams.length ? favTeams.map((id, i) => { const t = teamOf(id); return `<div class="witem">${logo(t, 'sm')}<span class="grow">${HP.esc(t.name)}${i === 0 ? ' <span class="muted">(main)</span>' : ''}</span><button class="mini" data-act="team-move" data-id="${HP.esc(id)}" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="mini" data-act="team-move" data-id="${HP.esc(id)}" data-v="1" ${i === favTeams.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button class="mini" data-act="team-remove" data-id="${HP.esc(id)}" aria-label="Remove">✕</button></div>`; }).join('') : '<div class="muted">No teams yet.</div>';
    $('#drawer-b').innerHTML = `
      <div class="sec"><h3>Favorites</h3><div class="wlist">${teams}</div>
        <div class="btn-row" style="margin-top:10px"><button class="btn primary" data-act="open-picker" data-v="teams">Add / edit teams</button><button class="btn" data-act="open-picker" data-v="players">Players</button></div>
        <p class="note">The first team is your main team: it drives the Team Colors theme and the standings view.</p></div>
      <div class="sec"><h3>Theme</h3><div class="themes">${themes}</div>
        ${field('Custom accent color', `<span style="display:flex;gap:6px;align-items:center"><input class="input" type="color" id="accent" data-set="accent" value="${HP.esc(/^#[0-9a-f]{6}$/i.test(s.accent) ? s.accent : '#58a6ff')}"><button class="btn" data-act="accent-reset">Reset</button></span>`, 'accent')}</div>
      <div class="sec"><h3>Look &amp; feel</h3>
        ${field('Density', sel('density', s.density, [['comfortable', 'Comfortable'], ['compact', 'Compact']]))}
        ${field('Corners', sel('radius', s.radius, [['sharp', 'Sharp'], ['round', 'Rounded'], ['pill', 'Extra round']]))}
        ${field('Font', sel('font', s.font, [['system', 'System'], ['rounded', 'Rounded'], ['serif', 'Serif'], ['mono', 'Monospace']]))}
        ${field('Background', sel('background', s.background, [['glow', 'Glow'], ['plain', 'Plain'], ['grid', 'Grid']]))}
        ${field('Team logos', sw('showLogos', s.showLogos))}</div>
      <div class="sec"><h3>Dashboard</h3>
        ${field('Your name', `<input class="input" type="text" data-set="userName" value="${HP.esc(s.userName)}" placeholder="Optional" maxlength="30" style="width:150px" aria-label="Your name">`)}
        ${field('Greeting', sw('showGreeting', s.showGreeting))}
        ${field('Clock', sw('showClock', s.showClock))}
        ${field('Time format', sel('timeFormat', s.timeFormat, [['12', '12-hour'], ['24', '24-hour']]))}
        ${field('Favorite games first', sw('favoritesFirst', s.favoritesFirst))}
        ${field('Hide scores (spoiler-free)', sw('hideScores', s.hideScores))}
        ${field('Days shown before today', sel('daysBack', s.daysBack, [0, 1, 2, 3, 5, 7].map((n) => [n, n])))}
        ${field('Days shown ahead', sel('daysAhead', s.daysAhead, [1, 3, 5, 7, 10, 14].map((n) => [n, n])))}
        ${field('Auto-refresh live games', sw('autoRefresh', s.autoRefresh))}</div>
      <div class="sec"><h3>Widgets</h3><div class="wlist">${widgets}</div></div>
      <div class="sec"><h3>Your data</h3>
        <p class="note" style="margin-top:0">Everything is stored only in this browser. No account, no tracking.</p>
        <div class="btn-row"><button class="btn" data-act="export">Export settings</button><button class="btn" data-act="import">Import…</button><button class="btn" data-act="clear-cache">Clear cached data</button><button class="btn danger" data-act="reset">Reset everything</button></div>
        <input type="file" id="import-file" accept="application/json,.json" class="hidden"></div>`;
  }

  function openDrawer() { renderDrawer(); $('#drawer').classList.add('on'); $('#scrim').classList.add('on'); $('#drawer').removeAttribute('inert'); $('#drawer-close').focus(); }
  function closeDrawer() { $('#drawer').classList.remove('on'); $('#drawer').setAttribute('inert', ''); if (!$('#picker').classList.contains('on')) $('#scrim').classList.remove('on'); $('#open-settings').focus(); }

  /* ---------------- picker (teams & players) ---------------- */
  function renderPicker() {
    const L = lg(); const b = $('#picker-b');
    const tabs = `<div class="seg" role="group"><button data-act="picker-tab" data-v="teams" aria-pressed="${ui.pickerTab === 'teams'}">Teams</button><button data-act="picker-tab" data-v="players" aria-pressed="${ui.pickerTab === 'players'}">Players</button></div>`;
    $('#picker-tabs').innerHTML = tabs;
    if (ui.pickerTab === 'teams') {
      const q = ui.pickerQuery.toLowerCase();
      const teams = L.teams.filter((t) => !q || t.name.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q)).sort((a, b2) => a.name.localeCompare(b2.name));
      b.innerHTML = `<input class="input" id="picker-q" type="search" placeholder="Search teams" value="${HP.esc(ui.pickerQuery)}" style="width:100%;margin-bottom:12px" aria-label="Search teams"><div class="team-grid">${teams.map((t) => `<button class="team-opt" style="--tc:${safeColor(t.color2 && HP.luminance(t.color) < 0.04 ? HP.mix(t.color, t.color2, 0.55) : t.color)}" data-act="toggle-team" data-id="${HP.esc(t.id)}" aria-pressed="${HP.favs.isTeam(L.id, t.id)}">${logo(t)}<span class="n">${HP.esc(t.city)}<small>${HP.esc(t.nickname)}</small></span></button>`).join('')}</div>`;
      const q2 = $('#picker-q'); if (q2 && ui.pickerFocus) { q2.focus(); q2.setSelectionRange(q2.value.length, q2.value.length); }
    } else {
      const favT = HP.favs.teams(L.id);
      if (!ui.pickerTeam) ui.pickerTeam = favT[0] || L.teams[0].id;
      const opts = L.teams.slice().sort((a, b2) => a.name.localeCompare(b2.name)).map((t) => `<option value="${HP.esc(t.id)}" ${t.id === ui.pickerTeam ? 'selected' : ''}>${HP.esc(t.name)}${HP.favs.isTeam(L.id, t.id) ? ' ★' : ''}</option>`).join('');
      const mine = HP.favs.players(L.id);
      b.innerHTML = `${mine.length ? `<div class="meta-line" style="margin-bottom:10px">Following: ${mine.map((p) => HP.esc(p.name)).join(', ')}</div>` : ''}
        <label class="muted" for="picker-team" style="font-size:.8rem">Browse a roster</label><br><select class="input" id="picker-team" style="margin-top:4px">${opts}</select>
        <div id="roster" class="player-pick"><div class="muted">Loading roster…</div></div>`;
      loadRosterInto(ui.pickerTeam);
    }
  }
  async function loadRosterInto(teamId) {
    const L = lg(); const box = $('#roster'); if (!box) return;
    try {
      const r = await L.roster(teamId);
      if (ui.pickerTeam !== teamId || !document.body.contains(box)) return;
      const order = { C: 0, LW: 1, RW: 2, D: 3, G: 4 };
      r.sort((a, b2) => (order[a.pos] ?? 9) - (order[b2.pos] ?? 9) || a.name.localeCompare(b2.name));
      box.innerHTML = r.map((p) => `<button class="pp" data-act="toggle-player" data-id="${HP.esc(p.id)}" data-team="${HP.esc(teamId)}" aria-pressed="${HP.favs.isPlayer(L.id, p.id)}">${p.headshot ? `<img class="avatar" src="${HP.esc(HP.safeUrl(p.headshot))}" alt="" loading="lazy">` : '<span class="avatar"></span>'}<span>${HP.esc(p.name)}<small>${HP.esc(p.pos)}${p.jersey ? ' · #' + HP.esc(p.jersey) : ''}</small></span></button>`).join('');
    } catch (e) { box.innerHTML = errBox(e.message); }
  }
  function openPicker(tab) {
    ui.pickerTab = tab || 'teams';
    $('#picker').classList.add('on'); $('#scrim').classList.add('on');
    renderPicker(); $('#picker-close').focus();
  }
  function closePicker() {
    $('#picker').classList.remove('on');
    if (!$('#drawer').classList.contains('on')) $('#scrim').classList.remove('on');
    if ($('#drawer').classList.contains('on')) renderDrawer();
    renderAll();
  }

  /* ---------------- events ---------------- */
  const actions = {
    'open-settings': openDrawer,
    'close-settings': closeDrawer,
    'open-picker': (el) => openPicker(el.dataset.v),
    'close-picker': closePicker,
    'picker-tab': (el) => { ui.pickerTab = el.dataset.v; ui.pickerFocus = false; renderPicker(); },
    'toggle-team': (el) => { HP.favs.toggleTeam(lg().id, el.dataset.id); renderPicker(); },
    'toggle-player': async (el) => {
      const r = await lg().roster(el.dataset.team);
      const p = r.find((x) => x.id === el.dataset.id);
      if (p) { HP.favs.togglePlayer(lg().id, p); el.setAttribute('aria-pressed', HP.favs.isPlayer(lg().id, p.id)); }
    },
    'theme': (el) => { HP.settings.set({ theme: el.dataset.v }); HP.applyTheme(); renderDrawer(); },
    'accent-reset': () => { HP.settings.set({ accent: '' }); HP.applyTheme(); renderDrawer(); },
    'filter': (el) => { HP.settings.set({ gamesFilter: el.dataset.v }); refreshWidget('games'); },
    'date-prev': () => { ui.date = HP.addDays(ui.date, -1); refreshWidget('games'); },
    'date-next': () => { ui.date = HP.addDays(ui.date, 1); refreshWidget('games'); },
    'date-today': () => { ui.date = new Date(); refreshWidget('games'); },
    'date-pick': (el) => { ui.date = HP.parseYmd(el.dataset.v); refreshWidget('games'); },
    'game-toggle': (el) => {
      const id = el.dataset.id;
      ui.expanded.has(id) ? ui.expanded.delete(id) : ui.expanded.add(id);
      refreshWidget('games');
    },
    'reveal': (el) => { ui.revealed.add(el.dataset.id); refreshWidget('games'); refreshWidget('myteams'); refreshWidget('schedule'); },
    'sched-team': (el) => { ui.schedTeam = el.dataset.id; refreshWidget('schedule'); },
    'standings-view': (el) => { HP.settings.set({ standingsView: el.dataset.v }); refreshWidget('standings'); },
    'widget-move': (el) => {
      const ws = S().widgets; const i = ws.findIndex((w) => w.id === el.dataset.id); const j = i + +el.dataset.v;
      if (j < 0 || j >= ws.length) return;
      [ws[i], ws[j]] = [ws[j], ws[i]]; HP.settings.set({ widgets: ws }); renderDrawer(); renderAll();
    },
    'team-move': (el) => { HP.favs.moveTeam(lg().id, el.dataset.id, +el.dataset.v); renderDrawer(); renderAll(); },
    'team-remove': (el) => { HP.favs.toggleTeam(lg().id, el.dataset.id); renderDrawer(); renderAll(); },
    'export': () => {
      const blob = new Blob([HP.settings.export()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'homeplate-settings.json'; a.click(); URL.revokeObjectURL(a.href);
    },
    'import': () => $('#import-file').click(),
    'clear-cache': () => { HP.cache.clear(); toast('Cached data cleared'); renderAll(); },
    'reset': () => { if (confirm('Reset all HomePlate settings and favorites?')) { HP.settings.reset(); HP.cache.clear(); renderDrawer(); renderAll(); } },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (el && el.tagName !== 'INPUT') { const fn = actions[el.dataset.act]; if (fn) { e.preventDefault(); fn(el); } return; }
    if (e.target.id === 'picker') { closePicker(); return; }
    if (e.target.id === 'scrim') { if ($('#picker').classList.contains('on')) closePicker(); else closeDrawer(); }
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'picker-team') { ui.pickerTeam = el.value; loadRosterInto(el.value); return; }
    if (el.id === 'import-file') {
      const f = el.files[0]; if (!f) return;
      f.text().then((t) => { try { HP.settings.import(t); HP.settings.sanitize(); renderDrawer(); renderAll(); toast('Settings imported'); } catch (err) { toast('That file is not a valid settings export'); } });
      el.value = ''; return;
    }
    if (el.dataset.act === 'widget-toggle') {
      const w = S().widgets.find((x) => x.id === el.dataset.id); if (w) { w.on = el.checked; HP.settings.set({ widgets: S().widgets }); renderAll(); } return;
    }
    const key = el.dataset.set; if (!key) return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (['daysBack', 'daysAhead'].includes(key)) v = +v;
    HP.settings.set({ [key]: v });
    renderAll();
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'picker-q') { ui.pickerQuery = el.value; ui.pickerFocus = true; renderPicker(); }
    else if (el.dataset.set === 'userName') { HP.settings.set({ userName: el.value }); renderGreeting(); }
    else if (el.dataset.set === 'accent') { HP.settings.set({ accent: el.value }); HP.applyTheme(); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if ($('#picker').classList.contains('on')) closePicker(); else if ($('#drawer').classList.contains('on')) closeDrawer(); }
  });

  /* ---------------- boot ---------------- */
  function boot() {
    HP.settings.sanitize();
    HP.applyTheme();
    $('#drawer').setAttribute('inert', '');
    renderAll();
    setInterval(updateClock, 1000);
    setInterval(() => {
      if (!S().autoRefresh || document.hidden) return;
      ui.tick++;
      // 30s while a game is live, otherwise every 5 minutes
      if (ui.liveSeen ? true : ui.tick % 10 === 0) { ui.liveSeen = false; refreshLive(); }
    }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshLive(); });
    // new-day rollover for the games strip
    let day = HP.ymd(new Date());
    setInterval(async () => {
      const n = HP.ymd(new Date());
      if (n === day) return;
      const old = await lg().scoreboard(HP.parseYmd(day)).catch(() => []);
      if (old.some((g) => g.state === 'in') && HP.ymd(ui.date) === day) return; // keep showing late games until they end
      day = n; ui.date = new Date(); renderAll();
    }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.HP);
