/* HomePlate: news from publishers other than ESPN.

   A source is listed here only when it publishes a public RSS feed, answers cross-origin requests from a web page (CORS),
   and its robots.txt allows the feed. HomePlate reads only each item's headline, link, date and the story's lead picture (hotlinked from CBS's image host, never copied), shows the publisher's name
   on every story, and links out to the publisher. It never copies article text and never sends cookies.

   Every source has a switch in Settings (keys such as `newsCbs`); other publishers are off until the user turns them on. See docs/news-sources.md for how each
   source was checked and which ones were turned down.                                                                    */
(function (HP) {
  'use strict';

  const MIN = 60 * 1000;

  /** Each source: a settings key, its name for attribution, and the feed to read for each league tab. */
  const SOURCES = [
    {
      id: 'cbs', key: 'newsCbs', defaultOn: false, name: 'CBS Sports', home: 'https://www.cbssports.com/', host: /(^|\.)cbssports\.com$/,
      feed: (lg) => { const p = ({
        nfl: 'nfl/', nba: 'nba/', mlb: 'mlb/', nhl: 'nhl/', ncaaf: 'college-football/', ncaam: 'college-basketball/', ncaaw: 'college-basketball/',
        wnba: 'wnba/', mls: 'soccer/', epl: 'soccer/', laliga: 'soccer/', bundesliga: 'soccer/', seriea: 'soccer/', ligue1: 'soccer/', ucl: 'soccer/', nwsl: 'soccer/', ligamx: 'soccer/', eredivisie: 'soccer/', uel: 'soccer/', efl: 'soccer/', wc: 'soccer/', arg: 'soccer/', por: 'soccer/', lib: 'soccer/',
      })[lg]; return p ? 'https://www.cbssports.com/rss/headlines/' + p : ''; }, // a league CBS has no feed for gets nothing
    },
  ];
  HP.NEWS_SOURCES = SOURCES.map((s) => ({ id: s.id, key: s.key, name: s.name, home: s.home }));

  /** The story's picture: an https image enclosure on the publisher's image host, else nothing. */
  const IMAGE_HOST = /^sportshub\.cbsistatic\.com$/;
  function feedImage(it) {
    const e = [...it.getElementsByTagName('enclosure')].find((n) => /^image\//i.test(n.getAttribute('type') || ''));
    const u = e ? HP.safeUrl((e.getAttribute('url') || '').trim()) : '';
    try { return u && IMAGE_HOST.test(new URL(u).hostname) ? u : ''; } catch (err) { return ''; }
  }

  /** A feed's headline, link and date, nothing else. Returns [] when the text is not a feed. */
  HP.parseFeed = (text, host) => {
    let doc;
    try { doc = new DOMParser().parseFromString(String(text), 'text/xml'); } catch (e) { return []; }
    if (!doc || doc.getElementsByTagName('parsererror').length) return [];
    const val = (el, tag) => { const n = el.getElementsByTagName(tag)[0]; return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; };
    const seen = new Set(), maxT = Date.now() + 3600e3;
    return [...doc.getElementsByTagName('item')].slice(0, 40).map((it) => {
      let url = HP.safeUrl(val(it, 'link'));
      try { if (url && !host.test(new URL(url).hostname)) url = ''; } catch (e) { url = ''; } // a story must link to the publisher itself
      if (!url || seen.has(url)) return null;
      seen.add(url);
      const t = new Date(val(it, 'pubDate')).getTime();
      return { id: val(it, 'guid') || url, headline: val(it, 'title').slice(0, 220), url, published: Number.isFinite(t) ? new Date(Math.min(t, maxT)).toISOString() : '', image: feedImage(it) };
    }).filter((a) => a && a.url && a.headline && a.published);
  };

  function fetchText(url, timeoutMs = 15000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    return fetch(url, { signal: ctrl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.text(); })
      .finally(() => clearTimeout(timer));
  }

  /** Is this source switched on? Other publishers are opt-in: nothing is requested from one until the user turns it on. */
  HP.newsSourceOn = (id) => { const s = SOURCES.find((x) => x.id === id); return !!s && HP.settings.get()[s.key] === true; };

  /** Headlines from one outside source for one league tab: [{ id, headline, url, published, league, kind, source }]. */
  HP.externalNews = (id, lg, run) => {
    const s = SOURCES.find((x) => x.id === id);
    if (!s || !HP.newsSourceOn(id)) return Promise.resolve([]);
    const url = s.feed(lg);
    if (!url) return Promise.resolve([]);
    return HP.cache.wrap(`ext:${id}:news2:${url}`, 10 * MIN, async () => HP.parseFeed(await fetchText(url), s.host).map((a) => ({
      id: `${id}:${a.id}`, headline: a.headline, url: a.url, published: a.published, description: '', image: a.image, kind: 'story', teamId: '', source: s.name,
    })), undefined, run).then((items) => items.map((a) => Object.assign({}, a, { league: lg })));
  };
})(window.HP);
