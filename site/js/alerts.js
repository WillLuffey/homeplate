/* HomePlate: opt-in game alerts for the teams you follow.

   Off until you switch them on in Customize. While HomePlate is open in a tab, it watches the games of your
   followed teams (the same scoreboard the dashboard already reads, so no new requests to any other host) and tells
   you when a game starts, ends, or the lead changes hands. An alert shows as a message on the page; when the tab is
   in the background it also puts the alert in the tab's title until you come back. Browser notifications are a
   separate switch, and the browser's permission prompt appears only when you turn that switch on, never before.
   Nothing is sent anywhere and nothing is stored: what the last poll saw lives in memory only.

   The decisions are pure functions (gameEvents, describe) so they can be tested without a browser. */
(function (HP) {
  'use strict';
  const POLL_MS = 30000;
  const LEAD_GAP = 2 * 60 * 1000; // at most one lead-change alert per game in two minutes, so a back-and-forth doesn't flood you
  const KEYS = { start: 'alertStart', final: 'alertFinal', lead: 'alertLead' };

  /** Which side leads: 'home', 'away', or '' when tied or the score isn't known. */
  function leader(g) {
    const a = g.away.score, h = g.home.score;
    if (!Number.isFinite(a) || !Number.isFinite(h) || a === h) return '';
    return a > h ? 'away' : 'home';
  }

  /** What changed since this game was last seen. `prev` is the snapshot kept from the last poll (or undefined the first
      time a game is seen, which only records it: a game already in progress when the page opens is not "starting").
      Returns the new snapshot and the events: { type: 'start' | 'final' | 'lead', side }. */
  function gameEvents(prev, g, now = Date.now()) {
    const lead = g.state === 'in' ? leader(g) : '';
    if (!prev) return { snap: { state: g.state, lead, at: 0 }, events: [] };
    const events = [];
    const snap = { state: g.state, lead: lead || (g.state === 'in' ? prev.lead : ''), at: prev.at };
    if (prev.state === 'pre' && g.state === 'in') events.push({ type: 'start' });
    else if ((prev.state === 'in' || prev.state === 'pre') && g.state === 'post') events.push({ type: 'final', side: leader(g) || '' });
    else if (prev.state === 'in' && g.state === 'in' && lead && prev.lead && lead !== prev.lead && now - prev.at >= LEAD_GAP) {
      events.push({ type: 'lead', side: lead }); snap.at = now;
    }
    return { snap, events };
  }

  /** The words for an event: { title, body }. In spoiler-free mode nothing says who is ahead or who won, and lead changes
      are not announced at all (returns null). */
  function describe(ev, g, hide = false) {
    const match = `${g.away.short} ${HP.vsAt(g)} ${g.home.short}`;
    if (ev.type === 'start') return { title: 'Game starting', body: match };
    if (ev.type === 'final') {
      if (hide) return { title: 'Game over', body: match };
      const scored = Number.isFinite(g.away.score) && Number.isFinite(g.home.score);
      const ext = /OT|SO|AET|Pen|\/\d+/i.test(g.status || '') ? ` (${g.status.replace(/^(Final|FT)[/-]?/i, '')})` : '';
      const pens = g.away.shootoutScore != null && g.home.shootoutScore != null ? ` (${g.away.shootoutScore}–${g.home.shootoutScore} pens)` : '';
      return { title: 'Final', body: scored ? `${g.away.short} ${g.away.score}, ${g.home.short} ${g.home.score}${pens || ext}` : `${match}${pens || ext}` };
    }
    if (ev.type === 'lead') {
      if (hide) return null;
      return { title: 'Lead change', body: `${g[ev.side].short} take the lead, ${g.away.short} ${g.away.score ?? 0}, ${g.home.short} ${g.home.score ?? 0}` };
    }
    return null;
  }

  const seen = new Map(); // "league:id" -> snapshot from the last poll
  let timer = 0;

  const enabled = (s = HP.settings.get()) => Object.values(KEYS).some((k) => s[k]);

  /** Show one alert: a message on the page (the tab you are looking at), the tab title and, if you turned them on and
      allowed them, a browser notification (the tab in the background). */
  function deliver(g, text) {
    const s = HP.settings.get();
    const msg = `${text.title}: ${text.body}`;
    const open = () => { if (HP.ui && HP.ui.openGame) HP.ui.openGame(g.league, g.id); }; // loads the game page code first if it has not arrived yet
    if (!document.hidden) { if (HP.ui && HP.ui.alert) HP.ui.alert(msg, open); return; }
    if (HP.ui && HP.ui.setAlertTitle) HP.ui.setAlertTitle(`🔔 ${msg}`);
    if (s.alertBrowser && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        const n = new Notification(text.title, { body: text.body, tag: `hp:${g.league}:${g.id}`, icon: 'img/icon-192.png' });
        n.onclick = () => { try { window.focus(); } catch (e) { /* not allowed */ } open(); n.close(); };
      } catch (e) { /* some browsers only allow notifications from a service worker; the title alert still shows */ }
    }
  }

  /** The games of followed teams: today's, plus any from yesterday still in progress. */
  async function watched() {
    const lgs = Object.keys(HP.leagues).filter((id) => !HP.leagues[id].special && HP.favs.teams(id).length);
    const now = new Date();
    const lists = await Promise.all(lgs.map(async (lg) => {
      const L = HP.leagues[lg], rToday = HP.cache.run(), rLate = HP.cache.run();
      const [today, late] = await Promise.all([L.scoreboard(now, rToday).catch(() => []), L.scoreboard(HP.addDays(now, -1), rLate).catch(() => [])]);
      // A game that began yesterday and is still going, or was pre/in at the last poll (so its final is not missed).
      const going = (g) => { const st = (seen.get(`${g.league}:${g.id}`) || {}).state; return g.state === 'in' || st === 'in' || st === 'pre'; };
      return [...(rToday && rToday.fellBack ? [] : today), ...(rLate && rLate.fellBack ? [] : late.filter(going))].filter((g) => HP.favs.gameFav(lg, g));
    }));
    return lists.flat();
  }

  let polling = false;
  async function poll() {
    const s = HP.settings.get();
    if (!enabled(s) || !s.autoRefresh || polling) return; // a slow poll is not started twice
    let games;
    polling = true;
    try { games = await watched(); } catch (e) { return; } finally { polling = false; }
    const now = Date.now();
    const current = new Set(games.map((g) => `${g.league}:${g.id}`));
    seen.forEach((snap, k) => { if (snap.state === 'post' && !current.has(k)) seen.delete(k); }); // finished games that fell off the scoreboard
    games.forEach((g) => {
      const k = `${g.league}:${g.id}`;
      // A game synced, or unsynced, since the last look is read from another moment: record it, announce nothing.
      const lag = HP.sync.lag(g.league, g.id), prev = seen.get(k), moved = !!prev && (prev.lag || 0) !== lag;
      const { snap, events } = gameEvents(moved ? undefined : prev, g, now);
      snap.lag = lag; snap.ended = !!(prev && prev.ended) || snap.state === 'post';
      seen.set(k, snap);
      events.filter((ev) => !(ev.type === 'final' && prev && prev.ended)).forEach((ev) => {
        if (!HP.settings.get()[KEYS[ev.type]]) return;
        const hide = HP.hidesGame(g) && !(HP.ui && HP.ui.revealed.has(k));
        const text = describe(ev, g, hide);
        if (text) deliver(g, text);
      });
    });
  }

  /** The "Browser notifications" switch. Turning it on is the one place the browser's permission prompt can appear. */
  function setBrowser(input) {
    // The drawer may have been redrawn while the browser's prompt was open, so set whichever switch is on the page now.
    const set = (v) => { HP.settings.set({ alertBrowser: v }); input.checked = v; const live = document.querySelector('[data-act="alert-browser"]'); if (live) live.checked = v; };
    const say = (m) => { if (HP.ui && HP.ui.toast) HP.ui.toast(m); };
    if (!input.checked) { set(false); return; }
    if (typeof Notification === 'undefined') { set(false); say("This browser can't show notifications."); return; }
    if (Notification.permission === 'granted') { set(true); return; }
    if (Notification.permission === 'denied') { set(false); say('Notifications are blocked for this site in your browser settings.'); return; }
    input.checked = false; // stays off until the browser's answer
    Promise.resolve(Notification.requestPermission()).then((p) => {
      if (p === 'granted') { set(true); say('Browser notifications are on.'); } else { set(false); say('Notifications were not allowed.'); }
    }, () => set(false));
  }

  const browserOn = () => !!HP.settings.get().alertBrowser && typeof Notification !== 'undefined' && Notification.permission === 'granted';

  function start() {
    if (timer) return;
    poll(); // the first poll only records what is on
    timer = setInterval(poll, POLL_MS);
    HP.cache.onScores(() => poll()); // a score the page has just shown is announced now, not at the next look
    HP.settings.onChange(() => { if (!enabled()) seen.clear(); });
  }

  HP.alerts = { gameEvents, describe, poll, setBrowser, browserOn, start, enabled, _seen: seen };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})(window.HP);
