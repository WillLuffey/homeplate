/* HomePlate: scoring celebrations. While the page is open and visible, a goal, touchdown, run or win in a game on the
   dashboard plays an animation: big for a followed team, a small banner for anyone else, and a quiet one when the other
   side scores on your team, plus a note when a power play starts in your teams' hockey games. There is no sound:
   only lights, confetti and pictures. A team with its own art (js/fx-teams.js) gets it, as the settings allow.

   It reads the same ESPN scoreboards the dashboard does (no other host), stores nothing, stays silent in spoiler-free
   mode and draws a still banner for people who ask for reduced motion.

   What counts as a score is a pure function (changes) so it can be tested without a browser. */
(function (HP) {
  'use strict';
  const LIVE_MS = 30000, IDLE_MS = 5 * 60 * 1000;
  const STALE_MS = 90000;   // a score first noticed longer ago than this is old news, so it is not celebrated
  const REPEAT_MS = 60000;  // a score the feed took back and gave again within this time is not celebrated twice
  const RECENT_MS = 5 * 60 * 1000; // a play that happened longer ago than this is not celebrated, however late the score arrived
  const LEAD_GAP = 120000;  // at most one lead change per team in a game in this time, so a back-and-forth finish doesn't keep covering the screen
  const ART_MS = 2500;      // how long a celebration waits for a school's art to download
  const num = (v) => (Number.isFinite(v) ? v : null);

  /** What happened since this game was last seen: { snap, events: [{ type: 'score', side, points } | { type: 'win', side } |
      { type: 'lead', side }] }. The first sighting only records it, so opening the page replays nothing. */
  function changes(prev, g, now = Date.now()) {
    const snap = { state: g.state, at: now, lead: '', leadAt: Object.assign({}, prev && prev.leadAt) };
    const events = [];
    const fresh = !!prev && now - prev.at <= STALE_MS;
    const playing = fresh && (prev.state === 'in' || prev.state === 'pre') && (g.state === 'in' || (prev.state === 'in' && g.state === 'post'));
    const shootout = g.league === 'nhl' && g.state === 'post' && /SO/.test(g.status || ''); // the extra 1 on a shootout winner's score is not a goal
    ['away', 'home'].forEach((side) => {
      const was = prev && prev[side];
      const score = num(g[side].score);
      const before = was && was.score != null ? was.score : prev && prev.state === 'pre' ? 0 : null;
      let hi = was ? was.hi : null, hiAt = was ? was.hiAt : 0;
      if (before != null && score != null && score < before) { hi = before; hiAt = now; } // taken back
      else if (playing && !shootout && before != null && score != null && score > before && !(hi != null && score <= hi && now - hiAt < REPEAT_MS)) {
        events.push({ type: 'score', side, points: score - before });
      }
      snap[side] = { score: score != null ? score : before, hi, hiAt };
    });
    const a = num(g.away.score), h = num(g.home.score);
    const ahead = a != null && h != null && a !== h ? (a > h ? 'away' : 'home') : '';
    snap.lead = ahead || (prev ? prev.lead : '');
    if (playing && g.state === 'in' && ahead && prev.lead && ahead !== prev.lead && now - (snap.leadAt[ahead] ?? -LEAD_GAP) >= LEAD_GAP) {
      events.push({ type: 'lead', side: ahead }); snap.leadAt[ahead] = now;
    }
    if (fresh && prev.state === 'in' && g.state === 'post') {
      const side = ahead || (g.home.winner ? 'home' : g.away.winner ? 'away' : ''); // a shootout can leave the score level
      if (side) events.push({ type: 'win', side });
    }
    return { snap, events };
  }

  /** The headline for a score, named after `play` when the play by play has it, or null when it isn't worth a celebration
      (baskets) or can't be named (several football scores at once with no play to go by). */
  function headline(sport, points, play) {
    const what = play ? `${play.type} ${play.text}` : '';
    if (sport === 'hockey' || sport === 'lacrosse') return 'GOAL!';
    if (sport === 'soccer') return /own goal/i.test(play ? play.type : '') ? 'OWN GOAL!' : /penalty/i.test(play ? play.type : '') ? 'PENALTY GOAL!' : 'GOOOAL!';
    if (sport === 'baseball') {
      if (/grand slam/i.test(what) || (play && play.runs === 4 && /homered|home run/i.test(what))) return 'GRAND SLAM!';
      if (/homered|home run/i.test(what)) return 'HOME RUN!';
      return points > 1 ? `${points} RUNS!` : 'RUN SCORES!';
    }
    if (sport === 'football') {
      const kind = play ? play.kind : '';
      if (points === 1) return 'EXTRA POINT!';
      if (points === 2) return kind === 'safety' ? 'SAFETY!' : kind === 'touchdown' ? '2-PT CONVERSION!' : '2 POINTS!';
      if (points === 3) return 'FIELD GOAL!';
      if (points >= 6 && points <= 8) return 'TOUCHDOWN!';
      return kind === 'touchdown' ? 'TOUCHDOWN!' : kind === 'field-goal' ? 'FIELD GOAL!' : kind === 'safety' ? 'SAFETY!' : null; // the latest of several
    }
    return null;
  }

  /** The play behind an event: the one that brought the team to the score on show (the newest plays can run ahead of it
      under a stream delay), with the `runs` that play itself added; for a win, the end of the game. Null when the play by
      play doesn't have it. */
  function playBehind(plays, sport, ev, g) {
    if (ev.type === 'win') return plays.filter((p) => /end (of )?(game|match|regular time|extra time)|full time/i.test(p.type)).pop() || null;
    const team = g[ev.side], mine = plays.filter((p) => p.scoring && p.teamId === team.id);
    if (sport === 'soccer') return mine[team.score - 1] || null; // soccer's events carry no score
    const i = mine.findIndex((p) => p[ev.side] >= team.score);
    return i < 0 ? null : Object.assign({}, mine[i], { runs: mine[i][ev.side] - (i ? mine[i - 1][ev.side] : 0) });
  }

  /** The last period, or in a two-half game the last five minutes of it. */
  function lateOn(g, L) {
    if (!(g.period >= L.periods)) return false;
    if (L.periods > 2 || g.period > L.periods) return true;
    const m = /^(\d+):/.exec(g.clock || '');
    return m ? Number(m[1]) < 5 : /^\d/.test(g.clock || ''); // under a minute the clock reads "42.0"
  }

  /** The celebration for one change, or null. `isFav(teamId)` says whether a team is followed. */
  function celebration(ev, g, L, isFav, play) {
    const team = g[ev.side], other = g[ev.side === 'away' ? 'home' : 'away'];
    const mine = isFav(team.id), theirs = isFav(other.id);
    let title = null;
    if (ev.type === 'score') title = headline(L.sport, ev.points, play);
    else if (ev.type === 'win') title = mine ? `${String(team.short).toUpperCase()} WIN!` : null;
    else if (ev.type === 'lead') title = mine && L.sport === 'basketball' && lateOn(g, L) ? 'TAKE THE LEAD!' : null; // baskets are too frequent; a late lead is not
    if (!title) return null;
    const extra = title === 'EXTRA POINT!'; // not worth the whole screen, but it waits its turn behind the touchdown
    const level = mine ? (extra ? 'small' : 'big') : theirs ? 'against' : 'small';
    return {
      title, level, mine, keep: extra && mine, kind: ev.type, sport: L.sport, team, other,
      game: g.id ? { lg: g.league, id: g.id } : null, // a preview's made-up game has no page
      lg: g.league,
      line: `${g.away.short} ${g.away.score ?? 0}, ${g.home.short} ${g.home.score ?? 0}`,
      cannon: ev.type === 'score' && g.league === 'nhl' && team.id === '29' && level !== 'against', // the Blue Jackets fire a cannon after every goal
    };
  }

  /* ---------------- hockey power plays ----------------
     The scoreboard doesn't say who is on a power play, so these come from the game's play by play. */
  /** Power plays started by penalties not seen before, and still on: [{ teamId (with the extra skater), minutes, text }]. */
  function powerPlays(plays, seenIds, teamIds) {
    const [a, b] = teamIds;
    const { running } = HP.penaltyBox(plays, teamIds);
    const diff = running(a).length - running(b).length;
    if (!diff) return [];
    const short = diff > 0 ? a : b;
    const call = running(short).filter((x) => !seenIds.has(x.id)).pop();
    return call ? [{ teamId: short === a ? b : a, minutes: call.minutes, text: call.text }] : [];
  }

  /** 'Power play goal', 'Shorthanded goal' or '' for the goal that made the score `away`-`home`. */
  function goalStrength(plays, teamId, away, home) {
    const goal = plays.find((p) => p.scoring && p.teamId === teamId && p.away === away && p.home === home);
    return !goal ? '' : goal.strength === 'power-play' ? 'Power play goal' : goal.strength === 'short-handed' ? 'Shorthanded goal' : '';
  }

  /** The note for a power play in a followed team's game: theirs to use, or theirs to kill. */
  function powerPlayNote(pp, g, isFav) {
    const side = g.home.id === pp.teamId ? 'home' : 'away';
    const up = g[side], down = g[side === 'home' ? 'away' : 'home'];
    const mine = isFav(up.id);
    return {
      title: mine ? 'POWER PLAY!' : 'PENALTY KILL', level: mine ? 'small' : 'against', keep: true, kind: 'pp', sport: 'hockey',
      team: mine ? up : down, other: mine ? down : up, game: { lg: g.league, id: g.id }, line: `${pp.text.slice(0, 90)} · ${pp.minutes}:00`, cannon: false,
    };
  }

  /** The play by play, or nothing if it is slow or fails (saved plays count as failing: they would bring back old
      penalties): a celebration never waits long for it. */
  const playsOf = (g) => {
    if (HP.leagues[g.league].sport === 'lacrosse') return Promise.resolve(null); // ESPN has no lacrosse play by play to ask for
    const run = HP.cache.run();
    return Promise.race([
      HP.leagues[g.league].livePlays(g.id, run).then((plays) => (run.fellBack ? null : plays)),
      new Promise((resolve) => setTimeout(resolve, 2500, null)),
    ]).catch(() => null);
  };

  const penalties = new Map(); // "league:id" -> { ids, at }: the plays already looked at
  async function powerPlayNotes(g, loading) {
    const k = `${g.league}:${g.id}`, plays = await loading;
    if (!plays) return [];
    const was = penalties.get(k), now = Date.now();
    penalties.set(k, { ids: new Set([...(was ? was.ids : []), ...plays.map((p) => p.id)]), at: now });
    if (!was || now - was.at > STALE_MS) return [];
    return powerPlays(plays, was.ids, [g.away.id, g.home.id]).map((pp) => powerPlayNote(pp, g, (id) => HP.favs.isTeam(g.league, id)));
  }

  /* ---------------- pictures ---------------- */
  const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const CANNON = '<img alt="" src="img/fx/cannon.svg" width="280" height="191">';
  const LAMP = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M13 42V28a17 17 0 0 1 34 0v14z" fill="#ff2d2d"/><path d="M20 30a10 10 0 0 1 9-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="8" y="42" width="44" height="10" rx="3" fill="#565e6d"/></svg>';

  /** The flying piece for a sport, drawn around 0,0. */
  function projectile(x, sport) {
    const disc = (r, fill, stroke) => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = 3; x.stroke(); } };
    if (sport === 'hockey') { x.fillStyle = '#14161c'; x.strokeStyle = '#c9ced8'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, 8, 30, 12, 0, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.ellipse(0, -4, 30, 12, 0, 0, 7); x.fill(); x.stroke(); }
    else if (sport === 'lacrosse') { disc(22, '#ffe233', '#b89b00'); x.beginPath(); x.arc(-6, -6, 10, 2.6, 4.6); x.strokeStyle = '#fff6b0'; x.stroke(); }
    else if (sport === 'football') { x.fillStyle = '#8b4a22'; x.beginPath(); x.ellipse(0, 0, 36, 21, 0, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-14, 0); x.lineTo(14, 0); [-9, 0, 9].forEach((i) => { x.moveTo(i, -6); x.lineTo(i, 6); }); x.stroke(); }
    else if (sport === 'baseball') { disc(24, '#fff', '#bbb'); x.strokeStyle = '#d22'; x.beginPath(); x.arc(-28, 0, 22, -0.9, 0.9); x.stroke(); x.beginPath(); x.arc(28, 0, 22, Math.PI - 0.9, Math.PI + 0.9); x.stroke(); }
    else if (sport === 'basketball') { disc(27, '#e8741e', '#3a1f08'); x.beginPath(); x.moveTo(-27, 0); x.lineTo(27, 0); x.moveTo(0, -27); x.lineTo(0, 27); x.stroke(); }
    else { disc(26, '#fff', '#222'); x.fillStyle = '#222'; [[0, 0], [0, -18], [17, -6], [11, 15], [-11, 15], [-17, -6]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); }); }
  }

  /** Confetti, fireworks, cannon smoke and the flying puck or ball. Returns a function that stops it. */
  function particles(canvas, c, colors, ms, cannon) {
    const x = canvas.getContext('2d');
    if (!x) return () => {};
    const W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    // The mouth of the barrel, at (247, 64) in the drawing's 280 by 191 box, wherever and however big the cannon is drawn.
    const box = cannon ? cannon.getBoundingClientRect() : { left: 0, top: H - 190, width: 280 };
    const mx = box.left + box.width * (247 / 280), my = box.top + box.width * (64 / 280);
    canvas.width = W * dpr; canvas.height = H * dpr; x.scale(dpr, dpr);
    const rnd = (a, b) => a + Math.random() * (b - a), pick = () => colors[Math.floor(Math.random() * colors.length)];
    const bits = [];
    const big = c.level === 'big';
    const burst = (ox, oy, n, angle, spread, speed) => {
      for (let i = 0; i < n && bits.length < 600; i++) {
        const a = angle + rnd(-spread, spread), v = rnd(speed * 0.35, speed);
        bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: pick(), s: rnd(6, big ? 14 : 9), r: rnd(0, 6), vr: rnd(-9, 9), g: 700, drag: 0.985, life: rnd(2.2, 4.5) });
      }
    };
    const firework = () => {
      const ox = rnd(W * 0.12, W * 0.88), oy = rnd(H * 0.1, H * 0.5), col = pick();
      for (let i = 0; i < 46 && bits.length < 600; i++) { const a = (i / 46) * 6.283, v = rnd(160, 260); bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: col, s: 4, r: 0, vr: 0, g: 130, drag: 0.965, life: rnd(0.9, 1.5), dot: true }); }
    };
    const rain = () => { for (let i = 0; i < 3 && bits.length < 600; i++) bits.push({ x: rnd(0, W), y: -12, vx: rnd(-50, 50), vy: rnd(40, 140), c: pick(), s: rnd(6, 12), r: rnd(0, 6), vr: rnd(-7, 7), g: 90, drag: 0.99, life: 5 }); };
    const smoke = () => { for (let i = 0; i < 40; i++) { const a = rnd(-0.95, -0.25), v = rnd(60, 420); bits.push({ x: mx, y: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: i % 4 ? '#c9ced8' : '#ffb020', s: rnd(14, 34), r: 0, vr: 0, g: -40, drag: 0.93, life: rnd(0.8, 1.8), smoke: true }); } };
    if (c.banner && !c.cannon) burst(W / 2, H - 130, 90, -Math.PI / 2, 1.3, 700);
    else if (!big) { if (c.kind === 'pp') burst(W / 2, 90, 60, Math.PI / 2, 1.5, 420); }
    else if (!c.cannon) { const v = Math.max(700, H * 1.15); burst(0, H, 140, -1.1, 0.4, v * 1.2); burst(W, H, 140, -2.04, 0.4, v * 1.2); }

    let raf = 0, last = 0, t = 0, shots = 0, fired = false;
    const frame = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
      x.clearRect(0, 0, W, H);
      if (c.cannon && !fired && t > 0.35) { fired = true; smoke(); if (big) burst(mx, my, 220, -0.85, 0.35, Math.max(900, Math.hypot(W, H))); }
      if (big && c.kind === 'win' && t > shots * 0.4 && t < ms / 1000 - 1.6) { shots++; firework(); }
      if (big && t > 0.8 && t < ms / 1000 - 2) rain();
      for (let i = bits.length - 1; i >= 0; i--) {
        const p = bits[i];
        p.life -= dt; p.vy += p.g * dt; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.life <= 0 || p.y > H + 40) { bits.splice(i, 1); continue; }
        x.globalAlpha = Math.max(0, Math.min(1, p.life)) * (p.smoke ? 0.55 : 1); x.fillStyle = p.c;
        if (p.dot || p.smoke) { x.beginPath(); x.arc(p.x, p.y, p.smoke ? p.s * (1.8 - Math.min(1, p.life)) : p.s / 2, 0, 7); x.fill(); }
        else { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillRect(-p.s / 2, -p.s / 4, p.s, (p.s / 2) * Math.abs(Math.cos(p.r * 1.7)) + 1); x.restore(); }
      }
      x.globalAlpha = 1;
      // The puck or ball crosses the screen once; the cannon fires a ball instead.
      const from = c.cannon ? 0.35 : 0.1, k = (t - from) / 1.1;
      if (big && c.kind === 'score' && k > 0 && k < 1) {
        const sx = c.cannon ? mx : -60, px = sx + (W + 80 - sx) * k;
        const py = c.cannon ? my - Math.sin(k * 2.2) * H * 0.62 : H * 0.8 - Math.sin(k * 2.6) * H * 0.6;
        x.save(); x.translate(px, py);
        if (c.cannon) { x.fillStyle = '#20242c'; x.strokeStyle = '#c9ced8'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 22, 0, 7); x.fill(); x.stroke(); }
        else { x.rotate(t * 9); projectile(x, c.sport); }
        x.restore();
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  /* ---------------- the stage ---------------- */
  const queue = [];
  let current = null; // { el, stop, timer }
  const duration = (c) => (c.level !== 'big' ? 4800 : c.cannon || c.kind === 'win' ? 8000 : 7000);
  const MARQUEE = /^(GOAL!|GOOOAL!|PENALTY GOAL!|OWN GOAL!|TOUCHDOWN!|HOME RUN!|GRAND SLAM!)$/; // the scores a team's own art is for

  /** How a celebration is put up, going by the settings: { full, banner, scene, cannon }.
      `full` fills the screen; `banner` is a followed team's score or win kept to the bottom; `scene` is the team's own art,
      or null (`art` says whether it should have any, as a school's may still be on its way); `cannon` is the Blue Jackets', which belongs to that art. */
  function presentation(c) {
    const s = HP.settings.get();
    // Baskets aren't celebrated, so basketball's art is for the win and the late lead.
    const score = c.sport === 'basketball' ? c.kind === 'win' || c.kind === 'lead' : c.kind === 'score' && MARQUEE.test(c.title);
    const banner = c.level === 'big' && s.celebrateMine === 'banner';
    const full = c.level === 'big' ? !banner : c.level === 'small' && !c.mine && score && s.celebrateOthers === 'full';
    const themed = s.celebrateTeams === 'all' || (s.celebrateTeams === 'mine' && !!c.mine);
    const onYou = c.level === 'against'; // an opponent scoring on your team gets no art
    const art = themed && score && !onYou && !!HP.fxTeams;
    return { full, banner, art, scene: art ? HP.fxTeams.build(c.lg, c.team.id) : null, cannon: !!c.cannon && themed };
  }

  /** The scale that stands a 960 by 600 scene on the bottom of the screen. It fits the width, so nothing is cut off the
      sides; wide screens stop growing at 1.15 times the height. Scenes that must reach every edge cover the screen. */
  function sceneScale(W, H, cover) {
    if (cover) return Math.max(W / 960, H / 600);
    return Math.min(W / 960, (H / 600) * 1.15);
  }

  function announce(msg) {
    liveRegion().textContent = msg;
  }
  function liveRegion() {
    let box = document.getElementById('fx-say');
    if (!box) { box = document.createElement('div'); box.id = 'fx-say'; box.className = 'sr-only'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    return box;
  }

  function finish() {
    if (!current) return;
    clearTimeout(current.timer); current.stop(); current.el.remove(); current = null;
    next();
  }
  function clear() { queue.length = 0; finish(); }
  /** A click on the card: put every celebration away, so none covers the page, and open that game's page. */
  function openGame({ lg, id }) {
    clear();
    HP.ui.uncover();
    HP.ui.openGame(lg, id);
  }

  /** Whether a celebration is waiting for its school's art to download. It waits a moment at most, then goes ahead without. */
  function artIsComing(c) {
    if (c.waited === undefined) {
      const coming = !reduced() && presentation(c).art ? HP.fxTeams.fetch(c.lg, c.team.id) : null;
      c.waited = !coming;
      if (coming) Promise.race([coming, new Promise((done) => { setTimeout(done, ART_MS); })]).then(() => { c.waited = true; next(); });
    }
    return !c.waited;
  }

  function next() {
    if (current || !queue.length || artIsComing(queue[0])) return;
    const c = queue.shift();
    const big = c.level === 'big', still = reduced();
    const { full, banner, scene, cannon } = presentation(c);
    const art = still ? null : scene; // a still banner has no moving pictures
    const stage = art && full;
    const colors = [HP.ui.tc(c.team), /^#[0-9a-f]{6}$/i.test(c.team.color2 || '') ? c.team.color2 : '#ffffff', '#ffffff', '#ffd23f'];
    const el = document.createElement('div');
    const kind = full ? 'big' : banner ? 'banner' : c.level;
    el.className = `fx fx-${kind}${still ? ' still' : ''}${cannon ? ' fx-boom' : ''}${stage ? ' fx-themed' : ''}`;
    el.style.setProperty('--fx', colors[0]);
    // --cut is how much of the scene's top is above the screen, so words up there can move down into view.
    const fit = () => {
      const s = sceneScale(window.innerWidth, window.innerHeight, art.cover);
      el.style.setProperty('--s', s.toFixed(4));
      el.style.setProperty('--cut', `${Math.max(0, 600 - window.innerHeight / s).toFixed(1)}px`);
      el.style.setProperty('--sky', `${(600 - window.innerHeight / s).toFixed(1)}px`); // below zero when there is room above
    };
    if (stage) fit();
    const eyebrow = [c.strength, c.level === 'against' && c.kind === 'score' ? 'Opponent scores' : scene ? scene.eyebrow : cannon ? 'BOOM! The cannon fires' : ''].filter(Boolean).join(' · ');
    const lamps = full && !stage && !still && c.kind === 'score' && (c.sport === 'hockey' || c.sport === 'soccer' || c.sport === 'lacrosse');
    // A team's art: behind the card and over it when full screen, a picture hopping each side of a banner otherwise.
    const behind = stage ? `<style>${art.css}</style><div class="fxt" aria-hidden="true">${art.sky}${art.neon}<div class="fxt-stage">${art.back}</div></div>` : '';
    const over = stage ? `<div class="fxt fxt-over" aria-hidden="true"><div class="fxt-stage">${art.front}</div></div>` : '';
    const pics = art && !full && !cannon ? ['l', 'r'].map((side, i) => `<div class="fxt-pic ${side}" aria-hidden="true"><img alt="" src="${art.icon}" style="scale:${art.flips[i]} 1"></div>`).join('') : '';
    el.innerHTML = `${behind}${full && !stage && !still ? '<div class="fx-beams" aria-hidden="true"></div>' : ''}<canvas aria-hidden="true"></canvas>
      ${lamps ? `<div class="fx-lamp l" aria-hidden="true">${LAMP}</div><div class="fx-lamp r" aria-hidden="true">${LAMP}</div>` : ''}
      <div class="fx-card">${c.team.logo || c.team.abbr ? HP.ui.logo(c.team, 'fx-logo') : ''}<div>${eyebrow ? `<div class="fx-eyebrow">${HP.esc(eyebrow)}</div>` : ''}<div class="fx-title">${HP.esc(c.title)}</div>
        <div class="fx-team">${HP.esc(c.team.name || c.team.short)}</div>${c.line ? `<div class="fx-line">${HP.esc(c.line)}</div>` : ''}</div>${pics}</div>
      ${over}${cannon && !stage ? `<div class="fx-cannon" aria-hidden="true">${CANNON}</div>` : ''}`;
    const card = el.querySelector('.fx-card');
    card.querySelectorAll(':scope > *').forEach((x) => x.setAttribute('aria-hidden', 'true'));
    card.insertAdjacentHTML('afterbegin', `<button type="button" class="fx-x" aria-label="Dismiss celebration">${HP.icon('close')}</button>`);
    if (c.game) card.insertAdjacentHTML('afterbegin', '<button type="button" class="fx-go" aria-label="Open the game"></button>');
    el.querySelectorAll('.fx-card img').forEach((i) => {
      i.loading = 'eager';
      // The card is dark on every theme, so use ESPN's dark-background mark; the page's error handler falls back to the usual one.
      const src = i.getAttribute('src') || '';
      if (!i.dataset.light && /^https:\/\/a\.espncdn\.com\/i\/teamlogos\/[a-z]+\/500\//.test(src)) { i.dataset.light = src; i.src = src.replace('/500/', '/500-dark/'); }
    });
    // The × puts this one away (any waiting come next). The rest of the card opens the game; a preview has none, so it just closes.
    // The open button arrives a moment late (css), so a click aimed at the page, or at the card before this one, doesn't navigate.
    card.addEventListener('click', (e) => { if (c.game && e.target.closest('.fx-go')) openGame(c.game); else finish(); });
    document.body.appendChild(el);
    const ms = duration(full ? { ...c, level: 'big' } : c); // a team's scene fades out after six seconds (css), and the card stays a moment longer
    // Confetti is only for a followed team (its scores, wins and power plays); another team's Blue Jackets cannon just smokes.
    // A team's full-screen scene brings its own.
    const draw = !still && !stage && ((big && (full || banner)) || (c.level === 'small' && (c.kind === 'pp' || cannon)));
    const shot = { ...c, banner, cannon, level: big && full ? 'big' : 'small' };
    const halt = !draw ? () => {} : particles(el.querySelector('canvas'), shot, colors, ms, el.querySelector('.fx-cannon'));
    if (stage) window.addEventListener('resize', fit); // turning a phone mid-scene rescales the stage
    current = { el, minor: c.level === 'small', stop: () => { halt(); window.removeEventListener('resize', fit); }, timer: setTimeout(finish, ms) };
    announce(`${c.title} ${c.team.name || c.team.short}. ${c.line || ''}`);
  }

  /** Queue celebrations, the biggest first. A busy slate can't pile up: at most four wait, and small ones only when nothing else does. */
  function celebrate(list) {
    const rank = { big: 0, against: 1, small: 2 };
    list.slice().sort((a, b) => rank[a.level] - rank[b.level]).forEach((c) => {
      if (c.level === 'small' && !c.keep && (current || queue.length)) return;
      const at = queue.findIndex((q) => rank[q.level] > rank[c.level]);
      queue.splice(at < 0 ? queue.length : at, 0, c);
      queue.length = Math.min(queue.length, 4); // the least important falls off the end
    });
    if (current && current.minor && queue[0] && queue[0].level === 'big') finish();
    else next();
  }

  /* ---------------- watching the games ---------------- */
  const seen = new Map(); // "league:id" -> snapshot from the last poll
  let timer = 0, polling = false, started = false, again = false; // `again`: a look was asked for while one was under way
  const quiet = new Map(); // league -> the day on which yesterday's games were all seen to be over, so they aren't asked for again

  async function watched(favsOnly, missed) {
    const ids = new Set(Object.keys(HP.leagues).filter((id) => HP.favs.teams(id).length));
    if (!favsOnly) HP.ui.leagues().forEach((id) => ids.add(id));
    const now = new Date();
    const lists = await Promise.all([...ids].filter((id) => HP.leagues[id] && !HP.leagues[id].special).map(async (lg) => {
      const L = HP.leagues[lg], runs = [HP.cache.run(), HP.cache.run()];
      // A list that failed, or fell back to saved scores, is left out: comparing against saved scores would replay old goals.
      const look = (date, run) => L.scoreboard(date, run).then((list) => (run.fellBack ? null : list), () => null).then((list) => { if (!list) missed.push(lg); return list; });
      const day = HP.ymd(now);
      const [today, late] = await Promise.all([look(now, runs[0]), quiet.get(lg) === day ? [] : look(HP.addDays(now, -1), runs[1])]);
      if (late && !late.some((g) => g.state === 'pre' || g.state === 'in' || (seen.get(`${g.league}:${g.id}`) || {}).state === 'in')) quiet.set(lg, day);
      const going = (g) => g.state === 'in' || (seen.get(`${g.league}:${g.id}`) || {}).state === 'in';
      return [...(today || []), ...(late || []).filter(going)].filter((g) => !favsOnly || HP.favs.gameFav(lg, g));
    }));
    return lists.flat();
  }

  /** One look at the scoreboards. Returns how long to wait before the next. */
  async function poll() {
    const s = HP.settings.get();
    if (!s.celebrate || !s.autoRefresh) return IDLE_MS;
    if (polling) { again = true; return LIVE_MS; }
    if (document.hidden) return LIVE_MS;
    polling = true;
    try {
      const missed = [];
      const games = await watched(s.celebrateFavsOnly, missed);
      const found = [], lookups = []; // the play by play lookups run side by side, so one slow game doesn't hold up the rest
      games.forEach((g) => {
        const k = `${g.league}:${g.id}`;
        const { snap, events } = changes(seen.get(k), g);
        seen.set(k, snap);
        const now = HP.settings.get();
        if (!now.celebrate || document.hidden || (HP.hidesGame(g) && !HP.ui.revealed.has(k))) return;
        const mine = events.some((e) => e.type === 'win');
        const hockey = HP.leagues[g.league].sport === 'hockey';
        let plays = null;
        const load = () => (plays = plays || playsOf(g));
        const L = HP.leagues[g.league], isFav = (id) => HP.favs.isTeam(g.league, id);
        events.forEach((ev) => {
          if (mine && ev.type === 'lead') return;
          // Baskets, and another team's win or lead, are never celebrated, so they ask for no plays.
          if (ev.type === 'score' ? L.sport === 'basketball' : !celebration(ev, g, L, isFav)) return;
          lookups.push(load().then((list) => {
            // The score is already on show, so the newest plays can name it even when a game synced to a stream holds them back.
            const plays = HP.cache.latest(`${g.league}:live:${g.id}`) || list || [];
            const play = playBehind(plays, L.sport, ev, g);
            if (play && play.wall && Date.now() - play.wall > RECENT_MS + HP.sync.lag(g.league, g.id)) return; // old news catching up
            const c = celebration(ev, g, L, isFav, play);
            if (!c || (now.celebrateFavsOnly && !isFav(g.away.id) && !isFav(g.home.id))) return;
            if (hockey && ev.type === 'score') c.strength = goalStrength(plays, c.team.id, g.away.score, g.home.score);
            found.push({ k, c, g });
          }));
        });
        if (hockey && g.state === 'in' && HP.favs.gameFav(g.league, g)) lookups.push(powerPlayNotes(g, load()).then((notes) => { notes.forEach((c) => found.push({ k, c, g })); }));
      });
      await Promise.all(lookups);
      // Settings may have changed, or the tab been hidden, while the lookups ran.
      const after = HP.settings.get();
      if (after.celebrate && !document.hidden) celebrate(found.filter((x) => !HP.hidesGame(x.g) || HP.ui.revealed.has(x.k)).map((x) => x.c));
      const soon = (g) => g.state === 'in' || (g.state === 'pre' && new Date(g.date) - Date.now() < IDLE_MS * 2);
      return missed.length || games.some(soon) ? LIVE_MS : IDLE_MS;
    } catch (e) { return LIVE_MS; } finally { polling = false; }
  }

  async function loop() {
    clearTimeout(timer);
    let wait = await poll();
    if (again && !polling) { again = false; wait = 1000; }
    clearTimeout(timer);
    timer = setTimeout(loop, wait);
  }

  /** A made-up score, to see what a celebration looks like without waiting for one. */
  function preview(which) {
    const team = (lg, id) => Object.assign({ score: 3 }, HP.leagues[lg].teamById(id));
    const [, pickLg, pickId] = /^team:([a-z]+):(\d+)$/.exec(which) || []; // one team's own celebration, whoever you follow
    if (pickLg && HP.leagues[pickLg].sport === 'basketball') which = 'win';
    const main = HP.favs.all().find((f) => HP.leagues[f.lg] && HP.leagues[f.lg].teamById(f.id));
    // A sport without per-score celebrations (basketball) previews its win; the score buttons show a hockey team instead.
    const scores = main && (which === 'win' || headline(HP.leagues[main.lg].sport, HP.leagues[main.lg].sport === 'football' ? 6 : 1));
    const lg = pickLg || (which === 'td' ? 'nfl' : scores ? main.lg : 'nhl');
    const L = HP.leagues[lg];
    const mine = pickId ? team(pickLg, pickId) : main && main.lg === lg ? team(lg, main.id) : team(lg, L.teams[0].id);
    const theirs = Object.assign({ score: 2 }, L.teams.find((t) => t.id !== mine.id && !HP.favs.isTeam(lg, t.id)));
    const side = which === 'other' ? theirs : mine;
    const g = { league: lg, away: theirs, home: mine, period: L.periods };
    const points = L.sport === 'football' ? 6 : 1;
    const c = celebration({ type: which === 'win' ? 'win' : 'score', side: side === mine ? 'home' : 'away', points: which === 'win' ? 0 : points },
      g, L, (id) => which !== 'other' && id === mine.id, pickLg === 'mlb' ? { type: '', text: 'homered' } : undefined);
    if (!c) return;
    clear();
    queue.push(c); next();
  }

  function start() {
    if (started) return;
    started = true;
    // On the window, ahead of the page's own handlers: Esc puts the celebration away and nothing else.
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !current) return;
      // A full-screen one takes the key; a small banner goes too, but leaves Esc to whatever is open.
      if (current.el.classList.contains('fx-big')) { e.preventDefault(); e.stopImmediatePropagation(); }
      clear();
    }, true);
    liveRegion();
    document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
    // A new tab, team or choice may bring a live game into view, so look soon instead of waiting out an idle spell.
    const watching = () => { const s = HP.settings.get(); return JSON.stringify([s.view, s.favorites, s.leagues, s.widgetPrefs, s.celebrate, s.celebrateFavsOnly, s.autoRefresh]); };
    const hiding = (s) => `${s.hideScores}|${s.spoilerTeams.join()}`;
    let was = watching(), hidden = hiding(HP.settings.get()), soon = 0;
    HP.settings.onChange(() => {
      const s = HP.settings.get();
      if (!s.celebrate) { seen.clear(); penalties.clear(); }
      if (!s.celebrate || (hiding(s) !== hidden && (s.hideScores || s.spoilerTeams.length))) clear();
      hidden = hiding(s);
      if (watching() === was) return;
      was = watching(); clearTimeout(soon); soon = setTimeout(loop, 1000);
    });
    // Whoever reads a new score first, the celebration for it goes up with it.
    let quick = 0;
    HP.cache.onScores(() => { clearTimeout(quick); quick = setTimeout(loop, 100); });
    loop(); // the first look only records what is on
  }

  HP.fx = { changes, headline, playBehind, celebration, powerPlays, goalStrength, celebrate, preview, clear, poll, start, _seen: seen };
  start();
})(window.HP);
