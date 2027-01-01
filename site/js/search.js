/* HomePlate: search everything. One box (the header's button, the / key, or Ctrl or Cmd + K) over every sport, team and player,
   suggesting as you type, with choices of what to show and in which sports. Sports and teams are matched on this device from the
   bundled lists; player names are looked up in ESPN's search feed, and only while players are among the things asked for.
   Loads after the dashboard has drawn (js/app.js). Nothing typed here, and no choice made here, is saved. */
(function (HP) {
  'use strict';
  const $ = (sel) => document.querySelector(sel);
  const esc = (x) => HP.esc(x);
  const S = () => HP.settings.get();
  const LG = (id) => HP.leagues[id];
  const dlg = () => $('#gsearch');

  const KINDS = [['sport', 'Sports'], ['team', 'Teams'], ['player', 'Players']];
  const HEADS = { sport: 'Sports', team: 'Teams', player: 'Players' };
  const SPORT_NAMES = { football: 'Football', basketball: 'Basketball', baseball: 'Baseball', hockey: 'Hockey', soccer: 'Soccer', lacrosse: 'Lacrosse', racing: 'Racing', golf: 'Golf', tennis: 'Tennis', mma: 'MMA' };
  /** Other things people call a league, beside its name, short name and sport. */
  const ALIASES = {
    nfl: 'pro football', nba: 'pro basketball', mlb: 'major league baseball', nhl: 'national hockey league', wnba: 'womens basketball',
    ncaaf: 'ncaa cfb', ncaam: 'ncaa cbb mens college hoops', ncaaw: 'ncaa cbb womens college hoops', ncaamh: 'ncaa mens college hockey', ncaawh: 'ncaa womens college hockey', pll: 'pro lacrosse', nll: 'box indoor pro lacrosse', ncaaml: 'ncaa mens college lacrosse', ncaawl: 'ncaa womens college lacrosse',
    mls: 'major league soccer', nwsl: 'womens soccer', epl: 'english premier league england', laliga: 'spain spanish', bundesliga: 'germany german', seriea: 'italy italian',
    ligue1: 'france french', ucl: 'uefa champions', uel: 'uefa europa', efl: 'english championship england', ligamx: 'mexico mexican', eredivisie: 'netherlands dutch',
    por: 'portugal portuguese', arg: 'argentina argentine', lib: 'conmebol libertadores', wc: 'fifa world cup', f1: 'formula one motorsport racing',
    golf: 'pga lpga masters open', tennis: 'atp wta wimbledon grand slam', ufc: 'mma mixed martial arts fight fighting', nascar: 'cup series motorsport racing stock car',
  };
  /** How many of each are suggested: a few of each when everything is shown, many when one kind is asked for. */
  const FEW = { sport: 5, team: 6, player: 8 };
  const MANY = { sport: 40, team: 60, player: 40 };

  const st = { q: '', kinds: new Set(), sports: new Set(), leagues: new Set(), mine: false, items: [], active: 0, moved: false, guess: false, at: '', players: null, asked: '', busy: false, failed: false, seq: 0, timer: 0, opener: null };

  const fold = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f'’.]/g, '').toLowerCase();
  const words = () => fold(st.q).split(/[\s-]+/).filter(Boolean);
  const query = () => st.q.trim().replace(/\s+/g, ' ');
  /** Every word typed starts a word of the text. */
  const starts = (text, typed) => { const parts = fold(text).split(/[\s-]+/); return typed.every((w) => parts.some((p) => p.startsWith(w))); };

  const sportsList = () => [...new Set(Object.values(HP.leagues).map((L) => L.sport))];
  const wants = (kind) => !st.kinds.size || st.kinds.has(kind);
  /** Whether a league is inside the sports (and, within a sport, the leagues) asked for. */
  function allowed(id) {
    const L = LG(id);
    if (st.sports.size && !st.sports.has(L.sport)) return false;
    const narrowed = [...st.leagues].some((x) => LG(x).sport === L.sport);
    return !narrowed || st.leagues.has(id);
  }
  const allowedIds = () => Object.keys(HP.leagues).filter(allowed);
  const playerIds = () => allowedIds().filter((id) => HP.followable(LG(id)));
  /** Whether typing would send the words to ESPN. */
  const asksEspn = () => wants('player') && !st.mine && playerIds().length > 0;

  /* ---------- what matches ---------- */
  const followsSport = (id) => (LG(id).special ? S().leagues.includes(id) : HP.sports.isFollowed(id));
  function sportHits() {
    const typed = words();
    let ids = allowedIds();
    if (st.mine) ids = ids.filter(followsSport);
    if (typed.length) ids = ids.filter((id) => { const L = LG(id); return starts(`${L.name} ${L.short} ${id} ${SPORT_NAMES[L.sport] || L.sport} ${ALIASES[id] || ''}`, typed); });
    // With nothing typed, the header's own tabs stand in, unless sports are what is being browsed.
    else if (!st.kinds.has('sport') && !st.sports.size) ids = st.kinds.size ? [] : ids.filter((id) => S().leagues.includes(id));
    return ids.map((id) => ({ kind: 'sport', lg: id }));
  }
  const followedTeams = () => HP.favs.all().filter((f) => allowed(f.lg)).map((f) => ({ lg: f.lg, team: LG(f.lg).teamById(f.id) })).filter((x) => x.team);
  function teamHits(cap) {
    if (!words().length) return followedTeams().map((x) => ({ kind: 'team', lg: x.lg, team: x.team }));
    if (st.mine) {
      return followedTeams().filter((x) => starts(`${x.team.city} ${x.team.nickname} ${x.team.name} ${x.team.abbr} ${x.team.group}`, words()))
        .map((x) => ({ kind: 'team', lg: x.lg, team: x.team }));
    }
    const found = HP.findTeams(query(), cap + 1, allowed);
    const list = found.map((x) => ({ kind: 'team', lg: x.lg, team: x.team }));
    list.fuzzy = !!found.fuzzy;
    return list;
  }
  const followedPlayers = () => playerIds().flatMap((lg) => HP.favs.players(lg).map((p) => ({ kind: 'player', lg, p: Object.assign({ lg }, p) })));
  function playerHits() {
    const typed = words();
    if (!typed.length) return followedPlayers();
    if (st.mine) return followedPlayers().filter((x) => starts(x.p.name, typed));
    return (st.players || []).map((p) => ({ kind: 'player', lg: p.lg, p }));
  }

  /* ---------- drawing ---------- */
  const keyOf = (it) => (it.kind === 'sport' ? `sport:${it.lg}` : it.kind === 'team' ? `team:${it.lg}:${it.team.id}` : it.kind === 'player' ? `player:${it.lg}:${it.p.id}` : `more:${it.of}`);
  function inner(it) {
    if (it.kind === 'more') return `<span class="gs-more">Show all ${it.of === 'sport' ? 'matching sports' : it.of === 'team' ? 'matching teams' : 'matching players'}</span>`;
    const L = LG(it.lg);
    let pic, name, sub, on, color = 'var(--border)';
    if (it.kind === 'sport') {
      pic = `<span class="gs-ico">${HP.icon(L.sport)}</span>`; name = L.name; sub = SPORT_NAMES[L.sport] || L.sport; on = followsSport(it.lg);
    } else if (it.kind === 'team') {
      const t = it.team;
      pic = HP.ui.logo(t); name = t.city && t.nickname ? `${t.city} ${t.nickname}` : t.name; color = HP.ui.tc(t); on = HP.favs.isTeam(it.lg, t.id);
      sub = [L.name, t.group && t.group !== L.name ? t.group : ''].filter(Boolean).join(' · ');
    } else {
      const p = it.p, t = L.teamById(p.teamId), hs = HP.safeUrl(p.headshot);
      pic = hs ? `<img class="avatar" src="${esc(hs)}" alt="" loading="lazy">` : '<span class="avatar"></span>';
      name = p.name; if (t) color = HP.ui.tc(t); on = HP.favs.isPlayer(it.lg, p.id);
      sub = [p.pos, p.jersey ? '#' + p.jersey : '', t ? t.name : '', L.short, L.events ? (on ? 'Choose to unfollow' : 'Choose to follow') : ''].filter(Boolean).join(' · ');
    }
    return `<span class="gs-pic" style="--tc:${color}">${pic}</span><span class="gs-n">${esc(name)}<small>${esc(sub)}</small></span>${on ? '<span class="gs-star" title="Following"><span aria-hidden="true">★</span><span class="sr-only">, following</span></span>' : ''}`;
  }

  function chip(group, value, label, on) {
    return `<button type="button" class="pill-btn" data-gs="${group}" data-v="${esc(value)}" aria-pressed="${on}">${esc(label)}</button>`;
  }
  function renderChips() {
    const box = $('#gs-filters'); const had = box.contains(document.activeElement) && document.activeElement.dataset;
    const at = had && { gs: had.gs, v: had.v };
    const row = (label, chips, cls = '') => `<div class="gs-row${cls}" role="group" aria-label="${label}"><span class="gs-row-l" aria-hidden="true">${label}</span>${chips}</div>`;
    const inSports = Object.values(HP.leagues).filter((L) => !st.sports.size || st.sports.has(L.sport));
    // Leagues are offered once sports are picked and there is more than one to choose between.
    const leagueRow = st.sports.size && inSports.length > st.sports.size
      ? row('League', chip('league', '', 'All', !st.leagues.size) + inSports.map((L) => chip('league', L.id, L.short, st.leagues.has(L.id))).join(''), ' leagues') : '';
    box.innerHTML = row('Show', chip('kind', '', 'Everything', !st.kinds.size) + KINDS.map(([k, label]) => chip('kind', k, label, st.kinds.has(k))).join('') + chip('mine', '1', '★ Following only', st.mine))
      + row('Sport', chip('sport', '', 'All', !st.sports.size) + sportsList().map((s) => chip('sport', s, SPORT_NAMES[s] || s, st.sports.has(s))).join(''))
      + leagueRow;
    if (at) { const same = box.querySelector(`[data-gs="${at.gs}"][data-v="${CSS.escape(at.v)}"]`); if (same) same.focus({ preventScroll: true }); }
  }

  /** The list under the box, and the line that says what is in it. */
  function render() {
    const list = $('#gs-list'), input = $('#gs-q');
    const typed = words().length > 0;
    const single = st.kinds.size === 1;
    const found = {};
    const cap = (k) => (single ? MANY : FEW)[k];
    if (wants('sport')) found.sport = sportHits();
    if (wants('team')) found.team = teamHits(cap('team'));
    if (wants('player')) found.player = playerHits();
    // Close guesses at a team (a typo away) sit below players who match what was typed.
    const order = found.team && found.team.fuzzy && found.player && found.player.length ? ['sport', 'player', 'team'] : ['sport', 'team', 'player'];
    const keep = st.moved && st.items[st.active] ? keyOf(st.items[st.active]) : '';
    st.items = [];
    st.guess = false;
    let html = '';
    order.forEach((kind) => {
      const all = found[kind];
      if (!all || !all.length) return;
      if (kind === 'team' && all.fuzzy && !st.items.length) st.guess = true; // what Enter would open is only a near miss
      // Choosing sports to browse shows every one of them.
      const shown = all.slice(0, kind === 'sport' && !typed ? MANY.sport : cap(kind));
      if (all.length > shown.length && !single) shown.push({ kind: 'more', of: kind });
      const head = !typed && kind !== 'sport' ? `Your ${kind}s` : !typed && !st.kinds.has('sport') && !st.sports.size ? 'Your sports' : HEADS[kind];
      html += `<div role="group" aria-labelledby="gs-h-${kind}"><div class="gs-head" id="gs-h-${kind}" role="presentation">${head}</div>${shown.map((it) => {
        const i = st.items.push(it) - 1;
        return `<div class="gs-opt" role="option" id="gs-o-${i}" data-i="${i}" aria-selected="false">${inner(it)}</div>`;
      }).join('')}</div>`;
    });
    list.innerHTML = html;
    list.hidden = !st.items.length;
    const at = keep ? st.items.findIndex((it) => keyOf(it) === keep) : -1;
    if (at < 0) st.moved = false;
    highlight(Math.max(0, at), false);
    input.setAttribute('aria-expanded', String(!!st.items.length));

    const n = st.items.filter((it) => it.kind !== 'more').length;
    const q = query();
    const short = typed && asksEspn() && !st.busy && !st.players && !st.failed && q.length < 3;
    let msg = '';
    if (st.busy) msg = 'Searching players…';
    else if (st.failed) msg = "Couldn't search for players right now. Check your connection and try again.";
    else if (short) msg = `Type at least 3 letters to find players${q.length === 2 ? ', or press Enter' : ''}.`;
    else if (typed && !n) msg = 'Nothing matches. Check the spelling, or widen the filters.';
    else if (!typed && !n) msg = st.mine ? "You aren't following anything here yet." : 'Type a sport, a team, a city, a school or a player.';
    else if (typed) msg = `${n} ${n === 1 ? 'result' : 'results'}${(st.players && st.players.fuzzy) || (found.team && found.team.fuzzy) ? ', including close matches' : ''}.`;
    const status = $('#gs-status'); if (status.textContent !== msg) status.textContent = msg;
    $('#gs-retry').hidden = !st.failed;
    $('#gs-note').hidden = !asksEspn();
  }
  function highlight(i, scroll = true) {
    const input = $('#gs-q');
    st.active = st.items.length ? (i + st.items.length) % st.items.length : 0;
    document.querySelectorAll('#gs-list [role="option"]').forEach((o) => o.setAttribute('aria-selected', String(Number(o.dataset.i) === st.active)));
    const on = $(`#gs-o-${st.active}`);
    if (on) { input.setAttribute('aria-activedescendant', on.id); if (scroll) on.scrollIntoView({ block: 'nearest' }); } else input.removeAttribute('aria-activedescendant');
  }

  /* ---------- players ---------- */
  function forget() { clearTimeout(st.timer); st.seq++; st.players = null; st.busy = false; st.failed = false; st.asked = ''; }
  async function askPlayers() {
    clearTimeout(st.timer);
    const q = query();
    if (!dlg().open || !asksEspn() || q.length < 2) return;
    const mine = ++st.seq;
    st.busy = true; st.failed = false; st.asked = q; render();
    try {
      const r = await HP.findPlayers(q, MANY.player, () => mine !== st.seq, playerIds());
      if (mine !== st.seq) return;
      st.players = r;
    } catch (e) { if (mine !== st.seq) return; st.failed = true; }
    st.busy = false; render();
  }
  /** The words or the filters changed: teams and sports answer at once, players after a pause, so every letter is not a request. */
  function changed() {
    st.moved = false;
    forget();
    if (asksEspn() && query().length >= 3) { st.busy = true; st.timer = setTimeout(askPlayers, 350); }
    render();
    $('#gs-body').scrollTop = 0;
  }

  /* ---------- choosing ---------- */
  function choose(i) {
    const it = st.items[i];
    if (!it) return;
    if (it.kind === 'more') { st.kinds = new Set([it.of]); renderChips(); changed(); $('#gs-q').focus(); return; }
    if (it.kind === 'player' && LG(it.lg).events) { // an athlete has no page: choosing one follows them, and the box stays open for the next
      HP.favs.togglePlayer(it.lg, it.p);
      HP.ui.athletesChanged(it.lg);
      st.moved = true; st.active = i; render(); $('#gs-q').focus();
      return;
    }
    st.opener = null; // focus goes to where this leads, not back to the button
    close();
    if (it.kind === 'sport') HP.ui.openTab(it.lg);
    else HP.ui.openPage(it.kind, it.lg, it.kind === 'team' ? it.team.id : it.p.id);
  }
  function toggle(set, v) { if (!v) set.clear(); else if (!set.delete(v)) set.add(v); }
  function filter(group, v) {
    if (group === 'mine') st.mine = !st.mine;
    else if (group === 'kind') { toggle(st.kinds, v); if (st.kinds.size === KINDS.length) st.kinds.clear(); }
    else if (group === 'sport') { toggle(st.sports, v); if (st.sports.size === sportsList().length) st.sports.clear(); st.leagues.forEach((id) => { if (!st.sports.has(LG(id).sport)) st.leagues.delete(id); }); }
    else toggle(st.leagues, v);
    renderChips(); changed();
  }

  /* ---------- the dialog ---------- */
  function close() { if (dlg().open) dlg().close(); }
  /** `only` starts the box on some kinds and sports (a widget's "Follow golfers"), with nothing typed. */
  function open(opener, only) {
    const d = dlg();
    if (d.open) { $('#gs-q').select(); return; }
    if (only) {
      st.kept = { q: st.q, mine: st.mine, kinds: new Set(st.kinds), sports: new Set(st.sports), leagues: new Set(st.leagues) }; // put back when the box shuts
      st.q = ''; st.mine = false; st.kinds = new Set(only.kinds); st.sports = new Set(only.sports); st.leagues.clear();
    }
    st.opener = opener || document.activeElement;
    st.at = location.href;
    d.showModal();
    renderChips();
    $('#gs-q').value = st.q;
    changed(); // what was typed last time is still there, and selected, so typing replaces it
    $('#gs-q').focus(); $('#gs-q').select();
  }
  dlg().addEventListener('close', () => {
    forget(); // no new search is sent once the box is shut
    if (st.kept) { Object.assign(st, st.kept); st.kept = null; }
    const back = st.opener; st.opener = null;
    if (back && back !== document.body && document.contains(back) && back.focus) back.focus({ preventScroll: true });
  });
  let pressed = null; // a press that starts and ends on the backdrop closes it
  dlg().addEventListener('pointerdown', (e) => { pressed = e.target; });
  dlg().addEventListener('click', (e) => {
    if (e.target === dlg()) { if (pressed === dlg()) close(); return; }
    const el = e.target.closest('[data-gs], .gs-opt, #gs-close, #gs-retry');
    if (!el) return;
    if (el.id === 'gs-close') close();
    else if (el.id === 'gs-retry') { $('#gs-q').focus(); askPlayers(); }
    else if (el.dataset.gs) filter(el.dataset.gs, el.dataset.v);
    else choose(Number(el.dataset.i));
  });
  // A press on a suggestion leaves the cursor in the box.
  $('#gs-list').addEventListener('mousedown', (e) => e.preventDefault());
  $('#gs-list').addEventListener('pointermove', (e) => {
    const o = e.target.closest('.gs-opt');
    if (o && Number(o.dataset.i) !== st.active) { st.moved = true; highlight(Number(o.dataset.i), false); }
  });
  $('#gs-q').addEventListener('input', (e) => { st.q = e.target.value; changed(); });
  $('#gs-q').addEventListener('keydown', (e) => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); st.moved = true; highlight(st.active + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      // While players are still to come, Enter asks for them now, unless there is already something sure to open: a
      // suggestion moved to with the arrows, or (from three letters) a real match rather than a near miss.
      const q = query();
      const wait = asksEspn() && !st.players && !st.failed && !st.moved && q.length >= 2 && (!st.items.length || st.guess || q.length < 3);
      if (!wait) choose(st.active);
      else if (!(st.busy && st.asked === q)) askPlayers();
    }
  });
  $('#gs-form').addEventListener('submit', (e) => e.preventDefault());
  // Back leaves the box along with the page behind it. A step back to the same address is not that: the header closing a
  // full screen widget takes its history entry away just as this opens.
  window.addEventListener('popstate', () => { if (location.href !== st.at) { st.opener = null; close(); } });

  HP.search = { open, close };
})(window.HP);
