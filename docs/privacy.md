# Privacy and data

HomePlate has no accounts, no sign-up and no tracking.

## What is stored, and where

Only in your own browser, in `localStorage` on the device you use:

- Your settings, favorite teams and players, layouts and quick links (`hp:settings:v1`).
- A cache of recent ESPN data so the page loads quickly and works briefly offline (keys starting `hp:c3:`).
- The last few greeting lines shown, so the greeting does not repeat itself (`hp:greet-recent`).
- On https, a service worker keeps a copy of the page's own files (HTML, styles, scripts, icons) in the browser's cache storage so the page opens quickly. It never handles ESPN requests and sends nothing anywhere.

Nothing is sent to HomePlate, because HomePlate has no server for data: <https://homeplate.page> only serves the page's own files. Clearing the site's data in your browser removes everything, including the service worker's cache. You can also export, import or reset your settings from Customize → Your data. Layout share codes are text you copy yourself; they are never uploaded.

No cookies are set.

## What the page contacts

- `site.api.espn.com` and `site.web.api.espn.com`, for scores, schedules, standings, rosters, news and rankings.
- `www.cbssports.com`, for CBS Sports headlines (its public RSS feeds). Requests carry no cookies and no referrer. It is off by default and contacted only after you turn it on under Settings > News sources.
- ESPN's image hosts (`*.espncdn.com`, `espnmedia-cdn.akamaized.net`), for team logos and player photos.

Requests are made with no cookies and no referrer. Like any website you load, ESPN can see your IP address and browser details when your browser contacts it, under ESPN's own privacy policy. HomePlate cannot see or influence that.

Everything else (fonts, icons, scripts) is bundled with the page, so no other third party is contacted. Links to TV and streaming services, news stories and the support page only load if you click them.

This is enforced, not just promised:

- the page's Content-Security-Policy only allows its own files, inline styles, `data:` images and fonts, and the hosts above,
- the end-to-end tests fail if the page contacts any other host,
- hosting analytics (Cloudflare Web Analytics) is switched off.

The host, Cloudflare, handles requests for the page the way any web host does (for example, standard server logs and DDoS protection), under Cloudflare's own policies.

## Browser permissions

The optional new-tab extension (`manifest.json`, loaded unpacked in Chrome, Edge or Brave; it is not in any store) requests no permissions and contacts only the hosts listed above, because it is the same page and the same Content-Security-Policy. It has no service worker. The page does not ask for location, camera or microphone; the site's headers disable all three. It asks for notification permission only if you switch on _Browser notifications_ for game alerts in Customize, at that moment and never before. Game alerts are off by default and run entirely in the page: they use the same ESPN scoreboard the dashboard already reads, and nothing about them is stored or sent anywhere.

Installing HomePlate as an app uses the browser's own install feature. HomePlate reads only the browser's install offer and its user agent string (to show the right steps), keeps nothing but a flag that the install bar was dismissed, and sends nothing anywhere.

## Data and trademark disclaimer

HomePlate is an independent, free, open-source project. It is **not affiliated with, endorsed by, or sponsored by ESPN, The Walt Disney Company, or any sports league, conference or team**, including the NFL, NBA, MLB, NHL, WNBA, MLS and the NCAA.

Scores, schedules, standings, news, logos and player photos come from ESPN's public web feeds and belong to their respective owners. Team, league and player names and marks are used only to identify them. The feeds are undocumented and unofficial, may change or disappear without notice, and may be wrong or delayed. Don't rely on HomePlate for betting or anything where accuracy matters; check the official source.

Where betting lines are shown, they are information from the feed only. HomePlate does not take or promote bets.

## Questions

Open an issue on GitHub. For security concerns, see [SECURITY.md](../.github/SECURITY.md).
