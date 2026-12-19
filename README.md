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
- `js/app.js` – UI widgets, settings drawer, picker
- `css/style.css` – layout and themes (CSS variables)
- `tools/build-teams.mjs` – regenerates `js/data/teams.js`

## Updating teams
Run `node tools/build-teams.mjs` (Node 18+) when teams move, join a conference, or a league expands.

## Adding a league
Add it to `LEAGUES` in `tools/build-teams.mjs` and in `js/leagues/espn.js`, then rerun the build script.
