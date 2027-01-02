/* HomePlate: shared helpers. Everything hangs off one global, HP, so the page
   works from file://, from a web host, or as a browser extension (no modules,
   no inline scripts). */
window.HP = window.HP || {};

(function (HP) {
  'use strict';

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  HP.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  /** Only allow absolute https: URLs from feeds; anything else becomes ''. */
  HP.safeUrl = (u) => {
    try { const x = new URL(String(u)); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; }
  };

  /** Soccer's roster headings run from goal to attack; any other comes after them. */
  const PITCH = ['Goalkeepers', 'Defenders', 'Midfielders', 'Forwards'];
  HP.pitchOrder = (group) => (PITCH.indexOf(group) + 1) || PITCH.length + 1;
  /** Order for a squad list: by heading (alphabetical, soccer's by pitch), then by name. */
  HP.byGroup = (a, c) => HP.pitchOrder(a.group) - HP.pitchOrder(c.group) || (a.group || '').localeCompare(c.group || '') || a.name.localeCompare(c.name);

  /** A link the user typed: adds https:// when missing; only http(s) allowed; '' if invalid. */
  HP.linkUrl = (u) => {
    let v = String(u == null ? '' : u).trim();
    if (!v || /^(mailto|tel|data|javascript):/i.test(v)) return ''; // not web addresses with a scheme left off
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v = 'https://' + v.replace(/^\/+/, ''); // "nas.local:5000" has no scheme
    try { const x = new URL(v); return (x.protocol === 'https:' || x.protocol === 'http:') && x.hostname ? x.href : ''; } catch (e) { return ''; }
  };

  HP.pad = (n) => String(n).padStart(2, '0');

  /** Date -> "YYYYMMDD" in local time. */
  HP.ymd = (d) => `${d.getFullYear()}${HP.pad(d.getMonth() + 1)}${HP.pad(d.getDate())}`;

  /** "YYYYMMDD" or "YYYY-MM-DD" -> local Date at noon (avoids DST edge cases). */
  HP.parseYmd = (s) => {
    const t = String(s).replace(/-/g, '');
    return new Date(+t.slice(0, 4), +t.slice(4, 6) - 1, +t.slice(6, 8), 12);
  };

  /** A cached Intl.DateTimeFormat. Building one is the slow part of toLocaleTimeString and friends, and a page formats dozens of times a second at load, so each set of options is built once. */
  const dtfCache = new Map();
  HP.dtf = (opts, locale) => {
    const key = (locale || '') + new Date().getTimezoneOffset() + JSON.stringify(opts); // the offset in the key: a changed time zone (or daylight saving) builds a new formatter
    let f = dtfCache.get(key);
    if (!f) { f = new Intl.DateTimeFormat(locale || [], opts); dtfCache.set(key, f); }
    return f;
  };
  /** Same as Date#toLocaleDateString / toLocaleTimeString with those options, without rebuilding the formatter. */
  const fmtWith = (opts, d) => { const x = d instanceof Date ? d : new Date(d); return isNaN(x) ? 'Invalid Date' : HP.dtf(opts).format(x); };
  HP.fmtDate = (d, opts) => fmtWith(opts, d);

  /** Local time minus US Eastern time, in hours (e.g. +5 in London, -3 in California). */
  HP.easternOffsetDiffHours = (d) => {
    try {
      const full = { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }; // what toLocaleString('en-US') shows
      const et = new Date(HP.dtf({ ...full, timeZone: 'America/New_York' }, 'en-US').format(new Date(d)));
      const local = new Date(HP.dtf(full, 'en-US').format(new Date(d)));
      return Math.round((local - et) / 3600e3);
    } catch (e) { return 0; }
  };

  HP.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  HP.sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  /** A game's start time, or "TBD" when ESPN has not set one. */
  HP.fmtGameTime = (g, h24) => (g.tbd ? 'TBD' : HP.fmtTime(g.date, h24));
  const TIME12 = { hour: 'numeric', minute: '2-digit', hour12: true };
  const TIME24 = { hour: 'numeric', minute: '2-digit', hour12: false };
  const SHORT_DATE = { weekday: 'short', month: 'short', day: 'numeric' };
  HP.fmtTime = (d, h24) => fmtWith(h24 ? TIME24 : TIME12, d);

  HP.fmtDayLabel = (d) => {
    const today = new Date();
    if (HP.sameDay(d, today)) return 'Today';
    if (HP.sameDay(d, HP.addDays(today, -1))) return 'Yesterday';
    if (HP.sameDay(d, HP.addDays(today, 1))) return 'Tomorrow';
    return fmtWith(SHORT_DATE, d);
  };

  HP.fmtShortDate = (d) => fmtWith(SHORT_DATE, d);

  HP.timeAgo = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
  };

  HP.ordinal = (n) => {
    const v = n % 100;
    const suf = (v >= 11 && v <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] || 'th');
    return `${n}${suf}`;
  };

  /* ---------- colors ---------- */
  HP.hexToRgb = (hex) => {
    const h = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(h)) return null;
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  HP.rgbToHex = (rgb) => '#' + rgb.map((v) => HP.pad(Math.round(Math.max(0, Math.min(255, v))).toString(16))).join('');
  HP.mix = (a, b, t) => {
    const A = HP.hexToRgb(a), B = HP.hexToRgb(b);
    if (!A || !B) return a;
    return HP.rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
  };
  HP.luminance = (hex) => {
    const c = HP.hexToRgb(hex);
    if (!c) return 0;
    const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  HP.contrast = (a, b) => {
    const la = HP.luminance(a), lb = HP.luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  };

  /* ---------- cache: memory + localStorage, with time-to-live ---------- */
  const mem = new Map();
  const loads = new Map(), landed = new Map(); // key -> how many loads have started, and which one the saved answer came from
  const PREFIX = 'hp:c3:'; // bump when cached data changes shape
  const SAVED_MAX_AGE = 2 * 864e5; // data older than this is never shown ahead of a refresh
  const SOFT_MAX = 250000;  // optional entries bigger than this stay in memory only
  try { Object.keys(localStorage).filter((k) => /^hp:c\d*:/.test(k) && !k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
  const clearStorage = () => {
    try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
  };
  const readStored = (key) => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { try { localStorage.removeItem(PREFIX + key); } catch (e2) { /* ignore */ } return null; }
    } catch (e) { return null; }
  };
  /* ---------- syncing a game to a stream, and telling the page when a score moves ----------
     Someone watching on a stream that runs behind says, on the game page, what its game clock shows. ESPN stamps every play
     with the time it happened, so that says how far behind they are (the lag). Everything read about that one game is then
     given as it stood that long ago: the game page is rebuilt from the plays, and scoreboards use either an answer that
     arrived that long ago or the plays. Scores, alerts and celebrations all follow. Other games stay live. */
  const SYNC_KEY = 'hp:sync', SYNC_TTL = 12 * 3600e3, SYNC_MAX = 6 * 3600e3;
  /* What is stored is untrusted: anything that does not look like a sync is dropped. */
  const isPlay = (p) => !!p && typeof p.clock === 'string' && [p.w, p.n, p.s, p.period, p.away, p.home].every(Number.isFinite) && (p.outs == null || Number.isFinite(p.outs));
  const isSync = (x) => !!x && Number.isFinite(x.lag) && x.lag > 0 && x.lag <= SYNC_MAX && Number.isFinite(x.at) && x.at <= Date.now() + 60000
    && Date.now() - x.at < SYNC_TTL && Array.isArray(x.tl);
  let syncs = null;
  const writeSyncs = () => {
    syncs.forEach((x, k) => { if (!isSync(x)) syncs.delete(k); });
    try { if (syncs.size) localStorage.setItem(SYNC_KEY, JSON.stringify(Object.fromEntries(syncs))); else localStorage.removeItem(SYNC_KEY); } catch (e) { /* kept for this visit */ }
  };
  const allSyncs = () => {
    if (syncs) return syncs;
    syncs = new Map();
    try {
      const saved = Object.entries(JSON.parse(localStorage.getItem(SYNC_KEY)) || {});
      saved.forEach(([k, x]) => { if (isSync(x)) syncs.set(k, { lag: x.lag, at: x.at, over: !!x.over, tl: x.tl.filter(isPlay) }); });
      if (saved.length > syncs.size) writeSyncs(); // an expired one is removed, not just passed over
    } catch (e) { /* nothing saved */ }
    return syncs;
  };
  const syncOf = (key) => { const x = allSyncs().get(key); return x && Date.now() - x.at < SYNC_TTL ? x : null; };
  /* The saved plays go stale while only scoreboards are being read, so they are asked for again, once a minute at most. */
  const freshened = new Map();
  function freshen(lg, id) {
    const key = `${lg}:${id}`, L = HP.leagues && HP.leagues[lg];
    if (!L || !L.gameFull || Date.now() - (freshened.get(key) || 0) < 60000) return;
    freshened.set(key, Date.now());
    setTimeout(() => { L.gameFull(id, true).then(() => tell(key, false), () => {}); }, 0);
  }

  /* A timeline is [{ w (when, ms), n (period; for baseball the half inning, 1 = top of the 1st), s (the clock as a number
     that only falls within a period: seconds left, soccer's seconds played as a negative, baseball's outs as a negative),
     away, home }], oldest first. */
  HP.isOver = (game) => game.state === 'post' || game.state === 'postponed';
  const RECENT_ANSWER = 90000; // an answer older than this, against the moment on show, may have missed what happened since
  const BOARD_DELAY = 30000, SCORE_DELAY = 60000; // how far the scoreboard can trail the game: its clock, and its score
  const at = (tl, when) => { let found = null; for (const x of tl) { if (x.w > when) break; found = x; } return found; };

  /** The timeline entry at `when`, with the game clock as it stood then. After a play that stopped it (`stop`: a whistle, a
      timeout) it stands, and runs again only as far before the next play as that play's clock says. Otherwise it runs on
      from the play, never past what the next play of the period says. Baseball has no clock. `board` (seconds left, from a
      later scoreboard) holds a counting-down clock there: ESPN posts a whistle's play well after the scoreboard stops. */
  function clockAt(tl, when, board) {
    const p = at(tl, when);
    if (!p || p.outs != null || (p.stop && p.up)) return p;
    const next = tl[tl.lastIndexOf(p) + 1];
    if (next && next.n !== p.n) return p;
    let s;
    if (p.stop) s = next ? Math.min(p.s, next.s + (next.w - when) / 1000) : p.s;
    else s = Math.max(p.s - (when - p.w) / 1000, next ? Math.min(next.s, p.s) : p.up ? -Infinity : 0);
    // Never above the last play: a scoreboard older than that play says nothing about the time since.
    if (!p.up && board >= 0) s = Math.max(s, Math.min(board, p.s));
    const shown = p.up ? Math.floor(-s) : Math.ceil(s);
    return shown === Math.abs(p.s) ? p : Object.assign({}, p, { s, clock: `${Math.floor(shown / 60)}:${HP.pad(shown % 60)}` });
  }

  /** Seconds left for a game in `period` on a scoreboard answer that arrived after the moment on show (`when`), or -1. A clock
      only falls within a period, so the stream cannot be showing less. Of those answers the first to arrive BOARD_DELAY after
      that moment is used, so a clock restarted since doesn't hide a stoppage; until there is one, the newest. */
  function boardClock(lg, id, period, when) {
    let best = 0, seconds = -1;
    const settled = when + BOARD_DELAY, better = (t) => (t >= settled ? best < settled || t < best : t > best);
    held.forEach((list, key) => {
      if (!key.startsWith(`${lg}:sb:`)) return;
      list.forEach((e) => {
        if (e.at < when || !better(e.at)) return;
        const g = e.v.find((x) => x.id === id), m = g && g.state === 'in' && g.period === period && /^(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(g.clock);
        if (m) { best = e.at; seconds = (Number(m[1]) || 0) * 60 + Number(m[2]); }
      });
    });
    return seconds;
  }
  /** clockAt for a synced game, helped by the scoreboard. */
  function clockNow(lg, id, tl, when) {
    const p = at(tl, when);
    return clockAt(tl, when, p ? boardClock(lg, id, p.period, when) : -1);
  }

  /** When the moment the stream shows ({ n, s }) happened. Between two plays the clock is taken to run from the earlier one,
      never past the later one. `noClock` (baseball) takes the first play that reached it. */
  function momentOf(tl, shown, now, noClock) {
    const inPeriod = tl.filter((x) => x.n === shown.n);
    if (!inPeriod.length) {
      const later = tl.find((x) => x.n > shown.n);
      return later ? later.w : now; // nothing from that period yet: they are level with the feed
    }
    const i = inPeriod.findIndex((x) => x.s <= shown.s);
    if (i >= 0) {
      const next = inPeriod[i], prev = inPeriod[i - 1];
      // A clock can stand at the next play's time for a while before it: the first moment it got there is the one meant.
      if (noClock || !prev) return next.w;
      // After a stoppage, when the clock started again is only known by counting back from the next play.
      return prev.stop ? Math.max(prev.w, next.w - (shown.s - next.s) * 1000) : Math.min(next.w, prev.w + (prev.s - shown.s) * 1000);
    }
    const last = inPeriod[inPeriod.length - 1];
    if (noClock) return tl.some((x) => x.n > shown.n) ? last.w : now;
    return Math.min(now, last.w + (last.s - shown.s) * 1000);
  }

  HP.sync = {
    /** How far behind live this game's viewer is, in milliseconds (0 when not synced). */
    lag(lg, id) { const x = syncOf(`${lg}:${id}`); return x ? x.lag : 0; },
    /** Whether any of this league's games is synced. */
    has: (lg) => [...allSyncs().keys()].some((k) => k.startsWith(`${lg}:`) && syncOf(k)),
    lagFor(timeline, shown, noClock, now = Date.now()) {
      return Math.max(0, Math.min(SYNC_MAX, now - momentOf(timeline, shown, now, noClock)));
    },
    /** The status line of a synced game this second, or '' (not synced, not begun, or a sport without a clock). */
    statusNow(lg, id) {
      const x = syncOf(`${lg}:${id}`), L = HP.leagues && HP.leagues[lg], p = x && clockNow(lg, id, x.tl, Date.now() - x.lag);
      return p && p.outs == null && L ? L.statusAt(p) : '';
    },
    /** Sets (or, with no lag to speak of, removes) a game's sync. `timeline` is kept so scoreboards can follow at once;
        `over` says it runs to the end of a finished game. */
    set(lg, id, lag, timeline = [], over = false) {
      const key = `${lg}:${id}`;
      if (lag >= 5000) allSyncs().set(key, { lag, at: Date.now(), over, tl: timeline }); else allSyncs().delete(key);
      writeSyncs();
      changed(lg);
    },
    /** Removes every sync (Reset everything). */
    clear() {
      const had = [...allSyncs().keys()];
      syncs = new Map(); freshened.clear(); writeSyncs();
      had.forEach((k) => changed(k.split(':')[0]));
    },
    /** Forgets what this page has read from storage (a reload does this by itself). */
    reload() { syncs = null; },
  };

  /** A league's games are read differently from now on, which is not news to announce. */
  function changed(lg) {
    shownScores.forEach((v, k) => { if (k.startsWith(`${lg}:`)) shownScores.delete(k); });
    due.forEach((t, k) => { if (k.startsWith(`${lg}:`)) { clearTimeout(t); due.delete(k); } });
    tell(`${lg}:`, true);
  }
  // Another tab synced a game, or turned a sync off.
  window.addEventListener('storage', (e) => {
    if (e.key !== SYNC_KEY && e.key !== null) return;
    const before = syncs || new Map();
    syncs = null;
    // Only a sync made, moved or removed matters: the other tab also saves here as its game's plays arrive.
    const after = allSyncs(), lag = (map, k) => (map.get(k) || {}).lag;
    new Set([...before.keys(), ...after.keys()].filter((k) => lag(before, k) !== lag(after, k)).map((k) => k.split(':')[0])).forEach(changed);
  });

  /* Live feeds (scoreboards, game pages, plays) are remembered with the time they arrived, for as long as a sync needs. */
  const LIVE_KEY = /:(sb|game\d+|gamefull\d+|live|playoffs|sched\d*):|^f1:espn:/;
  const WATCHED_KEY = /:(sb|gamefull\d+):/;
  const SCORE_KEY = /:(sb|gamefull\d+|sched\d*|playoffs):/; // feeds that say how a game stands: only these can make a page pass off old scores
  const held = new Map(), shownScores = new Map(), due = new Map(), scoreListeners = [];
  const keepMs = () => { let most = 0; allSyncs().forEach((x) => { most = Math.max(most, x.lag); }); return most ? most + 60000 : 0; };
  function remember(key, v, now = Date.now()) {
    if (!LIVE_KEY.test(key)) return;
    const list = held.get(key) || [], keep = keepMs();
    list.push({ at: now, v });
    while (list.length > 1 && list[1].at <= now - keep) list.shift();
    // A long lag does not need every answer: thin the middle of the list.
    const n = list.length;
    if (n > 3 && list[n - 2].at - list[n - 3].at < keep / 100) list.splice(n - 2, 1);
    held.set(key, list);
    const m = /^([^:]+):gamefull\d+:(.+)$/.exec(key), x = m && syncOf(`${m[1]}:${m[2]}`);
    if (x && v && v.timeline && v.timeline.length) { x.tl = v.timeline; x.over = HP.isOver(v.game); writeSyncs(); }
  }
  const scoresOf = (v) => [].concat((v && v.game) || v || []).map((g) => (g && g.home && g.away ? `${g.id} ${g.state} ${g.away.score} ${g.home.score}` : '')).join('|');
  const tell = (key, fromPage) => scoreListeners.forEach((fn) => setTimeout(fn, 0, key.split(':')[0], fromPage));
  /* A score being held back may have no next request for minutes (an idle page), so the page is told when it comes due. */
  function wake(key) {
    if (due.has(key)) return;
    const lg = key.split(':')[0], now = Date.now();
    let next = Infinity;
    allSyncs().forEach((x, k) => {
      if (!k.startsWith(`${lg}:`)) return;
      const shown = at(x.tl, now - x.lag);
      const move = x.tl.find((p) => p.w > now - x.lag && (!shown || p.away !== shown.away || p.home !== shown.home));
      if (move) next = Math.min(next, move.w + x.lag - now);
      // A change only the answers show so far (the saved plays can be behind) is told when it comes due too.
      const list = held.get(key) || [], was = list.filter((e) => e.at <= now - x.lag).pop();
      const later = was && list.find((e) => e.at > now - x.lag && scoresOf(e.v) !== scoresOf(was.v));
      if (later) next = Math.min(next, later.at + x.lag - now);
    });
    if (next < Infinity) due.set(key, setTimeout(() => { due.delete(key); tell(key, false); }, Math.max(1000, next)));
  }

  /** A scoreboard's or schedule's game as the viewer's stream has it: how it stood `lag` ago. */
  function gameThen(key, lg, game, x) {
    const when = Date.now() - x.lag, list = held.get(key) || [];
    let old = null, oldAt = 0;
    for (const e of list) {
      if (e.at > when) break;
      const found = [].concat(e.v).find((g) => g && g.id === game.id);
      if (found) { old = found; oldAt = e.at; }
    }
    const end = x.tl.length ? x.tl[x.tl.length - 1].w : 0;
    // An answer from back then is used once the plays run out, or when it agrees with them.
    const p = clockNow(lg, game.id, x.tl, when);
    // Plays saved before the game ended say nothing about how it ended, so the final waits for the rest of them.
    if (!x.over && game.state !== 'pre' && (when >= end || game.state === 'post')) freshen(lg, game.id);
    // Past the last play an answer may be ahead of the plays, but not behind them: the page already shows their score. A
    // lower one long after the score was made is a score taken back, though.
    const behind = () => p && (old.away.score < p.away || old.home.score < p.home) && oldAt < x.tl.find((e) => e.away === p.away && e.home === p.home).w + SCORE_DELAY;
    if (old && (when >= end ? when - oldAt < RECENT_ANSWER && !behind() : p && old.away.score === p.away && old.home.score === p.home)) {
      // The answer's own clock stood still when it arrived.
      const L = HP.leagues && HP.leagues[lg];
      return L && p && p.outs == null && old.state === 'in' && old.period === p.period ? Object.assign({}, old, { clock: p.clock, status: L.statusAt(p) }) : old;
    }
    if (game.state === 'pre' || (x.over && when >= end && HP.isOver(game))) return game;
    return HP.rewindGame(old || game, p, game.state === 'post');
  }
  /** `game` as it stood at the timeline entry `p` (null: before the first play). */
  HP.rewindGame = (game, p, over) => {
    const L = HP.leagues && HP.leagues[game.league];
    const side = (t, key) => Object.assign({}, t, { score: p ? p[key] : null, winner: false, shootoutScore: null, linescores: [], leaders: [], record: over ? '' : t.record });
    return Object.assign({}, game, {
      state: p ? 'in' : 'pre', status: p && L ? L.statusAt(p, game) : game.status, period: p ? p.period : 0, clock: p ? p.clock : '',
      away: side(game.away, 'away'), home: side(game.home, 'home'), situation: p && p.outs != null ? `${p.outs} out${p.outs === 1 ? '' : 's'}` : '',
      field: null, powerPlay: null, highlight: '', aggregate: '',
    });
  };

  /** A game page rebuilt as of `when`. `old` is an answer that had arrived by then, for what the plays can't rebuild
      (player and team stats); without one, those are left out. */
  function pageThen(d, when, old, oldAt, lg) {
    const tl = d.timeline || [], over = d.game.state === 'post';
    if (!tl.length || d.game.state === 'pre' || (HP.isOver(d.game) && when >= tl[tl.length - 1].w)) return d;
    const p = at(tl, when), game = HP.rewindGame(d.game, clockNow(lg, d.game.id, tl, when), over);
    if (p) {
      // The line score, from how the score stood at the end of each period. Baseball counts half innings.
      const half = d.halves, inning = (n) => (half ? Math.ceil(n / 2) : n);
      ['away', 'home'].forEach((s) => {
        let before = 0;
        game[s].linescores = Array.from({ length: inning(p.n) }, (_, i) => {
          if (half && s === 'home' && i === inning(p.n) - 1 && p.n % 2) return '';
          const last = tl.filter((x) => x.w <= when && inning(x.n) <= i + 1).pop();
          const total = last ? last[s] : before, scored = total - before;
          before = total;
          return String(scored);
        });
      });
    }
    // The power play can't be told from the plays kept here, so it comes from an answer that fits this moment.
    const was = old && old.game;
    if (was && when - oldAt < RECENT_ANSWER && was.period === game.period && was.away.score === game.away.score && was.home.score === game.home.score) game.powerPlay = was.powerPlay;
    const past = (w) => w > 0 && w <= when;
    const goals = d.goals.filter((x) => past(x.at));
    const w = d.winProb, count = w ? w.walls.filter(past).length : 0;
    const off = (x) => Object.assign({}, x, { starters: x.starters.map((q) => Object.assign({}, q, { out: false, stats: {} })), bench: x.bench.map((q) => Object.assign({}, q, { in: false, out: false, stats: {} })), rows: x.rows.map((r) => r.map((q) => Object.assign({}, q, { out: false }))) });
    return Object.assign({}, d, {
      game, goals, plays: d.plays.filter((x) => past(x.wall)), shots: d.shots.filter((x) => past(x.wall)),
      winProb: count < 8 ? null : Object.assign({}, w, { home: w.home.slice(0, count), points: w.points.slice(0, count), breaks: w.breaks.filter((b) => b.i < count), swing: null }),
      teamStats: old ? old.teamStats : [], box: old ? old.box : [], leaders: old ? old.leaders : [], stars: old ? old.stars : [],
      lineups: old ? old.lineups : d.lineups.map(off), recap: null, seriesSummary: over ? '' : d.seriesSummary, synced: true,
    });
  }

  /** Replaces every synced game found in a feed (a list of games, or lists inside an object, as a bracket has them). */
  function syncGames(key, lg, v, depth = 0) {
    if (!v || typeof v !== 'object' || depth > 6) return v;
    if (v.id != null && v.home && v.away && v.state) { const x = syncOf(`${lg}:${v.id}`); return x ? gameThen(key, lg, v, x) : v; }
    let changed = false;
    const out = Array.isArray(v) ? v.slice() : Object.assign({}, v);
    Object.keys(out).forEach((k) => { const next = syncGames(key, lg, out[k], depth + 1); if (next !== out[k]) { out[k] = next; changed = true; } });
    return changed ? out : v;
  }

  /** What a reader is given for `v`, the newest answer for `key`. */
  function asSeen(key, v) {
    let out = v;
    const lg = key.split(':')[0];
    if (LIVE_KEY.test(key) && allSyncs().size) {
      const m = /:(gamefull\d+|live):(.+)$/.exec(key), x = m && syncOf(`${lg}:${m[2]}`);
      if (x && v) {
        const when = Date.now() - x.lag;
        if (m[1] === 'live') out = v.filter((p) => p.wall && p.wall <= when);
        else {
          let old = null, oldAt = 0;
          for (const e of held.get(key) || []) { if (e.at > when) break; old = e.v; oldAt = e.at; }
          out = pageThen(v, when, old, oldAt, lg);
        }
      } else if (!m) out = syncGames(key, lg, v);
      if (WATCHED_KEY.test(key)) wake(key);
    }
    if (WATCHED_KEY.test(key)) {
      const sig = scoresOf(out);
      const was = shownScores.get(key);
      shownScores.set(key, sig);
      if (was !== undefined && was !== sig) tell(key, key.includes(':gamefull'));
    }
    return out;
  }
  /* A feed saved moments ago (a reload) goes into the history with the time it was saved. An older save is left out. */
  function seed(key, v) {
    if (held.has(key)) return;
    const hit = mem.get(key) || readStored(key);
    const t = (hit && hit.t) || Date.now();
    if (Date.now() - t <= keepMs() + 60000) remember(key, v, t);
  }

  /** Hockey penalties being served. The whole game is replayed, so a penalty already being served, a matching one from the
      other side, or a goal that has ended it are all allowed for. Misconducts and penalty shots give nobody an extra skater.
      `plays` are [{ teamId, who, period, clock (counting up), minutes, type, scoring, id, text }]; `until` is the seconds played by now,
      when the game has moved on since its last play. A third penalty, or a second one to the same player,
      waits to start. Returns { box: { teamId: [{ from (null while waiting), left, minor, who, id, minutes, text }] }, now }. */
  HP.penaltyBox = (plays, teamIds, until = 0) => {
    const elapsed = (p) => { const [m, sec] = p.clock.split(':').map(Number); return (p.period - 1) * 1200 + (m || 0) * 60 + (sec || 0); };
    const [a, b] = teamIds;
    const box = { [a]: [], [b]: [] }; // the penalties each side is serving: `left` is the seconds to serve after `from`
    let now = 0;
    const running = (id) => box[id].filter((x) => x.from != null);
    const start = (id, t) => box[id].forEach((x) => { if (x.from == null && running(id).length < 2 && !(x.who && running(id).some((y) => y.who === x.who))) x.from = t; });
    // Penalties end one at a time, in order, so a waiting one starts the moment its turn comes.
    const expire = (t) => [a, b].forEach((id) => {
      for (;;) {
        const [done] = running(id).sort((x, y) => (x.from + x.left) - (y.from + y.left));
        if (!done || done.from + done.left > t) return;
        box[id].splice(box[id].indexOf(done), 1);
        start(id, done.from + done.left);
      }
    });
    const counts = (p) => box[p.teamId] && [2, 4, 5].includes(p.minutes) && !/penalty shot/i.test(p.type);
    let called = []; // the penalties of the stoppage being read
    // Penalties on both sides at one stoppage offset each other, so they never count: majors against majors, then
    // minors two minutes at a time (a double minor against a minor leaves the other two minutes to be served).
    const serve = () => {
      const x = called.filter((p) => p.teamId === a), y = called.filter((p) => p.teamId === b);
      const offset = (ok) => x.forEach((p) => {
        if (!p.left) return;
        const q = y.find((z) => z.left && ok(p, z));
        if (!q) return;
        const cut = Math.min(p.left, q.left);
        p.left -= cut; q.left -= cut;
      });
      offset((p, q) => p.minutes === q.minutes);
      offset((p, q) => p.minor && q.minor);
      called.forEach((p) => { if (p.left) { const at = p.from; p.from = null; box[p.teamId].push(p); start(p.teamId, at); } });
      called = [];
    };
    plays.forEach((p) => {
      const t = elapsed(p);
      if (called.length && t !== called[0].from) serve();
      now = Math.max(now, t);
      expire(t);
      if (counts(p)) called.push({ teamId: p.teamId, who: p.who, from: t, left: p.minutes * 60, minor: p.minutes !== 5, id: p.id, minutes: p.minutes, text: p.text });
      else if (p.scoring && box[p.teamId]) { // a goal by the side with more skaters ends one minor (or half a double minor)
        const other = p.teamId === a ? b : a, x = running(other).find((y) => y.minor);
        if (!x || running(other).length <= running(p.teamId).length) return;
        if (x.from + x.left - t > 120) Object.assign(x, { from: t, left: 120 });
        else { box[other].splice(box[other].indexOf(x), 1); start(other, t); }
      }
    });
    serve();
    now = Math.max(now, until);
    expire(now);
    return { box, now, running, advance: expire };
  };

  /** Who has the extra skater at `until` seconds played, and how long until that changes: { teamId, seconds, extra (1 or 2 skaters) } or null. */
  HP.powerPlayNow = (plays, teamIds, until) => {
    const [a, b] = teamIds;
    const { now, running, advance } = HP.penaltyBox(plays, teamIds, until);
    const diffNow = () => running(a).length - running(b).length;
    const diff = diffNow();
    if (!diff) return null;
    let t = now;
    while (diffNow() === diff) { // play the box forward, one expiry at a time
      t = Math.min(...[...running(a), ...running(b)].map((x) => x.from + x.left));
      advance(t);
    }
    return { teamId: diff > 0 ? b : a, seconds: Math.round(t - now), extra: Math.min(2, Math.abs(diff)) };
  };

  HP.cache = {
    /** Calls fn(league, fromGamePage) when a score or game state that readers are given has changed. */
    onScores(fn) { scoreListeners.push(fn); },
    /** Makes saved entries whose key matches drop(key) due for a new request, keeping them as a fallback. */
    expire(drop) { mem.forEach((hit, k) => { if (drop(k)) mem.set(k, Object.assign({}, hit, { due: true })); }); },
    /** The newest answer for `key`, synced or not: only for matching against a score that is already on show. */
    latest(key) { const list = held.get(key); return list && list[list.length - 1].v; },
    get(key, ttlMs) {
      const now = Date.now();
      let hit = mem.get(key);
      if (!hit) { hit = readStored(key); if (hit) mem.set(key, hit); }
      const age = hit && Number.isFinite(hit.t) ? now - hit.t : Infinity;
      if (age >= 0 && age < ttlMs && !hit.due) return hit.v;
      return undefined;
    },
    /** Returns a stale value regardless of age (used as an offline fallback), or, given
        maxAgeMs, only one saved within that time. */
    stale(key, maxAgeMs = Infinity) {
      let hit = mem.get(key);
      if (!hit) hit = readStored(key);
      const age = hit && Number.isFinite(hit.t) ? Date.now() - hit.t : Infinity;
      return hit && Number.isFinite(hit.t) && (maxAgeMs === Infinity || (age >= 0 && age <= maxAgeMs)) ? hit.v : undefined;
    },
    /** persist: true saves to localStorage (making room by dropping optional entries, then all
        saved cache data, if it's full), 'soft' saves an optional entry only if there's room, so large
        optional data never pushes out the rest, and false keeps it in memory only. */
    set(key, v, persist = true) {
      const soft = persist === 'soft';
      const hit = soft ? { o: 1, t: Date.now(), v } : { t: Date.now(), v }; // o: optional, dropped first
      mem.set(key, hit);
      if (!persist) return;
      let json;
      try { json = JSON.stringify(hit); } catch (e) { return; }
      if (soft && json.length > SOFT_MAX) { try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ } return; }
      const write = () => localStorage.setItem(PREFIX + key, json);
      try { write(); return; } catch (e) { /* full */ }
      if (soft) { try { localStorage.removeItem(PREFIX + key); } catch (e) { /* ignore */ } return; }
      try { HP.cache.dropOptional(); write(); return; } catch (e) { /* still full */ }
      clearStorage(); try { write(); } catch (e) { /* give up */ }
    },
    /** Frees room: deletes saved entries that were saved with persist 'soft'. */
    dropOptional() {
      try {
        Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => {
          if ((localStorage.getItem(k) || '').startsWith('{"o":1,')) localStorage.removeItem(k);
        });
      } catch (e) { /* ignore */ }
    },
    /** Deletes saved entries whose key (without the prefix) matches drop(key). */
    prune(drop) {
      for (const k of [...mem.keys()]) if (drop(k)) mem.delete(k);
      for (const k of loads.keys()) if (drop(k)) landed.set(k, loads.get(k) + 0.5); // answers still on their way are not saved
      try {
        Object.keys(localStorage).filter((k) => k.startsWith(PREFIX) && drop(k.slice(PREFIX.length))).forEach((k) => {
          localStorage.removeItem(k);
        });
      } catch (e) { /* ignore */ }
    },
    clear() {
      loads.forEach((turn, k) => landed.set(k, turn + 0.5)); // as prune() does
      mem.clear();
      held.clear();
      due.forEach(clearTimeout);
      due.clear();
      shownScores.clear();
      clearStorage();
    },
    /** Memoize an async loader. persist is passed to set(). run, when given, is the caller's
        own tally (see HP.cache.run): with run.savedOnly it answers from data saved within
        SAVED_MAX_AGE (two days) and never calls the loader, and it counts answers that came from saved data.
        With run.quick, everything but a scoreboard is answered that way too, and whatever isn't saved is loaded. */
    async wrap(key, ttlMs, loader, persist = true, run = null) {
      const fresh = HP.cache.get(key, ttlMs);
      const lg = key.split(':')[0], board = key.startsWith(`${lg}:sb:`);
      if (fresh !== undefined) {
        if (run) { run.found++; if (board) run.current.add(lg); }
        seed(key, fresh);
        return asSeen(key, fresh);
      }
      if (run && run.quick && !board && !key.includes(':playoffs:')) { // a bracket has no scoreboard to correct its scores // catching up after time away: only the scoreboards are worth waiting for
        const old = HP.cache.stale(key, SAVED_MAX_AGE);
        if (old !== undefined) { run.found++; run.old++; seed(key, old); return asSeen(key, old); }
      }
      if (run && run.savedOnly) {
        const old = HP.cache.stale(key, SAVED_MAX_AGE);
        if (old === undefined) { run.missing++; throw new Error('not saved'); }
        run.found++; run.old++;
        seed(key, old);
        return asSeen(key, old);
      }
      if (!held.has(key)) { const saved = HP.cache.stale(key); if (saved !== undefined) seed(key, saved); }
      const turn = (loads.get(key) || 0) + 1;
      loads.set(key, turn);
      try {
        const v = await loader();
        // A request left behind (see fetchJSON.forget) can answer after its replacement: its older answer is dropped.
        if (turn < (landed.get(key) || 0)) { const newer = HP.cache.stale(key); return asSeen(key, newer === undefined ? v : newer); } // nothing newer is saved when it was pruned: still as a synced viewer sees it
        landed.set(key, turn);
        HP.cache.set(key, v, persist);
        if (run && board) run.current.add(lg);
        remember(key, v);
        return asSeen(key, v);
      } catch (err) {
        const old = HP.cache.stale(key);
        if (old !== undefined) {
          if (run) {
            const hit = mem.get(key) || readStored(key);
            run.found++; run.old++; run.fellBack++;
            const t = hit && Number.isFinite(hit.t) ? hit.t : 0; // the oldest copy in this render, and the oldest among its scores
            if (t) run.since = Math.min(run.since || Infinity, t);
            if (SCORE_KEY.test(key)) { run.scores++; (/:sched\d*:/.test(key) ? run.oldSchedules : run.oldScores).add(lg); if (t) run.scoreSince = Math.min(run.scoreSince || Infinity, t); }
          }
          seed(key, old); return asSeen(key, old);
        }
        throw err;
      }
    },
    /** A tally for one render, passed down to HP.cache.wrap: found (answers from the cache),
        old (answers past their time-to-live), missing (nothing saved, savedOnly only),
        fellBack (saved data used because the network failed) and since (when the oldest of those copies was saved);
        scores and scoreSince say the same of the score feeds alone. The sets hold leagues: whose scores or schedules came
        from an old copy, and whose scoreboard is current (HP.oldLeagues reads them). */
    run: (savedOnly = false) => ({ savedOnly, found: 0, old: 0, missing: 0, fellBack: 0, since: 0, scores: 0, scoreSince: 0, oldScores: new Set(), oldSchedules: new Set(), current: new Set() }),
  };

  /* ESPN serves a game's summary apart from its scoreboard, and it can be half a minute behind: a goal celebrated from the
     scoreboard would be missing from the game page a click later. */
  const BOARD_FRESH = 60000; // an older scoreboard answer says nothing about now: a score can have been taken back since
  const RANK = { pre: 0, in: 1, post: 2 };
  /** `game` brought up to the newest scoreboard answer read in the last minute, when that is further along: a higher score
      or a later state, never a lower score. Otherwise `game` itself, as it always is for a game synced to a stream. */
  HP.catchUp = (game) => {
    if (HP.sync.lag(game.league, game.id)) return game;
    let board = null, newest = Date.now() - BOARD_FRESH;
    held.forEach((list, key) => {
      const last = list[list.length - 1];
      if (!key.startsWith(`${game.league}:sb:`) || last.at < newest) return;
      const found = last.v.find((g) => g.id === game.id);
      if (found) { board = found; newest = last.at; }
    });
    if (!board) return game;
    const sides = ['away', 'home'], score = (g, s) => g[s].score || 0;
    if (sides.some((s) => score(board, s) < score(game, s))) return game;
    if (!(RANK[board.state] > RANK[game.state] || (board.state === game.state && sides.some((s) => score(board, s) > score(game, s))))) return game;
    const side = (s) => Object.assign({}, game[s], { score: board[s].score, winner: board[s].winner, shootoutScore: board[s].shootoutScore },
      board[s].linescores.length ? { linescores: board[s].linescores } : null);
    return Object.assign({}, game, { state: board.state, status: board.status, period: board.period, clock: board.clock, away: side('away'), home: side('home') });
  };

  /** What to show over a render that fell back to saved data: how old it is, in place of passing it off as current. */
  HP.staleNote = (run) => {
    const old = [...HP.oldLeagues(run)], at = old.length ? run.scoreSince : run.since;
    const age = at ? ` saved ${HP.timeAgo(new Date(at).toISOString())}` : '';
    const again = HP.settings && !HP.settings.get().autoRefresh ? '' : ' Trying again shortly.';
    const names = run.current.size ? old.map((id) => { const L = HP.leagues && HP.leagues[id]; return (L && (L.short || L.name)) || id; }).join(', ') : ''; // other leagues are up to date, so say which is not
    return `<div class="board-warn stale-warn" role="status">${old.length ? `Couldn't update${names ? ' ' + HP.esc(names) : ''}. Showing a copy${age || ' saved earlier'}.` : `Couldn't update part of this. Showing a copy${age || ' saved earlier'} for it.`}${again}</div>`;
  };
  /** The leagues whose scores in this render are an old copy. An old schedule doesn't count while the league's scoreboard is current, as live scores come from that. */
  HP.oldLeagues = (run) => new Set([...run.oldScores, ...[...run.oldSchedules].filter((lg) => !run.current.has(lg))]);
  HP.liveChip = (lg) => `<span class="chip live" data-lg="${HP.esc(lg)}">Live</span>`;
  /** "Live" as a word in a line of text, which unlive also finds. */
  HP.liveWord = (lg) => `<span data-live="${HP.esc(lg)}">Live</span>`;
  /** Saved scores must not carry a Live mark: takes it off the games of the leagues in `old`. */
  HP.unlive = (html, old) => html
    .replace(/<span class="chip live" data-lg="([^"]*)">Live<\/span>/g, (m, lg) => (old.has(lg) ? '<span class="chip">Last seen</span>' : m))
    .replace(/<span data-live="([^"]*)">(?:Live|Now playing)<\/span>/g, (m, lg) => (old.has(lg) ? 'Last seen' : m))
    .replace(/(class="(?:card hero|row hl-row) navcard(?: tkt tkt-d-\w+)?) live("[^>]*? data-nav="game\|([^|"]*)\|)/g, (m, a, b, lg) => (old.has(lg) ? a + b : m))
    .replace(/(class="bt) is-live\b([^>]*? data-lg="([^"]*)")/g, (m, a, b, lg) => (old.has(lg) ? a + b : m));
  /** How long to wait before asking again after the nth failure in a row (from 0). */
  HP.retryDelay = (n) => (n >= 10 ? 120000 : [5000, 10000, 20000, 30000][Math.min(n, 3)]);

  /** Run render(run) using only data already saved in this browser, so a widget can show its
      last content the moment the page opens. render passes run to every data call, which then
      answers from data saved within SAVED_MAX_AGE (two days), and throws when nothing is saved
      instead of going to the network. Returns { value, found, old, missing }: found counts answers
      from saved data, old the ones among them past their time-to-live, and missing the ones with
      nothing saved (render may have caught those, so its value is incomplete). A render that waits
      on anything but saved data (a timer, say) is given up on: value is undefined. */
  /** Resolves with v in a later task. A message channel, not setTimeout, because browsers hold
      timers in background tabs back by a second or more. */
  function nextTask(v) {
    return new Promise((resolve) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = () => { ch.port1.close(); resolve(v); };
      ch.port2.postMessage(0);
    });
  }
  HP.cache.fromSaved = async (render) => {
    const run = HP.cache.run(true);
    const p = Promise.resolve().then(() => render(run));
    let value;
    try {
      const late = {};
      value = await Promise.race([p, nextTask(late)]);
      if (value === late) { run.missing++; value = undefined; p.catch(() => {}); }
    } catch (e) {
      if (!run.missing) run.missing++; // a failure with nothing missing still counts as incomplete
    }
    return { value, found: run.found, old: run.old, missing: run.missing };
  };

  const inflight = new Map(), asked = new Map(); // url -> the request under way, and when it was made
  /* ESPN serves the same feeds from two hosts, and its CDN refuses site.api.espn.com to some addresses (VPN exits, some
     providers) while site.web.api.espn.com still answers them. So a site.api feed is asked for on the second host first,
     and on the named one if that fails (a 404 is an answer, so it is left at that). A refusal reaches the page as a 403,
     or as a network error when it comes without a CORS header. */
  const ESPN_HOST = 'https://site.api.espn.com/';
  const ESPN_FIRST = 'https://site.web.api.espn.com/';
  /** GET a JSON feed. `retries` more attempts are made after a server error (HTTP 5xx), a network error or a timeout:
      ESPN's bigger feeds now and then answer 500 once and are fine a moment later. ESPN requests may go to
      either of its two hosts. */
  HP.fetchJSON = (url, timeoutMs = 15000, retries = 0, retryTimeouts = true) => {
    if (inflight.has(url)) return inflight.get(url);
    const attempt = (address, left) => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), timeoutMs);
      let sent = false; // a TypeError before the response is a network failure; one after it is a bug, and not retried
      return fetch(address, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then((r) => { sent = true; if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.status = r.status; e.retry = r.status >= 500; throw e; } return r.json(); })
        .finally(() => clearTimeout(timer))
        .catch((e) => {
          if (e && e.name === 'TypeError' && !sent) e.unreached = true;
          if (left > 0 && e && (e.retry || (e.name === 'AbortError' && retryTimeouts) || e.unreached)) return new Promise((res) => setTimeout(res, 700)).then(() => attempt(address, left - 1));
          throw e;
        });
    };
    const request = () => {
      if (!url.startsWith(ESPN_HOST)) return attempt(url, retries);
      return attempt(ESPN_FIRST + url.slice(ESPN_HOST.length), retries).catch((e) => {
        if (!e || e.status === 404) throw e;
        // A refusal is about that host, so the named one gets the usual retries. After anything else ESPN may be
        // struggling, so it is asked once. Its own answer is reported, unless it only refused as well.
        const refused = e.status === 403 || e.unreached;
        return attempt(url, refused ? retries : 0).catch((other) => { throw other.status && other.status !== 403 ? other : e; });
      });
    };
    const p = request().finally(() => { if (inflight.get(url) === p) inflight.delete(url); });
    inflight.set(url, p);
    asked.set(url, Date.now());
    return p;
  };

  /** Stops sharing the older requests under way: after a sleep they can hang until they time out, so the next reader asks
      again. One made in the last few seconds (by whatever else noticed the return first) is still shared. */
  HP.fetchJSON.forget = () => inflight.forEach((p, url) => { if (Date.now() - asked.get(url) > 5000) inflight.delete(url); });

  /** Run async tasks with limited concurrency. */
  HP.pool = async (items, limit, fn) => {
    const out = new Array(items.length);
    const n = Math.max(1, Math.floor(Number(limit) || 1));
    let i = 0;
    const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) { const idx = i++; try { out[idx] = await fn(items[idx], idx); } catch (e) { out[idx] = undefined; } }
    });
    await Promise.all(workers);
    return out;
  };

  /** The letter for a game from one side: W, L, or for a level score D in soccer and T elsewhere. */
  HP.resultLetter = (league, mine, theirs) => (mine > theirs ? 'W' : mine < theirs ? 'L' : ((HP.leagues || {})[league] || {}).sport === 'soccer' ? 'D' : 'T');

  /** How a team did in its finished games: [{ r: 'W' | 'L' | 'D' | 'T', text }] oldest first, from games in any order (a game with no numeric score is skipped).
      `text` reads "W 4–2 vs BOS". Used by the form strip on My Sports and the team page. */
  HP.formOf = (games, teamId, n = 10) => games.filter((g) => g && g.state === 'post').slice().sort((a, b) => new Date(a.date) - new Date(b.date)).map((g) => {
    const home = g.home.id === teamId, me = home ? g.home : g.away, op = home ? g.away : g.home;
    const a = me.score === '' || me.score == null ? NaN : Number(me.score), b = op.score === '' || op.score == null ? NaN : Number(op.score);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
    const r = HP.resultLetter(g.league, a, b);
    return { r, text: `${r} ${a}–${b} ${home || g.neutral ? 'vs' : 'at'} ${op.abbr || op.short || ''}`.trim(), me: a, op: b };
  }).filter(Boolean).slice(-n);
  /** The form strip: one lettered pip per game, oldest first, W green, L red, a draw or tie muted. The letter and a title carry the result, so it never rests on color. */
  HP.formStrip = (form) => form.length < 2 ? '' : `<span class="form" role="img" aria-label="${HP.esc('Last ' + form.length + ' games, oldest first: ' + form.map((x) => x.r).join(' '))}">${form.map((x) => `<i class="form-pip ${x.r.toLowerCase()}" title="${HP.esc(x.text)}" aria-hidden="true">${x.r}</i>`).join('')}</span>`;

  /** A game's note (its round, a bowl's name). With the score hidden, what gives a result away is left out: "Game 5" of a series, "City win 4-2 on penalties". */
  HP.roundNote = (note, hide) => (hide ? String(note || '').replace(/\s*[-–·,:]?\s*\bGame \d+\b.*$/i, '').split(/\s+[-–·]\s+/)
    .filter((part) => !/\d\s*[-–]\s*\d|\b(?:wins?|won|ties?|tied|leads?|beats?|defeats?|defeated|advances?|advanced|eliminated?|clinch(?:es|ed)?|through|aggregate|penalties|away goals)\b/i.test(part)).join(' - ') : String(note || ''));

  /** The word between the visitors and the home side: nobody is at home on a neutral site. */
  HP.vsAt = (g) => (g.neutral ? 'vs' : 'at');

  /** How far along a live game is, one entry per period: { segs: [{ label, len, done }], now: the one in play, text }, or null when the feed doesn't say.
      `len` is the period's share of the bar's width and `done` runs from 0 to 1; it is null for a period in play that can't be
      measured (hockey overtime is 5 or 20 minutes and college football's has no clock). `L` is the league (its sport, periods and college). */
  HP.gameProgress = (g, L) => {
    const at = Number(g.period), reg = L.periods;
    if (g.state !== 'in' || !(at >= 1 && at <= 40) || !reg) return null;
    const min = ({ football: 15, hockey: 20, basketball: reg === 2 ? 20 : L.id === 'wnba' || L.id === 'ncaaw' ? 10 : 12, soccer: 45, lacrosse: L.id === 'pll' ? 12 : 15 })[L.sport];
    const extra = L.sport === 'soccer' ? (at <= reg + 2 ? 15 : 0) : L.sport === 'basketball' ? 5 : L.sport === 'lacrosse' ? 0 : L.sport === 'football' && !L.college ? (g.playoff ? 15 : 10) : 0;
    const len = at > reg ? extra : min;
    let done = null;
    if (L.sport === 'baseball') { // no clock: the half inning and its outs
      const half = String(g.status || '').match(/^(top|mid|bot|end)/i), outs = Number((String(g.situation || '').match(/^(\d) out/) || [])[1]) || 0;
      if (half) done = { top: 0, mid: 0.5, bot: 0.5, end: 1 }[half[1].toLowerCase()] + (/^(top|bot)/i.test(half[1]) ? Math.min(outs, 3) / 6 : 0);
    } else if (len && L.sport === 'soccer') { // counts up over the whole match, "45'+2'" in stoppage time
      const m = String(g.clock || '').match(/^(\d+)/), from = at <= reg ? (at - 1) * min : reg * min + (at - reg - 1) * 15;
      if (m) done = (Number(m[1]) - from) / len;
    } else if (len) { // counts down; under a minute it can read "42.7"
      const m = String(g.clock || '').match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/);
      if (m) done = 1 - ((Number(m[1]) || 0) * 60 + Number(m[2])) / (len * 60);
    }
    if (done != null) done = Math.max(0, Math.min(1, done));
    const shares = (i) => (i < reg || L.sport === 'baseball' ? 1 : L.sport === 'soccer' ? 1 / 3 : 0.5);
    const label = (i) => {
      if (i < reg || L.sport === 'baseball') return String(i + 1);
      if (L.sport === 'soccer') return i < reg + 2 ? `ET${i - reg + 1}` : 'PEN';
      if (L.sport === 'hockey' && i === at - 1 && /\bSO\b|shootout/i.test(g.status)) return 'SO';
      return i === reg ? 'OT' : `${i - reg + 1}OT`;
    };
    const segs = Array.from({ length: Math.max(reg, at) }, (_, i) => ({ label: label(i), len: shares(i), done: i < at - 1 ? 1 : i > at - 1 ? 0 : done }));
    const word = { baseball: 'inning', soccer: 'half', football: 'quarter', hockey: 'period' }[L.sport] || (reg === 2 ? 'half' : 'quarter');
    const pct = done == null ? '' : `, ${Math.round((at - 1 + done) / reg * 100)}% of regulation played`;
    if (L.sport === 'soccer' && at === reg + 3 && parseInt(g.clock, 10) < 105) segs.splice(reg, 2); // penalties straight after 90 minutes: ESPN still calls it period 5
    return { segs, now: at > segs.length ? segs.length - 1 : at - 1, text: at > reg ? `Game progress: ${L.sport === 'baseball' ? `extra innings, inning ${at}` : ({ PEN: 'penalties', SO: 'shootout' })[label(at - 1)] || 'overtime'}` : `Game progress: ${word} ${at} of ${reg}${pct}` };
  };

  /* ---------- chart details on hover, tap and arrow keys ----------
     A chart opts in with HP.tipChart(key, W, points) on its <svg> (points: [{ x, t }] in the drawing's units; the nearest one across is
     shown), or with data-tip="marks" when its own marks carry data-t (the nearest mark is shown). One set of listeners serves them all. */
  const tipPoints = new Map();
  HP.tipChart = (key, W, points) => { tipPoints.set(key, { W, points }); return `data-tip="${HP.esc(key)}" tabindex="0"`; };
  const tip = { box: null, svg: null, at: -1 };
  const tipHide = () => { if (tip.box) tip.box.remove(); if (tip.line) tip.line.remove(); tip.box = tip.line = tip.svg = null; tip.at = -1; };
  /** Every place in the chart that has details, as [{ x, y, t }] in window pixels (y is null when only x matters). */
  function tipSpots(svg) {
    if (svg.dataset.tip === 'marks') return [...svg.querySelectorAll('[data-t]')].map((m) => { const r = m.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: m.dataset.t }; });
    const c = tipPoints.get(svg.dataset.tip), m = c && svg.getScreenCTM();
    return m ? c.points.map((p) => ({ x: m.e + p.x * m.a, y: null, t: p.t })) : [];
  }
  function tipShow(svg, spots, i) {
    const s = spots[i]; if (!s) { tipHide(); return; }
    if (tip.svg === svg && tip.at === i && tip.box.isConnected) return;
    const r = svg.getBoundingClientRect(), host = svg.parentElement;
    if (tip.svg !== svg || !tip.box || !tip.box.isConnected) {
      tipHide();
      host.classList.add('tip-host');
      tip.box = document.createElement('div'); tip.box.className = 'chart-tip'; tip.box.setAttribute('role', 'status');
      tip.line = document.createElement('i'); tip.line.className = 'chart-at';
      host.append(tip.line, tip.box);
    }
    const h = host.getBoundingClientRect(), round = s.y != null;
    tip.svg = svg; tip.at = i;
    tip.line.classList.toggle('dot', round);
    tip.line.style.left = `${s.x - h.left}px`; tip.line.style.top = `${(round ? s.y : r.top) - h.top}px`; tip.line.style.height = round ? '' : `${r.height}px`;
    tip.box.replaceChildren(...s.t.split('\n').map((line, n) => { const el = document.createElement(n ? 'span' : 'b'); el.textContent = line; return el; }));
    const w = tip.box.offsetWidth, tall = tip.box.offsetHeight, y = round ? s.y : r.top, roof = (svg.closest('.card') || host).getBoundingClientRect().top + 4; // a card hides what sticks out of it
    tip.box.style.left = `${Math.max(0, Math.min(h.width - w, s.x - h.left - w / 2))}px`;
    const above = y - tall - 8;
    tip.box.style.top = `${(above >= roof ? above : round ? y + 12 : roof) - h.top}px`;
  }
  function tipNear(svg, e) {
    const spots = tipSpots(svg); let best = -1, gap = Infinity;
    spots.forEach((s, i) => { const d = Math.hypot(s.x - e.clientX, s.y == null ? 0 : s.y - e.clientY); if (d <= gap) { gap = d; best = i; } }); // of two at one spot (a touchdown and its extra point), the later
    tipShow(svg, spots, spots[best] && spots[best].y != null && gap > 24 ? -1 : best); // a map answers only near a mark
  }
  const tipOf = (e) => (e.target instanceof Element ? e.target.closest('svg[data-tip]') : null);
  ['pointermove', 'pointerdown'].forEach((type) => document.addEventListener(type, (e) => { const svg = tipOf(e); if (svg) tipNear(svg, e); else if (tip.svg && (type === 'pointerdown' || e.pointerType === 'mouse')) tipHide(); }, { passive: true }));
  // A live page is redrawn under the reader: the page puts focus back on the chart at once, and the details reopen at the same place.
  document.addEventListener('focusout', (e) => { const was = e.target; if (was === tip.svg) setTimeout(() => { if (tip.svg === was) tipHide(); }, 0); });
  document.addEventListener('focusin', (e) => { const svg = tipOf(e); if (svg && tip.svg && !tip.svg.isConnected && tip.at >= 0 && svg.dataset.tip === tip.svg.dataset.tip) tipShow(svg, tipSpots(svg), tip.at); });
  document.addEventListener('keydown', (e) => {
    const svg = tipOf(e); if (!svg || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && tip.box && tip.box.isConnected) { e.preventDefault(); e.stopImmediatePropagation(); tipHide(); return; } // the first Escape puts the details away, the next closes the page
    const spots = tipSpots(svg), n = spots.length, step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!n || (!step && e.key !== 'Home' && e.key !== 'End')) return;
    e.preventDefault();
    const now = tip.svg === svg ? tip.at : step > 0 ? -1 : n;
    tipShow(svg, spots, e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : Math.max(0, Math.min(n - 1, now + step)));
  }, true);

  /** A rough chance that an unblocked hockey shot is a goal, from where it was taken (x, y in rink feet, the goal at x 89, as the shot maps use).
      A logistic fit on distance and angle alone, over about 12,000 shots from 149 NHL games in December 2026 (log loss 0.253 against 0.270 for the plain average):
        logit = -0.965 - 0.0397 * distance(ft) - 0.0147 * angle(degrees off the straight line to the net).
      It knows nothing of rebounds, screens, passes or the shooter, so it is an estimate of shot quality, not anyone's published expected-goals model. */
  HP.shotXg = (x, y) => {
    const dx = 89 - x, dist = Math.hypot(dx, y), ang = dx <= 0 ? 90 : Math.atan2(Math.abs(y), dx) * 180 / Math.PI;
    return 1 / (1 + Math.exp(-(-0.965 - 0.0397 * dist - 0.0147 * ang)));
  };

})(window.HP);
