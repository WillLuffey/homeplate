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

  /** A link the user typed: adds https:// when missing; only http(s) allowed; '' if invalid. */
  HP.linkUrl = (u) => {
    let v = String(u == null ? '' : u).trim();
    if (!v) return '';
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

  /** Local time minus US Eastern time, in hours (e.g. +5 in London, -3 in California). */
  HP.easternOffsetDiffHours = (d) => {
    try {
      const et = new Date(new Date(d).toLocaleString('en-US', { timeZone: 'America/New_York' }));
      const local = new Date(new Date(d).toLocaleString('en-US'));
      return Math.round((local - et) / 3600e3);
    } catch (e) { return 0; }
  };

  HP.addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

  HP.sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

  HP.fmtTime = (d, h24) => new Date(d).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: !h24 });

  HP.fmtDayLabel = (d) => {
    const today = new Date();
    if (HP.sameDay(d, today)) return 'Today';
    if (HP.sameDay(d, HP.addDays(today, -1))) return 'Yesterday';
    if (HP.sameDay(d, HP.addDays(today, 1))) return 'Tomorrow';
    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  };

  HP.fmtShortDate = (d) => new Date(d).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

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
  const PREFIX = 'hp:c2:'; // bump when cached data changes shape
  try { Object.keys(localStorage).filter((k) => k.startsWith('hp:c:')).forEach((k) => localStorage.removeItem(k)); } catch (e) { /* ignore */ }
  HP.cache = {
    get(key, ttlMs) {
      const now = Date.now();
      let hit = mem.get(key);
      if (!hit) {
        try {
          const raw = localStorage.getItem(PREFIX + key);
          if (raw) { hit = JSON.parse(raw); mem.set(key, hit); }
        } catch (e) { /* ignore */ }
      }
      if (hit && now - hit.t < ttlMs) return hit.v;
      return undefined;
    },
    /** Returns a stale value regardless of age (used as an offline fallback). */
    stale(key) {
      const hit = mem.get(key);
      if (hit) return hit.v;
      try { const raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw).v : undefined; } catch (e) { return undefined; }
    },
    set(key, v, persist = true) {
      const hit = { t: Date.now(), v };
      mem.set(key, hit);
      if (!persist) return;
      try { localStorage.setItem(PREFIX + key, JSON.stringify(hit)); }
      catch (e) { HP.cache.clear(); try { localStorage.setItem(PREFIX + key, JSON.stringify(hit)); } catch (e2) { /* give up */ } }
    },
    clear() {
      mem.clear();
      try {
        Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k));
      } catch (e) { /* ignore */ }
    },
    /** Memoize an async loader. persist=false keeps it in memory only. */
    async wrap(key, ttlMs, loader, persist = true) {
      const fresh = HP.cache.get(key, ttlMs);
      if (fresh !== undefined) return fresh;
      try {
        const v = await loader();
        HP.cache.set(key, v, persist);
        return v;
      } catch (err) {
        const old = HP.cache.stale(key);
        if (old !== undefined) return old;
        throw err;
      }
    },
  };

  const inflight = new Map();
  HP.fetchJSON = (url, timeoutMs = 15000) => {
    if (inflight.has(url)) return inflight.get(url);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const p = fetch(url, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .finally(() => { clearTimeout(timer); inflight.delete(url); });
    inflight.set(url, p);
    return p;
  };

  /** Run async tasks with limited concurrency. */
  HP.pool = async (items, limit, fn) => {
    const out = new Array(items.length);
    let i = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (i < items.length) { const idx = i++; try { out[idx] = await fn(items[idx], idx); } catch (e) { out[idx] = undefined; } }
    });
    await Promise.all(workers);
    return out;
  };

  HP.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
})(window.HP);
