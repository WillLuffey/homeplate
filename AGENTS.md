# Guide for AI coding agents

This file is for AI agents and automated tools working in this repository. Humans should start with [README.md](README.md) and [CONTRIBUTING.md](.github/CONTRIBUTING.md). The same rules apply to everyone.

HomePlate is a static sports dashboard (no build step for the app, no framework, no backend) served at <https://homeplate.page> from Cloudflare Workers. It reads ESPN's public JSON feeds directly from the browser and keeps everything in `localStorage`.

## Rules that are easy to miss

Read these before your first commit.

1. **Squash merges.** Pull requests are squash-merged, so the PR title becomes the commit message on `main`: write it as a plain sentence ("Add a live smoke test"), no prefixes, no PR number (GitHub adds it). Don't merge a pull request unless the maintainer has asked you to.
2. **Check your change for bugs and security problems before opening a pull request**, and before pushing more code to an open one. The entire test suite must pass; [Commands](#commands) says what to run yourself, and CI runs what applies to your change on the pull request. Report any issues still open in the PR description, except a security problem already on `main`: report that privately, as [SECURITY.md](.github/SECURITY.md) says.
3. **No tracking and no third-party requests.** The page may contact only ESPN (`site.api.espn.com`, `site.web.api.espn.com`) for data, ESPN's image hosts for logos and photos, plus Open-Meteo (`api.open-meteo.com`, `geocoding-api.open-meteo.com`) for the optional Weather widget, only once someone has added that widget and typed a city (never geolocation), and for the opt-in "Weather at the venue" setting (`venueWeather`, off by default), which sends only an upcoming outdoor game's venue city, and the news feeds listed in [docs/news-sources.md](docs/news-sources.md) (today `www.cbssports.com`, each opt-in, with a switch in Customize, plus that publisher's image host `sportshub.cbsistatic.com` for the lead picture). The Teams page matches teams on the device, and the Players page and the header's search (`js/search.js`, unless players are filtered out of it) ask ESPN's search feed for players as the name is typed (after a pause, three letters or more), with no other host. The optional Web search widget makes no request at all: pressing Search navigates the browser to the chosen engine's results page (the list is `HP.SEARCH_ENGINES` in `js/core.js`), and the page never fetches from or embeds those sites. No analytics, no fonts or scripts from a CDN, no error reporting, no cookies, no embedded widgets, no new permissions in `manifest.json`. See [docs/privacy.md](docs/privacy.md). Tests fail on any other host, and the Content-Security-Policy in `index.html` blocks them. Do not loosen either to make a change work.
   3b. **MLB's Stats API is the one extra baseball host.** `statsapi.mlb.com` (free, keyless, CORS open) is contacted only for the opt-in MLB WAR leaders widget (`war`, once it has been added) and for the spray chart on a baseball game page, which waits for a press of "Load spray chart" and says what it will ask first. Requests name a season, a date or a game number and carry nothing about the visitor. Code is in `js/mlb.js`; tests answer it from `tests/fixtures/mlb.mjs`. It is the only host added to `connect-src` beyond rule 3.
4. **Cloudflare Web Analytics stays off.** It injects a script and a beacon request. It is disabled in the Cloudflare dashboard and must stay that way. See [docs/operations.md](docs/operations.md).
5. **Never** skip, disable or loosen a test to get green, force-push someone else's branch, or push to `main`.

## Layout of the repository

In `site/` (the website):

- `index.html`: the page shell, with the CSP as a `<meta>` tag; no inline scripts
- `js/util.js`: helpers, `HP.cache`, `HP.fetchJSON`, `HP.safeUrl`
- `js/weather.js`, `js/f1.js`, `js/mlb.js`: Weather widget, Formula 1 tab, MLB WAR leaders and spray charts (load in that order after `util.js`, before `core.js`)
- `js/events.js`: the golf, tennis, UFC and NASCAR tabs, loaded by `app.js` when one is opened or one of their widgets is on the page
- `js/tables.js`: sortable stats tables (`table[data-sort]`, `HP.tables.enhance`); loads after `util.js`
- `js/core.js`: leagues, settings and sanitizer, favorites, themes, layouts, share codes
- `js/app.js`: widgets, tabs, settings drawer, team picker, edit mode
- `js/detail.js`: game, team and player pages and their hash routes (`#/team/nhl/29`)
- `js/leagues/espn.js`: one adapter factory; each league is a small config at the bottom
- `js/data/teams.js`: team data, **generated** by `tools/build-teams.mjs`
- `js/transfer.js`: moving a setup to another device with a link or QR code
- `js/search.js`: the search over every sport, team and player, opened from the header or with `/`
- `js/install.js`: install-as-app offer and home page steps
- `js/news-sources.js`: opt-in RSS news (`docs/news-sources.md`)
- `js/alerts.js`: opt-in game alerts
- `js/celebrate.js`: scoring celebrations and hockey power play notes
- `js/fx-teams.js`: each team's own celebration art (pictures in `img/fx/`); `js/fx-nfl.js`, `js/fx-nba.js`, `js/fx-mlb.js`, and `js/fx-mls.js` add those leagues, with what they share in `js/fx-kit.js`; `js/fx-ncaa.js` lists the colleges that have art and holds what they share, and each school is a file in `js/fx-ncaa/` named by its ESPN team id
- `js/icons.js`: inline SVG icons
- `css/style.css`: layout and themes (CSS variables)
- `css/fonts/*.css`: clock fonts, **generated** by `tools/build-fonts.mjs` from `tools/fonts/`
- `vendor/`: bundled SortableJS and qrcode-generator (draws the setup QR code)
- `sw.js`: service worker, stamped by `tools/build-site.mjs`
- `site.webmanifest`: web app manifest; `manifest.json`: unpacked Chromium new-tab extension (never published)
- `_headers`, `_redirects`: Cloudflare response headers and redirects
- `img/`, `robots.txt`, `sitemap.xml`: images and search engine files

Elsewhere:

- `tools/`: site build, SEO league pages, generators, dev server, coverage gates, screenshots
- `tests/`: `unit/`, `e2e/`, `component/` (with visual), `contract/`, `migration/`, `espn/`, `live/`, `coverage/`, `fixtures/`, `reporters/`
- `config/`: Playwright, Vitest and Lighthouse configs, used by the `npm run` scripts
- `docs/`: `architecture.md`, `operations.md` (CI and deploys), `privacy.md`, `disclaimer.md`, `roadmap.md`, `features.md`, `install.md`, `news-sources.md`, `set-as-home-page-firefox.md`, `screenshots/` (`npm run screenshots` after visual changes)
- `.github/`: workflows, templates, contributing, conduct and security files
- `wrangler.jsonc`: Cloudflare deploy config

The website is all in `site/`; paths in this file such as `js/app.js` or `sw.js` are inside it. `LICENSE` and `licenses/` stay at the root and are published with it.

Everything hangs off one global, `window.HP`. There are no ES modules and no bundler, on purpose: the page must also work when `index.html` is opened from `file://` and when loaded as a browser extension's new-tab page. Scripts load in order from `index.html` (all `defer`red), so a new file needs a `<script defer>` tag there. Code that is not needed to draw the dashboard loads afterwards instead: `js/detail.js`, `js/search.js`, `js/alerts.js`, `js/celebrate.js`, `js/fx-*.js` and `vendor/sortable.min.js` are added by `js/app.js` via `HP.loadScript`, and the clock fonts (`css/fonts/*.css`) via `HP.loadFont`; the scripts and the first five fonts are listed in `LATER_ASSETS` in `tools/build-site.mjs` so the service worker downloads them up front, and it keeps each other font the first time it is used (and the CSP is `script-src 'self'`, so no inline scripts).

Read [docs/architecture.md](docs/architecture.md) before changing data fetching, settings or layout.

## Commands

Node 22.22.2 or newer, or 24.15 or newer on Node 24 (CI uses 22).

```
npm ci
npx playwright install chromium   # once
npm run lint           # ESLint (bug-catching rules)
npm run format:check   # Prettier (config, workflows and JSON only)
npm run test:unit      # Vitest + jsdom
npm run test:e2e       # Playwright against tests/fixtures/espn.mjs (no network)
npm run test:mutation  # do the unit tests notice broken code? (a few modules; about 15 minutes)
npm run test:site      # builds _site/ and runs the first-visit journey against it
npm test               # unit + e2e
npm run test:coverage  # unit + e2e with coverage, then the gates (the whole suite: see below)
npm run test:espn      # real ESPN and other feeds through the app's code (needs network)
npm run test:visual    # widget and page pictures vs. baselines made on CI (see docs/operations.md)
npm run record:espn    # re-record the ESPN responses the contract tests replay
npm run serve          # http://localhost:4173
```

Before a pull request, run `npm run lint`, `npm run format:check`, `npm run test:unit`, `npm run test:site` and the browser tests for what you changed. Don't run the whole browser suite (`npm test` or `npm run test:e2e`): it takes several minutes, and CI runs all of it on every pull request. Pick the specs that cover your change, for example `npx playwright test -c config/playwright.config.mjs tests/e2e/layout.spec.mjs tests/e2e/layouts.spec.mjs`. Add `tests/component/widgets.spec.mjs` for a widget change and `tests/migration/boot.spec.mjs` for a saved-settings change.

When a test fails, re-run only that test while you fix it (`npx vitest run -c config/vitest.config.mjs tests/unit/core.test.mjs`, `npx playwright test -c config/playwright.config.mjs tests/e2e/layout.spec.mjs -g "name"`).

## Conventions

- `npm run lint` must pass (CI runs it first). Prettier only covers config, workflows and JSON; the app, tests and tools keep their compact hand-written style, so don't reformat them.
- Plain browser JavaScript in an IIFE `(function (HP) { 'use strict'; ... })(window.HP)`. Don't add dependencies without discussing it first.
- Escape every string from a feed or from settings before it goes into HTML (`HP.esc`). Links from feeds go through `HP.safeUrl` (https only); links a user types go through `HP.linkUrl`.
- Anything read from `localStorage` or an imported file is untrusted. New settings need a default in `core.js`, a check in `sanitize()`, and a test.
- Persisted cache keys carry a version prefix (`hp:c3:`). Bump it when a cached value changes shape.
- UI changes need to work with keyboard, in all themes (axe checks run per theme in the e2e tests), at phone width, and with `file://`.
- Add or update tests with the change. Keep `docs/features.md` in step with features, and `README.md` with its highlights.
- **Before every pull request, go through each test category and decide whether the change needs a test added or updated:** unit, end-to-end, component (and visual baselines), contract, migration, real ESPN feeds (`tests/espn/`), live smoke and the site build. Put them in the same pull request, and do the same for code added to an open one. CI's coverage gates (`config/coverage.json`) are a floor, not the answer to that question.
- **Don't lower a number in `config/coverage.json` to get green.** Add the missing tests; raising a number as coverage grows is welcome.
- Generated files (`js/data/teams.js`, `css/fonts/*.css`) are regenerated with their tool, never edited by hand.
- Keep the docs honest: if you change behavior described in `AGENTS.md`, `.github/CONTRIBUTING.md`, `docs/privacy.md`, `.github/SECURITY.md` or `docs/`, update them in the same pull request.

## Gotchas

- **Formula 1 is opt-in.** It has no widget, and the F1 tab (`HP.f1.tab`, a `special` entry in `HP.leagues`, registered last by `js/leagues/espn.js`) is not in the default `leagues`, so a fresh install asks for no F1 data. Code that loops over leagues for ESPN data must skip `special` ones. Tests answer it from `tests/fixtures/f1.mjs`.
- **Venue weather is opt-in** (`venueWeather`, default off): `HP.weather.atVenue` runs only on a game page for an upcoming outdoor game (football, baseball, soccer) and never with the visitor's own location.
- **Weather is opt-in.** `weather` is in `HP.WIDGETS` (so Add widget offers it) but never in the default layout, and a fresh install makes no Open-Meteo request. Keep it that way. The free Open-Meteo tier is non-commercial and needs the attribution (CC BY 4.0) that the widget and the footer show; see [docs/privacy.md](docs/privacy.md). Tests answer Open-Meteo from `tests/fixtures/openmeteo.mjs`.
- **A new dashboard's layout and look** are `NEW_LAYOUT` (My Sports), `SPORT_LAYOUT` (each sport tab's own, given once by `sanitize()` and tracked in `seededTabs`), `HP.NEW_LOOK` and `HP.NEW_HEIGHTS` in `js/core.js` (also what Reset layout gives); saved dashboards are never changed. Keep personal values and anything opt-in out of them.
- **Web search is not in the default layout** (it is added from Add widget). It only builds a link-style address and navigates, so it needs no CSP change and no new host in `connect-src`. Keep it that way, and keep new engines https with the words in one `{q}` place. Tests answer engine pages from a stub.
- **ESPN refuses headless browsers**, so tests never call it. `tests/e2e/fixtures.mjs` routes ESPN requests to a fake feed frozen at 8:30 PM Eastern on Jan 15 2026 and fails the test if the page contacts any other host or throws.
- **The live smoke test also uses the fake ESPN feed** (it tests the deployed files, headers and rendering, not ESPN).
- **ESPN's `/teams` endpoint has no CORS header**, which is why team data is generated and bundled.
- **Workflow security:** `live-smoke.yml` runs on `check_run`, which GitHub always runs from `main`, so a pull request cannot change what runs with its permissions. It only tests hosts matching `homeplate.page` or this project's preview domain. Keep both properties when editing it.
- **Service worker.** `sw.js` caches only the site's own files. `build-site.mjs` stamps it with a hash of every file in its asset list and every clock font, so a published file change is a new worker and cache. Never make it touch ESPN requests, and keep it served with `Cache-Control: no-cache` (see `_headers`). The `sw.js` in the repository is unstamped and does nothing.
- **League pages.** `tools/league-pages.mjs` builds `_site/nfl.html` and friends from `index.html` by replacing its title, description, canonical address, heading and "About" text, so a change to those tags there must keep them replaceable (the build fails if not). The links under "About" in `index.html` must list the same leagues.
- The `_site/` build copies an explicit list of files (`SITE_FILES` in `tools/build-site.mjs`). A new file or folder directly in `site/` must be added there, or it will work locally and 404 in production.

## Pull requests

- Fill in the [pull request template](.github/PULL_REQUEST_TEMPLATE.md). Describe what changed and why, how you tested it, and anything touching privacy or security.
- **Keep related changes together.** Put them in one pull request rather than several small ones. Before opening a new one, look at the open PRs: if one already covers that area and is still yours to change, add to it.
- **No chains.** Branch from the latest `main`. Don't build a branch on top of another unmerged branch: with squash merges, every merge below forces each branch above to merge `main` again. If one change needs another, put both in the same PR.
- **Merge `main` into a branch only when it really conflicts** (or needs something new on `main`). The repository does not require branches to be up to date, and every push runs all of CI again.
- **One sentence per line** in the long paragraphs and list items of `README.md` and `docs/features.md` (indent the following lines so they stay in the item), so two PRs adding to the same item don't collide.
- CI must pass: Tests, and the Live smoke test on the Cloudflare preview. Documentation-only pull requests skip the browser jobs automatically. If CI shows a flaky-test warning, fix that test.
