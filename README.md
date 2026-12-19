# HomePlate

A customizable sports dashboard for your browser's home page or new tab. NHL first; built so more leagues can plug in.

## Use it
- **Open it:** double-click `index.html`. No server, no install.
- **Home page:** set your browser's home/startup page to the file's address (e.g. `file:///C:/Users/<you>/Desktop/HomePlate/index.html`).
- **New tab (optional):** Chrome/Edge → `chrome://extensions` → turn on Developer mode → *Load unpacked* → pick this folder. The manifest asks for **no permissions**.

## Privacy
No sign-up, no tracking, no cookies. Settings and favorites live in your browser's localStorage. Export/import them from Customize → Your data.

## Data
ESPN's public JSON feeds (no key). The official NHL API (api-web.nhle.com) blocks requests from web pages, so it can't be used directly.

## Files
- `js/util.js` – helpers, caching, fetch
- `js/core.js` – league registry, settings, favorites, themes
- `js/leagues/nhl.js` – NHL adapter (normalized games, standings, rosters, players, news)
- `js/app.js` – UI widgets, settings drawer, picker
- `css/style.css` – layout and themes (CSS variables)

## Tests
Needs Node 20 or newer.

```
npm install
npx playwright install chromium   # once
npm test                          # unit + end-to-end
```

- `npm run test:unit` – [Vitest](https://vitest.dev) + jsdom tests for helpers, settings, favorites, themes and the NHL adapter (`tests/unit/`).
- `npm run test:e2e` – [Playwright](https://playwright.dev) journeys in a real browser (`tests/e2e/`): first load, date strip, game details, favorite teams and players, themes and settings, spoiler-free mode, widgets, export/import/reset, ESPN outages, live refresh, other time zones, and opening from `file://`.
- `npm run test:e2e:ui` – the same, in Playwright's step-through UI.
- `npm run serve` – serve the app at http://localhost:4173.

No test touches the network. `tests/fixtures/espn.mjs` is a fake ESPN feed frozen at 8:30 PM Eastern on Jan 15 2026 (a live game, an upcoming one, a final, a postponed one). Every end-to-end test also fails if the page contacts any host other than ESPN or throws an uncaught error. GitHub Actions runs everything on each push and pull request.

When you add a league, add its teams and games to the fixture and a few lines to `tests/unit/` and `tests/e2e/`; leagues without fixtures get empty data, so existing tests keep passing.

## Adding a league
Copy `js/leagues/nhl.js`, change the endpoints and team list, call `HP.registerLeague({...})` with the same methods, and add a `<script>` tag in `index.html`.
