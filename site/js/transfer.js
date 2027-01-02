/* HomePlate: move a setup (teams and settings) to another device with a link or its QR code. No account and no server:
   the settings travel in the part of the address after "#", which browsers never send to the site. */
(function (HP) {
  'use strict';

  const HOME = 'https://homeplate.page/';
  const MAX_CODE = 60000; // characters of a code that is read at all
  const MAX_JSON = 2e6; // bytes a code may unpack to
  /** The longest link drawn as a QR code: a denser one is hard to scan from a screen. */
  const MAX_QR = 2000;

  const b64 = (bytes) => { let s = ''; bytes.forEach((b) => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = (str) => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

  /** Runs bytes through a CompressionStream or DecompressionStream, giving up past `max` bytes of output. */
  async function pipe(bytes, stream, max) {
    const source = new ReadableStream({ start(c) { c.enqueue(bytes); c.close(); } });
    const reader = source.pipeThrough(stream).getReader();
    const parts = []; let size = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) { reader.cancel(); throw new Error('too big'); }
      parts.push(value);
    }
    const out = new Uint8Array(size); let at = 0;
    parts.forEach((p) => { out.set(p, at); at += p.length; });
    return out;
  }

  /** Sport tabs still as a new dashboard gives them are left out: the other device's sanitize() gives them again.
      It keeps the link short enough for a QR code. */
  function trim(s) {
    if (!Array.isArray(s.seededTabs)) return s;
    const heights = Object.entries(HP.NEW_HEIGHTS);
    s.seededTabs = s.seededTabs.filter((id) => {
      const untouched = s.tabLayouts[id]
        && JSON.stringify(s.tabLayouts[id]) === JSON.stringify(HP.cleanLayout(HP.settings.defaultLayout(id)))
        && heights.every(([w, v]) => s.widgetPrefs[`${w}.height:${id}`] === v);
      if (!untouched) return true;
      delete s.tabLayouts[id];
      heights.forEach(([w]) => { delete s.widgetPrefs[`${w}.height:${id}`]; });
      return false;
    });
    return s;
  }

  /** "HPS1." + the settings, compressed; "HPS0." without, in a browser that can't compress. */
  async function code() {
    const s = trim(JSON.parse(HP.settings.export()));
    delete s.alertBrowser; // notification permission belongs to each device
    const bytes = new TextEncoder().encode(JSON.stringify(s));
    if (bytes.length > MAX_JSON) throw new Error('too big'); // the other device would not unpack it
    let packed = '';
    try { packed = `HPS1.${b64(await pipe(bytes, new CompressionStream('deflate-raw'), MAX_JSON))}`; } catch (e) { /* this browser can't compress */ }
    const out = packed || `HPS0.${b64(bytes)}`;
    if (out.length > MAX_CODE) throw new Error('too big'); // the other device would not read it
    return out;
  }

  /** The address to open on the other device. Off the web (a file, the extension) it points at homeplate.page. */
  const link = (c, loc = location) => `${/^https?:$/.test(loc.protocol) ? new URL('./', loc.href).href : HOME}#setup=${c}`; // './': the folder served from, without a tab's name

  /** Whether an address's "#" part carries a setup. */
  const isSetupHash = (hash) => /^#setup=/.test(hash);

  /** Whether this browser can't unpack a link that is otherwise fine. */
  const tooOld = (text) => {
    if (!/HPS1\./.test(String(text || ''))) return false;
    try { new DecompressionStream('deflate-raw'); return false; } catch (e) { return true; } // missing, or without this format
  };

  /** The settings in a link or code, or null if it holds none. Nothing is applied here. */
  async function read(text) {
    const raw = String(text || '').replace(/\s+/g, '');
    const m = /(?:^|#setup=)HPS([01])\.([A-Za-z0-9_-]+)$/.exec(raw);
    if (!m || m[2].length > MAX_CODE) return null;
    try {
      let bytes = unb64(m[2]);
      if (m[1] === '1') bytes = await pipe(bytes, new DecompressionStream('deflate-raw'), MAX_JSON);
      const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
      const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
      return obj(o) && obj(o.favorites) && Array.isArray(o.layout) ? o : null;
    } catch (e) { return null; }
  }

  /** What a setup holds, to show before it replaces anything: { teams: [names], players, links: [{ name, host }],
      optIns: [features it switches on that `mine`, this device's settings, doesn't have],
      search: [search engines it sets that `mine` doesn't use] }. */
  function summary(o, mine = HP.settings.get()) {
    const teams = []; let players = 0;
    Object.values(HP.leagues).forEach((L) => {
      const f = Object.prototype.hasOwnProperty.call(o.favorites, L.id) ? o.favorites[L.id] : null;
      if (!f) return;
      const ids = (Array.isArray(f.teams) ? f.teams : []).filter((id) => typeof id === 'string' || typeof id === 'number').map(String); // as sanitize() reads them
      new Set(ids).forEach((id) => { const t = L.teamById(id); if (t) teams.push(t.name); });
      players += Array.isArray(f.players) ? f.players.length : 0;
    });
    const links = [];
    (Array.isArray(o.links) ? o.links : []).forEach((l) => {
      const url = l && typeof l.url === 'string' ? HP.linkUrl(l.url) : '';
      if (!url || url.length > 2000 || links.length >= 24) return; // the same links sanitize() keeps
      const host = new URL(url).hostname;
      const name = HP.linkName(l.name);
      links.push({ name: name || host, host });
    });
    // Each of these asks another site for data, so a link must say when it brings one along.
    const hasWar = (s) => /"war(~\d+)?"/.test(JSON.stringify([s.layout, s.tabLayouts]));
    const optIns = [
      ['CBS Sports news', (s) => s.newsCbs === true],
      ['weather at the venue', (s) => s.venueWeather === true],
      ['MLB WAR leaders', hasWar],
    ].filter(([, on]) => on(o) && !on(mine)).map(([name]) => name);
    // A different city counts too: it is what Open-Meteo would be asked about.
    const city = (s) => (s.weather ? JSON.stringify([s.weather.lat, s.weather.lon]) : '');
    const hasWeather = (s) => /"weather(~\d+)?"/.test(JSON.stringify([s.layout, s.tabLayouts])); // a city alone asks nothing
    if (city(o) && (city(o) !== city(mine) || (hasWeather(o) && !hasWeather(mine)))) optIns.push('weather for the city in this setup');
    // The search box sends what is typed to its engine, so a different one is said too.
    const engines = (s) => Object.entries(s.widgetPrefs && typeof s.widgetPrefs === 'object' ? s.widgetPrefs : {}).filter(([k, v]) => /^search(~\d+)?\.engine$/.test(k) && HP.searchEngine(v));
    const had = new Set(engines(mine).map(([, v]) => v));
    const search = [...new Set(engines(o).map(([, v]) => v).filter((v) => !had.has(v)))].map((v) => HP.searchEngine(v).name);
    // Spoiler-free switched off, for everything or for some teams, would show scores with no warning.
    const spoiled = (mine.hideScores === true && o.hideScores !== true)
      || (o.hideScores !== true && HP.spoilerKeys(mine.spoilerTeams).some((k) => !HP.spoilerKeys(o.spoilerTeams).includes(k)));
    return { teams, players, links, optIns, search, spoilers: spoiled };
  }

  /** The link as an SVG QR code (black on white in every theme, so cameras can read it), or '' when it is too long. */
  function qrSvg(text, make = window.qrcode) {
    if (text.length > MAX_QR) return '';
    const qr = make(0, 'L');
    qr.addData(text, 'Byte');
    qr.make();
    const n = qr.getModuleCount(), q = 4; // q: the quiet border scanners need
    let d = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
    const size = n + q * 2;
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="QR code with your setup link" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
  }

  HP.transfer = { code, link, read, tooOld, summary, qrSvg, isSetupHash, MAX_QR };
})(window.HP);
