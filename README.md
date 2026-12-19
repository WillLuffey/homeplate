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

## Adding a league
Copy `js/leagues/nhl.js`, change the endpoints and team list, call `HP.registerLeague({...})` with the same methods, and add a `<script>` tag in `index.html`.
