# Architecture

HomePlate is a static page. There is no server code, no database and no build step for the app: the files in the repository are the files that run. The only build is `tools/build-site.mjs`, which copies the page's files into `_site/` for hosting.

## Why no modules or bundler

The page has to work three ways: from <https://homeplate.page>, opened from disk as `file://` (browsers block ES modules and font files there), and as a browser extension's new-tab page (strict CSP, no inline scripts). As an extension (`manifest.json`, Chromium browsers only, loaded unpacked) the page is `index.html` itself, set as the new tab override; it is not published and has no permissions. The service worker is skipped there, and ESPN's feeds are fetched like on any website. So scripts are classic `<script src>` tags that share one global, `window.HP`, and load in the order listed in `index.html`:

1. `js/util.js`: helpers, cache, fetch
2. `js/core.js`: league registry, settings, favorites, themes
3. `js/data/teams.js`: bundled team data (`HP.TEAMDATA`)
4. `js/leagues/espn.js`: league adapters
5. `js/icons.js`, `js/app.js`: icons and the UI

These are `defer`red `<script>` tags in `index.html`, so the page paints before they run. Four more files load after the dashboard has drawn, added by `app.js` through `HP.loadScript` (a click on a card before they arrive loads them first and then repeats): `js/detail.js` (the full-width game, team and player pages; at once if the address is a page route), `js/alerts.js` (opt-in game alerts; only when an alert is switched on, at boot or in Customize), `vendor/sortable.min.js` (drag and drop, needed only when arranging) and `css/fonts/*.css` (the clock fonts, added when the page has loaded). They are listed in `LATER_ASSETS` in `tools/build-site.mjs`, so the service worker keeps them too.

## Data flow

```
ESPN public JSON  ->  HP.fetchJSON  ->  league adapter (normalize)  ->  HP.cache  ->  widgets in app.js
```

- **Source.** ESPN's public site feeds, with no key: `site.api.espn.com` (scoreboard, teams, schedule, standings, news, game summaries) and `site.web.api.espn.com` (players, leaders). They are undocumented and can change without notice. The official league APIs block requests from web pages, so they cannot be used. The browser is the only client; there is no proxy.
- **Weather (optional).** The Weather widget is not in the default layout; it is added from Add widget. `js/weather.js` calls Open-Meteo's geocoding API (the city the visitor typed) and forecast API (the chosen city's coordinates, rounded to two decimals), cached 15 minutes under `hp:c3:weather:<lat>,<lon>`. The chosen city lives in `settings.weather`; the °F/°C choice in `widgetPrefs['weather.unit']` (unset follows the browser language). Open-Meteo's data is CC BY 4.0 and its free tier is non-commercial; see [privacy.md](privacy.md).
- **Formula 1 (optional).** Racing has no home and away teams, so it is a widget, not a league. `js/f1.js` asks the Jolpica F1 API (`api.jolpi.ca`, Ergast format, no key, CORS open) for the season calendar, driver and team standings and the last race, reduces every answer to plain strings and numbers, and caches them for 30 minutes to 6 hours. Nothing is requested until the widget is added.
<<<<<<< HEAD
- **MLB Stats API (optional).** `js/mlb.js` asks `statsapi.mlb.com` (keyless, CORS open) for season WAR leaders (the `war` widget) and, on request, for a game's hit locations (the spray chart on a baseball game page, matched to ESPN's game by teams and start time). Nothing is requested until the widget is added or the button is pressed.
=======
- **Find (header search).** `HP.findTeams` (`js/leagues/espn.js`) matches the bundled team lists on the device; `HP.findPlayers` asks `site.web.api.espn.com/apis/common/v3/search` for players, only on an explicit Search, keeps leagues HomePlate covers (ESPN's league slug is the last part of a league's `path`) and drops ids that would not make a valid route. The box is the `#find` modal in `js/app.js`; results open the usual `#/team/…` and `#/player/…` pages.
>>>>>>> form-strips
- **Web search (optional).** The Web search widget is not in the default layout either. It makes no request: `HP.searchUrl` (`js/core.js`) builds the engine's results address from the fixed `HP.SEARCH_ENGINES` list with the words percent-encoded, and pressing Search navigates there (this tab, or a new one). The default engine and tab choice are `widgetPrefs` (`search.engine`, `search.target`), checked in `sanitize()`; the words typed are never saved.
- **Fetching.** `HP.fetchJSON` makes the request with `credentials: 'omit'` and `referrerPolicy: 'no-referrer'`, a 15 second timeout, and shares one in-flight request per URL. `HP.pool` runs many requests with limited concurrency.
- **Adapters.** `js/leagues/espn.js` has one `createLeague(cfg)` factory. A config per league (`id`, `sport`, `path`, college flags and so on) at the bottom of the file produces an object with `scoreboard`, `schedule`, `standings`, `roster`, `player`, `news`, `game`, `rankings` and `leaders`. Each normalizes ESPN's shape into the objects described at the top of the file (for example a game has `state` of `pre`, `in`, `post` or `postponed`). The UI only sees normalized objects, so a new league needs no UI change. Sport-level differences (period names, standings columns, which stats to show) live in the `SPORTS` table.
- **Team data.** ESPN's `/teams` endpoint has no CORS header, so names, colors, logos and conference or division groups are generated by `tools/build-teams.mjs` into `js/data/teams.js`. The daily ESPN feed check (`tests/espn/`) compares those lists to ESPN's.
- **Detail pages.** `js/detail.js` draws one full-width page over the dashboard (`#detail`; the dashboard is hidden, not destroyed, so scroll and widget state survive). A page is a route `{ kind: 'game'|'team'|'player', lg, id }` kept in the URL hash (`#/game/nhl/401891810`), parsed and validated by `HP.detail.parse` (known kind, known league, `[A-Za-z0-9_-]{1,24}` id). `HP.detail.open(kind, lg, id)`, `show(route)`, `hide()`, `close()` and `leave()` are the whole API (`close()` unwinds the history entries the pages made; `leave()` is for when a header tab takes over, which has its own entry), so a path-based router can call them instead of using the hash. Any element with `data-nav="kind|lg|id"` opens a page (`app.js` has a `navBtn` helper; a whole card can carry it while real links and buttons inside keep their own click). The data comes from `gameFull` (one summary feed: header, box score, leaders, scoring, every play) and `playerFull` (athlete overview plus bio) on the adapter; a team page reuses `teamSchedule`, `standings`, `roster`, `leaders` and `news`. A live game page refreshes every 30 seconds.
- **Rendering.** `js/app.js` builds HTML strings from normalized data and escapes every feed string with `HP.esc`; links from feeds pass `HP.safeUrl` (https only). Clicks are handled by delegation on `data-act` attributes. Widgets render independently (`refreshWidget(id)`), so one failing feed does not blank the page.

