# HomePlate

A customizable sports dashboard for your browser's home page or new tab. Follow teams and players across the NFL, NBA, MLB, NHL, WNBA, MLS, college football, and men's and women's college basketball.

## Use it
- **Open it:** double-click `index.html`. No server, no install.
- **Home page:** set your browser's home/startup page to the file's address (e.g. `file:///C:/Users/<you>/Desktop/HomePlate/index.html`).
- **New tab (optional):** Chrome/Edge → `chrome://extensions` → turn on Developer mode → *Load unpacked* → pick this folder. The manifest asks for **no permissions**.

## Features
- **My Teams** tab with every favorite across leagues, plus a tab per league (choose which in Customize).
- Live scores that refresh every 30 seconds, line scores, scoring summaries, leaders, TV listings and betting lines.
- College rankings, a Top 25 filter, and conference standings.
- Team schedules, standings by division, conference or league, followed players' season stats, and team news.
- 10 themes (including one built from your main team's colors), custom accent color, density, corners, fonts, spoiler-free mode, and widgets you can hide or reorder.

## Privacy
No sign-up, no tracking, no cookies. Settings and favorites live in your browser's localStorage. Export/import them from Customize → Your data.

## Data
ESPN's public JSON feeds (no key). The official league APIs block requests from web pages, so they can't be used directly.

## Files
- `js/util.js` – helpers, caching, fetch
- `js/core.js` – league registry, settings, favorites, themes
- `js/data/teams.js` – team names, colors, logos and groups for every league (generated)
- `js/leagues/espn.js` – one adapter for every league (games, standings, rosters, players, news)
- `js/icons.js` – icons (inline SVG)
- `vendor/sortable.min.js` – SortableJS 1.15.7, for drag-and-drop layout editing
- `js/app.js` – UI widgets, settings drawer, picker
- `css/style.css` – layout and themes (CSS variables)
- `tools/build-teams.mjs` – regenerates `js/data/teams.js`

## Updating teams
Run `node tools/build-teams.mjs` (Node 18+) when teams move, join a conference, or a league expands.

## Tests
Needs Node 20 or newer.

```
npm install
npx playwright install chromium   # once
npm test                          # unit + end-to-end
```

- `npm run test:unit` – [Vitest](https://vitest.dev) + jsdom tests for helpers, settings, favorites, themes and the league adapters (`tests/unit/`).
- `npm run test:e2e` – [Playwright](https://playwright.dev) journeys in a real browser (`tests/e2e/`): first load, league tabs, college rankings and Top 25, the date strip, game details and line scores, favorite teams and players across leagues, themes and settings, spoiler-free mode, widgets, export/import/reset, ESPN outages, live refresh, other time zones, and opening from `file://`.
- `npm run test:e2e:ui` – the same, in Playwright's step-through UI.
- `npm run serve` – serve the app at http://localhost:4173.

No test touches the network. `tests/fixtures/espn.mjs` is a fake ESPN feed frozen at 8:30 PM Eastern on Jan 15 2026, with NHL, NBA and men's college basketball games (live, upcoming, final, postponed, ranked and unranked). Every end-to-end test also fails if the page contacts any host other than ESPN or throws an uncaught error. GitHub Actions runs everything on each push and pull request.

Leagues without fixture data get empty feeds, so adding a league doesn't break existing tests. To test one, add it to `WORLD` in the fixture.

## Adding a league
Add it to `LEAGUES` in `tools/build-teams.mjs` and in `js/leagues/espn.js`, then rerun the build script.

## Credits
Sport icons are from [Material Symbols](https://github.com/google/material-design-icons) by Google, bundled in `js/icons.js` (no requests to Google). Licensed under the Apache License 2.0; see `licenses/MATERIAL-SYMBOLS-LICENSE.txt`.

Drag and drop uses [SortableJS](https://github.com/SortableJS/Sortable) (MIT), bundled in `vendor/`; see `licenses/SORTABLEJS-LICENSE.txt`.
