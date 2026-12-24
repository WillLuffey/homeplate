# HomePlate

<img src="site/img/logo.png" alt="HomePlate: The Sports Homepage" width="240">

A free, highly customizable sports dashboard for your browser's home page or new tab, made for sports fans and data nerds alike.
Keep up with your favorite teams across all the major sports.
Follow teams and players across the NFL, NBA, MLB, NHL, WNBA, MLS, NWSL, Liga MX, the Eredivisie, the Premier League, La Liga, Bundesliga, Serie A, Ligue 1, the Champions League, Europa League, EFL Championship, Liga Profesional, Liga Portugal, Copa Libertadores, the World Cup, college football, and men's and women's college basketball.

## Screenshots
Pictures use sample data from the test feed, so scores and news are made up.

<img src="docs/screenshots/dashboard-midnight.png" alt="HomePlate on the Midnight theme: scoreboard clock, greeting and the day's games" width="100%">

| Daylight theme | Team Colors theme on a league tab | Phone |
| --- | --- | --- |
| <img src="docs/screenshots/dashboard-daylight.png" alt="HomePlate on the Daylight theme"> | <img src="docs/screenshots/nhl-tab-team-colors.png" alt="The NHL tab on the Team Colors theme"> | <img src="docs/screenshots/phone.png" alt="HomePlate at phone width on the Violet Night theme" width="200"> |