## Caching

`HP.cache` is a two-level cache: an in-memory map backed by `localStorage` under the prefix `hp:c3:`. Each entry is `{ t, v }`. `HP.cache.wrap(key, ttl, loader)` returns fresh data if the entry is younger than `ttl`, otherwise loads and stores it; if loading fails it falls back to the stale value, which is how the page keeps working when ESPN is unreachable. Typical lifetimes: live scoreboards 20 s (55 s for college), schedules, standings and news 10 min, rosters 6 h, rankings 1 h, league leaders 1 to 6 h, game details 15 s while live and 30 min after. If storage is full, the cache is cleared and the write retried. Bump the `hp:c3:` prefix whenever a cached value changes shape.

Live refresh runs on a 30 second timer: when a live game was seen it refreshes the live widgets every 30 s, otherwise every 5 minutes, only if auto-refresh is on and the tab is visible. Becoming visible again refreshes immediately, whatever the auto-refresh setting.

**Tab addresses.** The current tab (`settings.view`) is mirrored in the address: `/nhl` on the web, `index.html#nhl` on `file://` and in the extension (which have no server to answer `/nhl`). `app.js` reads it at boot (an address wins over the saved tab and turns the league on if it was off; a bare address keeps the saved tab), pushes a history entry when a tab is clicked, and follows back and forward. An unknown path is ignored.

**Instant load.** Each widget draws the data this browser saved last time before any network request, then refreshes in the background. Data past its time-to-live is dimmed and labelled "Updating…"; if ESPN can't be reached it stays up labelled "Saved data". Saved data older than 2 days is never shown ahead of a refresh. Skeleton placeholders appear only when a widget has nothing saved. A small service worker (`sw.js`, https only) keeps the page's own files (HTML, styles, scripts, icons) in the browser so the page opens before the network answers; it never touches ESPN feeds or images. `build-site.mjs` stamps it with a hash of every file it caches, so each deploy that changes a file is a new worker and cache; the new set is fully downloaded before it takes over and older caches are deleted.