## Use it
- **Online:** open [homeplate.page](https://homeplate.page), then set it as your browser's home page or startup page (steps below).
- **Install as an app:** on <https://homeplate.page>, Chrome, Edge and Brave offer to install HomePlate (the install icon in the address bar, or the Install button in Customize when the browser offers it); on Safari use *Add to Dock* (Mac) or *Add to Home Screen* (iPhone and iPad).
  It is the same page in its own window, with the same offline file cache.
  Customize → *Home page & app* has the install button and step-by-step help for making HomePlate your home page in your browser.
  Nothing is collected, and no permission is asked for.
- **Offline copy:** download this repository (Code → Download ZIP), unzip it and double-click `site/index.html`.
  No server, no install.
  To use it as your home page, set it to the file's address (e.g. `file:///C:/Users/<you>/Desktop/HomePlate/site/index.html`).
- **New tab extension (optional, Chrome, Edge and Brave):** go to `chrome://extensions` (`edge://extensions` in Edge, `brave://extensions` in Brave), turn on Developer mode, choose *Load unpacked* and pick the `site` folder inside the unzipped folder (the one with `manifest.json`).
  Every new tab then opens HomePlate.
  The manifest asks for **no permissions**.
  It isn't in any extension store and it is loaded from that folder, so keep the folder, and download a new copy to update it.
  The extension page can't use the service worker, so there is no offline file cache there; saved scores still show right away.
  Firefox and Safari aren't supported for the extension; use the home page steps instead.

### Set it as your home page
- **Chrome:** Settings → On startup → *Open a specific page or set of pages* → add `https://homeplate.page`.
  For the Home button, Settings → Appearance → *Show home button* → enter the address.
  Chrome has no setting for the new tab page without the extension.
- **Brave:** Settings → Get started → *On startup* → *Open a specific page or set of pages*.
  For new tabs, Settings → New Tab Page → *New Tab Page shows* → *Homepage*, and set the home page address under Appearance → *Show home button*.
- **Edge:** Settings → Start, home, and new tabs → *Open these pages* → add the address.
- **Firefox:** Settings → Home → *Homepage and new windows* → *Custom URLs* → paste the address. Firefox can only put its own page on new tabs.
- **Safari:** Settings → General → *Homepage*, and set *New windows open with* and *New tabs open with* to *Homepage*.

For a longer Firefox walkthrough, including what it can't do for new tabs, see [Set HomePlate as your home page in Firefox](docs/set-as-home-page-firefox.md).

Menu names move around between browser versions; if you can't find one, search the browser's settings for "home page" or "startup".

## Features
- Keyboard: `[` and `]` move to the previous and next tab (not while typing in a field).
- **My Teams** tab with every favorite across leagues, plus a tab per league (choose which in Customize).
  Each tab has its own address you can bookmark or set as your home page, such as `homeplate.page/nhl` (the bare address opens the tab you used last; in the extension and from a file the address ends in `#nhl` instead).
  Each favorite team's card ends with a form strip: its last ten results as lettered W, L and T pips (also on the team page; hidden in spoiler-free mode).
- Live scores that refresh every 30 seconds, line scores, scoring summaries, leaders, TV listings and betting lines.
- College rankings, a Top 25 filter, and conference standings.
- Team schedules, standings by division, conference or league (teams in a playoff spot get a dot and a line under the last one, from ESPN's own playoff seeds for the NFL, NBA, MLB and NHL, which already apply every tiebreaker, or from its playoff notes where it gives them; hockey shows points percentage, P%, points earned out of points available; a Sort by menu orders the table by any number column, and My players can sort by name or team, each with a Reset button, and the choice stays on this device), followed players' season stats, and team news.
  The News card has a filter: on a sport's tab it covers that sport's news and your teams in it (or just one of them), and on My Teams it covers all your teams, every followed league's own headlines, one sport, or one team.
  In the card's options you can show only articles or only videos, and mix league headlines in with your teams' stories.
  Stories say which team they're about when several are shown.
  News also comes from CBS Sports' public RSS feeds (headline, link, date and lead picture only, the publisher named on every story); each source has a switch under Settings > News sources (CBS Sports is opt-in, off until you turn it on).
  Betting promotions are left out, a soccer tab keeps only the CBS stories whose headline names that league or one of its clubs, and college basketball stories are split between the men's and women's tabs.
- 18 themes (including a high-contrast one and one built from your main team's colors), custom accent color, density, corners, fonts and spoiler-free mode.
  While a game for one of your teams is live, the browser tab's title shows its score, for the teams of the tab you're on (off in settings, and not used in spoiler-free mode), so you can follow it from another tab.
- A new dashboard starts with a full-width clock, Greeting beside Web search, My teams and then Games; the logo at the top left goes back to My teams.
- A layout you arrange on the page: press the rearrange button, then drag widgets between columns, make one full width, hide it, or open its options.
  *Add widget* puts a widget across the top or the bottom of the page.
  Most widgets can be duplicated, and each copy keeps its own settings (two countdowns for two teams, say).
  A card's title can be turned off in its options.
  Drag a widget's bottom edge to change its height: it snaps level with the widgets beside it, and the team schedule shows as many games as fit.
  The page is made of sections, and each section can have one column, wide + narrow, narrow + wide, two equal or three equal columns.
  Arrow keys on a widget's handle move it too.
  A section can have several rows that all use the columns picked in its header (Add a row), and a widget can be removed from the page from its edit bar.
  Widgets always fill the width of their column.
  Greeting, Clock and Countdown can have their text aligned left, center or right, and those three plus Quick links and Upcoming can sit at the top or bottom of their row.
- Quick sport filters: when My Teams covers several sports, Games and My Teams each get a chip per sport to switch one off, and Games opens on *Favorites* on My Teams (*All* on a sport's tab).
  On *Favorites*, a *Live elsewhere* button also lists games that are live now, whoever is playing.
  Teams with nothing scheduled share one compact list at the bottom of My Teams instead of a card each, and on a phone the clock is short, team names wrap, and the league tabs fade at the edge while more wait off-screen.
- Widgets: Greeting (hundreds of lines that follow the time of day, season, your teams and live games, plus a few easter eggs; on My teams it names the live or soonest game of any team you follow, within the sports shown; sport-specific lines only appear on a matching tab or for sports you follow, and recent lines are not repeated), Clock (eight styles), My teams, Games, Team schedule, Standings, My players, News (with *Show more news*), Countdown, Upcoming, Watch tonight (the best games on now and later today: your teams, ranked matchups, close finishes; never uses the score in spoiler-free mode), Yesterday's scores (last night's finals for your teams (every sport you follow on My teams, one sport on its tab); hides scores and wins in spoiler-free mode; not in the default layout), Rankings (college polls), League leaders (the top 10 of each stat, 5 a page with Prev and Next on the card; full screen has *Show more players* for the whole league in most stats; *Full stats table* opens every column), Quick links and a month Calendar (your teams' game days marked; pick a day to jump the Games widget to it), added from *Add widget*.
  Older saves keep their greeting: it moves into the layout once.
  Teams and Players, after the sports in the header, are full pages of their own.
  Teams lists every league's teams by conference or division, and Players lists a team's roster by position.
  Their search boxes (press `/` to jump to one) find any team by name, city or school, or a player by name, as you type (a small typo is forgiven; for player names, after the first few letters).
  A result opens its page, and the star on its card follows it.
  Player names are looked up at ESPN while you type them.
  Web search takes you straight to the results page of Google, DuckDuckGo, Bing, Brave, Ecosia, Startpage, Kagi or ESPN: pick an engine for one search from the menu, which opens over the widgets below, or set a default (kept on this device).
  HomePlate makes no request and nothing is sent until you press Search.
- Full-width **game, team and player pages**: click a game card, a team name or a player anywhere on the dashboard.
  While a game is on, its card shows what is happening: football possession, down and distance and timeouts left, a baseball diamond with the count and outs, the hockey power play and its time left, the last score and where the win probability stands.
  A game page has the line score, team stats, leaders, scoring, a scoring timeline of the score margin, a win probability line for basketball, football and baseball, shot maps for hockey and basketball, a shot quality estimate for hockey (from ESPN's charted shot spots), ESPN's recap of a finished game, a live play by play (newest first, all plays or only scoring ones), hockey and soccer goals in order with the scorer's count for the game and a link to ESPN's clip once it posts one, three stars, a link to ESPN's highlight video for finished games and the full box score; a team page has its standings, schedule and results, team stats with league ranks, leaders, roster, news and recent transactions; a player page has bio, next game, league ranks, season stats, splits (home and away, wins and losses and the like), a game log, the career season by season, past teams and awards.
  While a game is on, its card also shows how much has been played, with a block for each quarter, period, half or inning and for overtime.
  Point at a graph, tap it or use the arrow keys on it to read the numbers at that moment: win probability, scoring timeline, shot maps, the baseball spray chart and the Formula 1 points race.
  Every sport but soccer also has a full stat table (`#/stats/mlb/batting`): every player ESPN lists, 50 a page, sorted by any column, opened from League leaders or a player's League ranks.
  Hockey goalies have their own tab, and football tabs list only the players who belong there.
  Long lists on a team page start folded: the first four leader categories, and on a phone the roster.
  Soccer has no team stats, transactions or splits, college teams have no transactions, and college basketball teams have no team stats.
  Soccer and baseball game pages show the starting lineups once ESPN posts them (soccer drawn by formation, baseball as batting orders).
  Teams that have clinched a playoff place or been eliminated carry ESPN's mark in the standings, bowl games are named on their page, and between seasons My Teams says when a team's season ended.
  On a phone with more than three teams, My Teams has a Cards and Compact list switch on the page.
  A game page shows both teams' last 10 results in a row at the foot of its game card, a page's breadcrumb ends with its team, player or matchup, and its sport returns to the Teams or Players page it was opened from.
  The arrows beside the Games week strip move a week at a time.
  Before a game starts its page shows each team's last five games where ESPN has them (hidden in spoiler-free mode), and ESPN's win prediction for football and basketball.
  Injuries from ESPN show on team and player pages and on games not yet finished, and NFL and NBA player pages show this season's salary (ESPN has no current contract figures for other leagues).
  Teams, players and games link to each other, each page is a raised sheet on a darker backdrop with a breadcrumb (Dashboard › League › the pages you came through, by name › this page; a phone shows only the nearest of them, and a player opened by its own address shows its team), a Back button and a close button (Escape and a click on the backdrop beside it close it too; choosing a league in the header leaves the page), and each page has its own address (`#/team/nhl/29`) you can bookmark.
  Opened from the Teams or Players page, the breadcrumb starts there instead, and names your search when you were looking at its results.
  Spoiler-free mode hides scores here too.
- **Game alerts** (off until you switch them on in Customize): while HomePlate is open in a tab, a message on the page when a game for one of your teams starts, ends (with the score) or changes leader, and the same in the tab title when the tab is in the background.
  Browser notifications are a separate switch, and the browser's permission prompt appears only when you turn it on.
  Alerts use the scoreboard the page already reads, need auto-refresh, store nothing, and never show a score or a lead change in spoiler-free mode.
- **Since your last visit:** after six hours or more away, My Teams lists your teams' finals since you last looked (up to two weeks back), until you dismiss it. It uses the schedules the page already reads; Settings → Scores turns it off.
- **Spoiler-free by team:** besides the switch for everything, *Hide scores* next to a team in Customize hides just that team's scores, record, standings numbers, alerts, celebrations and its own news stories. League headlines and season stats can still mention it.
- **League tabs:** put in-season sports first and arrange the tabs by hand (Customize → Header). On a wide screen the *More* button lists every tab.
- **Games list:** two games to a row on a wide card, and each league's heading folds its games away.
- **Match device** theme: Daylight while your device is in light mode, Midnight while it is in dark mode.
- A game still to come has **Add to calendar**, which saves that one game as an .ics file.
- **Stream delay:** hold scores, alerts and celebrations back 10 seconds to 3 minutes (Customize → Scores), so they don't get ahead of your stream. My Teams, the score lists and celebrations change together; a game page can be up to half a minute behind them. Standings, records and headlines are not delayed, a first visit shows the latest scores, and a game page you open holds its score until the delay has passed.
- Scores on the page and goal celebrations update together: whichever reads a new score first brings the other with it.
- **Scoring celebrations:** while the page is open, goals, touchdowns, runs and wins in your teams' leagues and on the current tab play an animation: full screen with confetti for your teams, a small banner without it for others, and a quiet one when an opponent scores on your team.
  Blue Jackets goals fire a cannon.
  There is no sound.
  Hockey goals are marked when they come on a power play or shorthanded, and games with your teams show a note when a power play or penalty kill starts (read from ESPN's play by play, so it can trail the broadcast).
  Basketball celebrates wins and late lead changes, not every basket.
  In spoiler-free mode only a game whose score you revealed plays, the animation holds still with reduced motion, and Customize → Celebrations turns it off, limits it to your teams and previews each one.
- **Formula 1** (optional): switch on the F1 tab in Customize (or open `/f1`) for a page with the next race weekend, championship bars for drivers and constructors and the last race with places gained since qualifying, and a points race chart (running points of the top eight drivers, round by round).
  Session times are in your time zone.
  Everything comes from ESPN's public feeds, and nothing is requested until you open the tab.
- **MLB extras** (optional, from MLB's own Stats API): an *MLB WAR leaders* widget (Add widget) with the season's top ten hitters or pitchers by wins above replacement, and a spray chart on baseball game pages that loads only when you press its button.
- **Schedule export and playoff math:** Settings → Your data → Download schedule (.ics) saves the upcoming games of the teams you follow as a calendar file (made in the browser, nothing is sent).
  On a conference table for the NFL, NBA, MLB and NHL, Standings adds magic and elimination numbers for the playoff line, worked out from the table already on the page (a guide that ignores tiebreakers and divisions).
- **Playoff brackets:** pick *Playoff bracket* in the NFL or college football standings menu.
  The college one shows the 12-team College Football Playoff round by round, with seeds, scores and each bowl's name, once the field is announced.
  For the NFL:
  Until the field is set it shows the first round ESPN's current seeds would make; after that, each round's games with seeds and scores, refreshed while Auto-refresh is on.
- **Full screen widgets** (the expand button on Standings, My players, News, Upcoming, Rankings, Leaders, Tonight and Yesterday): the widget opens large in a panel over the blurred page, under the header, which helps most on a phone.
  Standings gets the whole team names and extra columns (goals or points for and against, home, away, last ten) with the team pinned while the table scrolls sideways.
  ✕, Esc, the browser's Back button or a click outside the panel closes it, and so does using the header.
  Nothing new is requested: it reads the same feeds the card does.
- **Scoreboard mode** (the arrows button in the header): today's games for the current tab as big tiles in full screen, live games first and your teams' games before the rest, refreshed every 30 seconds while Auto-refresh is on (with it off, the board updates when you open it or return to the tab).
  Scores stay hidden in spoiler-free mode.
  Press Esc to leave.
  It uses the browser's standard full-screen feature, which needs no permission.
- TV and streaming names link to each network's official watch page.
  While a game is live, ESPN+ links to ESPN's page for that game, which links to its stream.
- A first visit opens a skippable "Welcome" step to pick teams (one league at a time in full, with tabs to switch and teams under their divisions or conferences, plus a search by team, city or school across every league).
  Nothing is asked of the browser, no location, and no team is followed until you pick one, so skipping follows none.
  Settings > Teams > Browse all teams opens it again.
- Opens instantly: each widget shows the scores, standings and news this browser saved last time, marked *Updating…* (dimmed, with live indicators stopped) until fresh data arrives, so old scores never pass for live.
  If ESPN can't be reached, saved data stays up and says how old it is, carries no Live mark, and is asked for again within seconds (while auto-refresh is on).
  Opening a game, team or player link loads that page first and the dashboard after it.
  Widgets with nothing saved yet, such as on a first visit, show loading placeholders.
  On homeplate.page, a small service worker also keeps the page's own files in the browser, so it opens before the network answers.

## Privacy
No sign-up, no tracking, no cookies.
Settings, favorites and the last data each widget showed live in your browser's localStorage.
The service worker (`sw.js`) only stores HomePlate's own files (page, styles, scripts, icons) in the browser's cache; it never handles ESPN's feeds or images and sends nothing anywhere.
Export/import them from Customize → Your data.

## Data
ESPN's public JSON feeds (no key). The official league APIs block requests from web pages, so they can't be used directly.

HomePlate is an independent project, not affiliated with or endorsed by ESPN or any sports league, conference or team.
Team names, logos and player photos belong to their owners, and ESPN's feeds are unofficial and can change or stop at any time, so scores may be late or wrong.
Read the full [disclaimer](docs/disclaimer.md), and [docs/privacy.md](docs/privacy.md) for what's stored and contacted.

## Files
The website is in `site/`; paths mentioned elsewhere without it, such as `js/app.js`, are inside that folder.

- `site/index.html` – the page, with its Content-Security-Policy as a `<meta>` tag
- `site/js/util.js` – helpers, caching, fetch
- `site/js/f1.js` – Formula 1 calendar, standings and last race from ESPN, for the optional tab
- `site/js/mlb.js` – optional MLB WAR leaders and baseball game spray charts from MLB's Stats API
- `site/js/weather.js` – Open-Meteo city search and forecast for the optional Weather widget, and the opt-in forecast at a game's venue
- `site/js/core.js` – league registry, settings, favorites, themes, layouts
- `site/js/data/teams.js` – team names, colors, logos and groups for every league (generated)
- `site/js/news-sources.js` – news from outside publishers (RSS), with Settings switches; see `docs/news-sources.md`
- `site/js/leagues/espn.js` – one adapter for every league (games, standings, rosters, players, news)
- `site/js/icons.js` – icons (inline SVG)
- `site/vendor/sortable.min.js` – SortableJS 1.15.7, for drag-and-drop layout editing (loaded after the dashboard draws, like `js/detail.js`, `js/alerts.js`, `js/celebrate.js` and `css/fonts/*.css`; see `LATER_ASSETS` in `tools/build-site.mjs`)
- `site/js/app.js` – UI widgets, settings drawer, picker
- `site/js/detail.js` – the full-width game, team and player pages and their `#/kind/league/id` routes
- `site/js/alerts.js` – opt-in game alerts for your teams
- `site/js/celebrate.js` – scoring celebrations and hockey power play notes
- `site/css/style.css` – layout and themes (CSS variables)
- `site/css/fonts/*.css` – the clock fonts, one stylesheet each, inlined (generated by `tools/build-fonts.mjs` from `tools/fonts/`)
- `site/_redirects` – Cloudflare redirect rules (`/nhl/` → `/nhl`)
- `site/sw.js` – the service worker that keeps the page's own files for instant and offline loads (hosted site only; stamped with a version and file list by `tools/build-site.mjs`)
- `site/site.webmanifest` – the installable web app manifest (name, icons, standalone window); published with the site
- `site/js/install.js` – the install offer, browser detection and home page steps shown in Customize
- `site/manifest.json` – the optional new tab extension (Chromium browsers); never published to the site
- `site/_headers`, `wrangler.jsonc` – Cloudflare response headers and deploy settings
- `site/img/` – the logo (`logo.png`), header mark, favicons, extension icons and the social preview image (`og-image.png`)
- `site/robots.txt`, `site/sitemap.xml` – for search engines; the site build adds a page per major league (`/nfl`, `/nhl` and so on, with its own title and description) and lists those in the built sitemap (`tools/league-pages.mjs`)
- `tools/` – `build-teams.mjs` (regenerates `js/data/teams.js`), `build-fonts.mjs` (regenerates `css/fonts/*.css`), `screenshots.mjs` (retakes `docs/screenshots/`), `build-site.mjs` (copies the files the web page needs into `_site/` for hosting), `record-espn.mjs` (re-records the ESPN responses the contract tests replay), `league-pages.mjs` (the per-league pages for search engines), `serve.mjs` (local server, with its path rules in `serve-path.mjs`), `test-site.mjs` (`npm run test:site`), `lighthouse-summary.mjs` (Lighthouse results for the run summary), `strip-attribution.mjs` (removes Claude's attribution lines from the top and bottom of pull requests, issues and comments, run by CI), `lighthouse/` (Lighthouse CI's own `package.json` and lockfile)
- `tests/` – `unit/`, `e2e/`, `component/`, `contract/`, `migration/`, `espn/`, `live/` and `fixtures/` (`espn.mjs`, `openmeteo.mjs`, `f1.mjs` and `mlb.mjs`) and `reporters/` (the CI run summary and flaky-test list); see Tests below
- `config/` – Playwright, Vitest and Lighthouse configs, run through the `npm run` scripts
- `.github/` – CI workflows, issue and pull request templates, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`
- `docs/` – `architecture.md`, `operations.md`, `privacy.md`, `disclaimer.md`, `roadmap.md`, `news-sources.md`, `set-as-home-page-firefox.md`, and `screenshots/` (the pictures in this README)
- `AGENTS.md` – notes for AI coding agents (`CLAUDE.md` points to it)

## Updating teams
Run `node tools/build-teams.mjs` (Node 20+) when teams move, join a conference, or a league expands.

## Tests
Needs Node 20 or newer.

```
npm install
npx playwright install chromium   # once
npm test                          # unit + end-to-end
```

- `tests/e2e/follow-ups.spec.mjs` covers first-visit picks kept on Escape, folding and two-column Games, the Match device theme, tab order, one-game calendar, since your last visit and spoiler-free by team.
- `tests/e2e/bracket.spec.mjs` covers the NFL playoff bracket (projected and real, spoiler-free, a feed failure), the College Football Playoff bracket, the header's Teams and Players links and short team names on a phone.
- `tests/e2e/stale.spec.mjs` covers saved copies after a failed update, loading a linked page first and the My Teams style switch on a phone.
- `tests/e2e/live-details.spec.mjs` covers the live details on the game card.
- `tests/e2e/crumbs-and-form.spec.mjs` covers the breadcrumb (the path through team, player and game pages, and the sport from the Teams page) and both sides' last 10 on a game page.
- `tests/unit/season-fixes.test.mjs` covers saved-copy wording, stat values and the regular-season leaders.
- `tests/e2e/preview.spec.mjs` covers the starting lineups, the win prediction and the last five games, including what spoiler-free mode holds back.
- `tests/e2e/game-progress.spec.mjs` covers the game card's progress bar and games on a neutral site.
- `tests/e2e/resize.spec.mjs` covers changing a widget's height in edit mode.
- `tests/e2e/duplicate.spec.mjs` covers duplicating widgets, their separate settings and hiding a title.
- `tests/e2e/welcome.spec.mjs` covers the first-visit team picker (skip, pick, search, Escape, accessibility, never shown to returning visitors).
- `npm run test:unit` – [Vitest](https://vitest.dev) + jsdom tests for helpers, settings, favorites, themes (including the contrast of each new theme's colors), the league adapters, Formula 1, MLB extras, Weather, game alerts, dev-server paths, the site build and CSP parity, the search engine and link preview tags, the calendar export, the playoff math, what counts as a score for the celebrations, the per-league search pages, and the attribution cleanup (`tests/unit/`).
- `npm run test:e2e` – [Playwright](https://playwright.dev) journeys in a real browser (`tests/e2e/`): first load, league tabs, college rankings and Top 25, the date strip and calendar, game details and line scores (also when the page code is still loading), favorite teams and players across leagues, themes and settings, scoreboard mode, full screen widgets, spoiler-free mode, the live score in the tab title, scoring celebrations, widgets, export/import/reset, ESPN outages, live refresh, other time zones, where-to-watch links, and opening from `file://`, the logo link back to My Teams and what a new dashboard starts with.
  Along the way, [axe](https://github.com/dequelabs/axe-core) checks each key screen for accessibility problems (WCAG 2.2 AA): the dashboard in every theme, an open game, settings, edit mode, the Add widget menu and the team picker.
- `npm run test:e2e:ui` – the same, in Playwright's step-through UI.
- `npm run test:site` – builds the published copy in `_site/` and runs the first-visit journey and the service worker test against it, so what's tested is what's published.
- `SMOKE_URL=https://homeplate.page npm run test:live` – a short smoke test of a deployed copy (`tests/live/`).
  It checks that every file loads, the security headers are there and don't block anything, scores and standings render, and the page shows no errors.
  ESPN's API refuses headless browsers, so ESPN's feeds come from the fake feed below.
- `npm run test:espn` – checks today's real ESPN feeds through the app's league code (`tests/espn/`): games, standings columns, news, schedules, rosters, rankings, and that our pro team lists match ESPN's.
  Needs the network.
- `npm run test:e2e` also runs the **component tests** (`tests/component/widgets.spec.mjs`): each dashboard widget on its own, in a light and a dark theme, when it is loading, empty, failing and showing very long text (checked for overflow at phone width and with axe), and the **migration boot tests** (`tests/migration/boot.spec.mjs`): settings saved by older versions open in a real page.
- `npm run test:unit` also runs the **contract tests** (`tests/contract/`): real ESPN responses recorded for every league (`npm run record:espn`) are replayed through the league adapters, and `shapes.mjs` lists the fields each feed must have, so an ESPN format change fails with the name of the field.
  The daily feed check uses the same list on live feeds.
  It also runs the **migration tests** (`tests/migration/`): saved settings from every earlier version, per-tab layouts, saved layouts and HP1 share codes still load.
- `npm run test:visual` – pictures of each widget state compared with baselines (`tests/component/__screenshots__/`).
  Baselines are made on GitHub's runner, not locally: see [docs/operations.md](docs/operations.md#visual-baselines).
- `npm run serve` – serve the app at http://localhost:4173.

Apart from the live smoke test and `test:espn`, no test touches the network.
`tests/fixtures/espn.mjs` is a fake ESPN feed frozen at 8:30 PM Eastern on Jan 15 2026, with NHL, NBA and men's college basketball games (live, upcoming, final, postponed, ranked and unranked).
Every end-to-end test also fails if the page contacts any host outside the documented allowlist (ESPN, plus opt-in Open-Meteo, CBS Sports and MLB Stats API) or throws an uncaught error.
GitHub Actions runs the tests on each push and pull request, plus cross-browser runs (Firefox, WebKit, an iPhone and an Android phone), Lighthouse budgets and, for changes that affect how the page looks, the visual check.
The live smoke test runs on its own (`.github/workflows/live-smoke.yml`): against each pull request's Cloudflare preview once it's built, and against homeplate.page after each deploy from `main`.
Its result shows on the commit as "Live smoke test", and you can also run it by hand from the Actions tab.
The ESPN feed check runs daily (`.github/workflows/espn-feeds.yml`), and on pull requests that change the league code or team lists.

Leagues without fixture data get empty feeds, so adding a league doesn't break existing tests. To test one, add it to `WORLD` in the fixture.

## Deploying
[homeplate.page](https://homeplate.page) is served by Cloudflare Workers (static files only, no server code), connected to this repo.
On every push to `main`, Cloudflare runs `npm run build:site`, which copies only the page's own files from `site/` (and the license files) into `_site/` (`index.html`, generated per-league pages such as `nfl.html`, `site.webmanifest`, `sw.js`, `favicon.ico`, `robots.txt`, `sitemap.xml`, `css/`, `js/`, `img/`, `vendor/`, `licenses/`, `LICENSE`, `_redirects` and the `_headers` response headers), then `npx wrangler deploy` publishes them using `wrangler.jsonc`.
Tests and tooling are never published.
The build also stamps `_site/sw.js` with a hash of every file the page loads, so each deploy that changes a file gets a new service worker and cache.
A browser picks up a deploy on the next load after it notices the new `sw.js` (served with `Cache-Control: no-cache`); it downloads the whole new set before switching, so a page never mixes files from two deploys, and old caches are deleted.
GitHub Actions runs the tests on the same push, including `npm run test:site` against that exact build.

## Adding a league
See [CONTRIBUTING.md](.github/CONTRIBUTING.md#adding-a-league) for the steps.

## Contributing
Contributions are welcome: bug reports, fixes, new leagues, themes and widgets.
Start with [CONTRIBUTING.md](.github/CONTRIBUTING.md), look for issues labeled [good first issue](https://github.com/willluffey/homeplate/labels/good%20first%20issue) or [help wanted](https://github.com/willluffey/homeplate/labels/help%20wanted), and see the [roadmap](docs/roadmap.md) for where the project is headed.
Everyone taking part follows the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
Please keep to the project's privacy rules: no tracking, no accounts, and only the hosts documented in [docs/privacy.md](docs/privacy.md) (ESPN plus opt-in Open-Meteo, CBS Sports and MLB Stats API).

## More
- [CONTRIBUTING.md](.github/CONTRIBUTING.md): set up, test, open a pull request, add a league
- [docs/roadmap.md](docs/roadmap.md) and [docs/disclaimer.md](docs/disclaimer.md)
- [CODE_OF_CONDUCT.md](.github/CODE_OF_CONDUCT.md)
- [docs/architecture.md](docs/architecture.md): how the data, cache, settings and layout work
- [docs/operations.md](docs/operations.md): deploys, rollback, Cloudflare settings and the daily checks
- [docs/privacy.md](docs/privacy.md) and [SECURITY.md](.github/SECURITY.md)
- [AGENTS.md](AGENTS.md): notes for AI coding agents

## Credits
Sport icons are from [Material Symbols](https://github.com/google/material-design-icons) by Google, bundled in `js/icons.js` (no requests to Google).
Licensed under the Apache License 2.0; see `licenses/MATERIAL-SYMBOLS-LICENSE.txt`.

Clock fonts are bundled from [Fontsource](https://fontsource.org) and the [DSEG](https://www.keshikan.net/fonts-e.html) project, all under the SIL Open Font License 1.1: Bebas Neue, Big Shoulders Display, DSEG7 Classic, Orbitron and Playfair Display (see `licenses/FONT-*.txt`).
They're inlined in `css/fonts/*.css` because Chrome won't load font files from a page opened with `file://`.

Search engine logos in the Web search widget are from [Simple Icons](https://simpleicons.org) (CC0), bundled in `js/icons.js`; Bing and ESPN are plain marks drawn here.
The logos stay their owners' trademarks; see `licenses/SEARCH-ICONS.txt`.

Drag and drop uses [SortableJS](https://github.com/SortableJS/Sortable) (MIT), bundled in `vendor/`; see `licenses/SORTABLEJS-LICENSE.txt`.

## Support HomePlate
HomePlate is free.
If you'd like to chip in, you can [buy HomePlate a coffee](https://buymeacoffee.com/homeplate).
The same link is in Customize → About as a plain link: no embedded widget and no third-party requests.

## License
[MIT](LICENSE).
Bundled fonts, icons and SortableJS keep their own licenses; see `licenses/`.
The license covers the code, not ESPN's data or any team's name or logo; see the [disclaimer](docs/disclaimer.md).