## Settings, favorites and layout

All state is one object in `localStorage` under `hp:settings:v1`, managed by `HP.settings` in `core.js`:

- **Defaults and merge.** `DEFAULTS` lists every setting. Loading merges saved values over defaults, and older formats are migrated (for example the old flat widget list becomes sections).
- **Sanitize.** `HP.settings.sanitize()` runs at boot and after an import. It coerces every value to a known-good shape, drops unknown leagues, teams and widgets, limits lengths and counts, and validates colors and URLs. Anything new that is persisted needs a rule here.
- **Favorites.** `favorites[league] = { teams: [ids], players: [{ id, name, ... }] }`, plus `mainTeam` (`league:teamId`) which drives the Team Colors theme and home standings. Following a team in a league that has no tab adds the tab.
- **Themes.** `HP.THEMES` are CSS-variable sets selected by `data-theme` on `<html>`. Team Colors derives its palette from the main team's colors with contrast checks. Density, corner style, font and background are `data-*` attributes too.
- **Layout.** The page is a list of sections: `{ cols: '1' | '2-1' | '1-2' | '1-1' | '1-1-1', items: [[widgetId...], ...], more: [rowOfColumns, ...] }`. `items` is the first row (one array of widget ids per column) and the optional `more` holds extra rows, each with the same number of columns, so every row follows the section's column layout (a one-column section has no rows). `HP.cleanLayout` limits it to 20 sections, 6 rows each and known widget ids, each used once. `tabLayouts[viewId]` gives a tab its own layout (otherwise `layout` is used). Saved layouts (`layoutPresets`, at most 12) can be shared as text codes: `HP1.` plus base64url JSON, validated again on import. Nothing is uploaded. Per-widget placement (`<id>.align`, `<id>.valign`) lives in `widgetPrefs`, not in the layout, so it is not part of a share code; `sanitize()` drops invalid values (and the retired `<id>.float` and `<id>.fwidth`, since widgets always fill their column) and `applyPos` in `app.js` turns them into `data-align` / `data-valign` attributes that the stylesheet lays out.
- **Edit mode** uses SortableJS (bundled) plus keyboard moves on each widget's handle.
- **Export and import** move the same object as JSON; import goes through merge and sanitize.

## Hosting and headers

`_headers` sets security headers for every response. The page's own Content-Security-Policy is a `<meta>` tag in `index.html` so it also applies from `file://` and as an extension page: scripts and styles from the page itself only, connections to the two ESPN API hosts and the two Open-Meteo hosts (used only by the optional Weather widget) only, images from itself and ESPN's image hosts. Deployment is described in [operations.md](operations.md).

## Tests

| Layer      | Where                                             | Notes                                                                                                                        |
| ---------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Unit       | `tests/unit/`                                     | Vitest + jsdom, loads the real scripts via `load.mjs`                                                                        |
| End to end | `tests/e2e/`                                      | Playwright, fake ESPN feed from `tests/fixtures/espn.mjs`, frozen clock, axe checks, fails on stray hosts or uncaught errors |
| Component  | `tests/component/`                                | each widget alone (ready, loading, empty, failing, very long text) in a light and a dark theme: text, overflow, axe          |
| Visual     | `tests/component/visual.spec.mjs`                 | pictures of those widget states against baselines made on the CI runner (`npm run test:visual`)                              |
| Contract   | `tests/contract/`                                 | real ESPN responses recorded for every league, replayed through the adapters; `shapes.mjs` lists the fields each feed needs  |
| Migration  | `tests/migration/`                                | settings saved by every earlier version, per-tab layouts, saved layouts and share codes still load                           |
| Site build | `tools/test-site.mjs`, `tests/unit/site.test.mjs` | the published `_site/` folder                                                                                                |
| Real feeds | `tests/espn/`                                     | today's ESPN responses through the adapters; runs daily                                                                      |
| Live       | `tests/live/`                                     | deployed site: files, headers, rendering                                                                                     |

**Install as an app.** `site.webmanifest` (linked from `index.html`, published, and kept by the service worker) plus the service worker and the 192 and 512 pixel icons make the hosted site installable. It is separate from `manifest.json`, which is the extension manifest and is never published. `js/install.js` keeps the browser's `beforeinstallprompt` event until the visitor presses Install, detects the browser from its user agent to choose the home page steps, and does nothing from `file://` or in the extension. There is no install banner of our own (the address bar icon is enough); Customize → Home page & app has the help.
