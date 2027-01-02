# Privacy and data

HomePlate has no accounts, no sign-up and no tracking.

## What is stored, and where

Only in your own browser on the device you use, in `localStorage` unless noted:

- Your settings, favorite teams and players, layouts, quick links and, if you add the optional Weather widget, the city you picked: its name, region and coordinates rounded to two decimals, and, if you choose them in the Web search widget, your default search engine and whether results open in a new tab (`hp:settings:v1`). The words you search for are never stored.
- A cache of recent ESPN data (and, when enabled, opt-in Open-Meteo, CBS Sports or MLB Stats API responses) so the page loads quickly and works briefly offline (keys starting `hp:c3:`). Switching off `venueWeather` or `newsCbs`, or removing the Weather city, prunes those cached entries.
- For a game you synced to your stream, how far behind you are and when each of its plays happened (`hp:sync`). It is removed by **Back to live**, by **Reset everything**, or the next time the page is open more than 12 hours later.
- The last few greeting lines shown, so the greeting does not repeat itself (`hp:greet-recent`).
- A random number and a count of page loads, so the greeting changes from one load to the next (`hp:seed` and `hp:loads`, in `sessionStorage`, which the browser clears when the tab closes).
- When the page was last looked at, so My Sports can list your teams' finals since your last visit (`hp:visit`, two times and nothing else). **Reset everything** removes it.
- After you follow your first player on the Players page, a note to add My players the next time the dashboard is shown, removed once that is done (`hp:add-players`).
- From your first visit until you follow a team or dismiss it, a note to show the "Pick your teams" strip (`hp:onboard`). **Reset everything** removes it.
- If tabs share a layout, the tabs you have rearranged it from, so a second one can warn you (`hp:shared-edits`, tab names only). **Reset everything** removes it.
- On https, a service worker keeps a copy of the page's own files (HTML, styles, scripts, icons) in the browser's cache storage so the page opens quickly. It never handles ESPN requests and sends nothing anywhere.

Nothing is sent to HomePlate, because HomePlate has no server for data: <https://homeplate.page> only serves the page's own files. Clearing the site's data in your browser removes everything, including the service worker's cache. You can also export, import or reset your settings from Customize → Your data. Layout share codes are text you copy yourself; they are never uploaded.

**Customize → Your data → Another device** makes a link, and a QR code of it, that holds your teams, players, name, quick links, weather city and other settings. They are in the part of the address after `#`, which browsers do not send to any server, and the QR code is drawn on your device. Anyone you give the link or show the code to can read them, and the link may stay in the history or messages of wherever you send it. Using a link can switch on the options below that contact other sites (CBS Sports news, weather, MLB WAR leaders); the confirmation names the ones this device does not already have, before anything changes.

No cookies are set.

## What the page contacts

- `site.api.espn.com` and `site.web.api.espn.com`, for scores, schedules, standings, rosters, team and player statistics, careers and awards, transactions, news and rankings.
- `www.cbssports.com`, for CBS Sports headlines (its public RSS feeds). Requests carry no cookies and no referrer. It is off by default and contacted only after you turn it on under Customize → News sources.
- `sportshub.cbsistatic.com`, for the lead picture of a CBS Sports story, only when that source is on. Requests carry no cookies and no referrer.
- ESPN's image hosts (`*.espncdn.com`, `espnmedia-cdn.akamaized.net`), for team logos and player photos.
- Only if you add the optional **Weather** widget (it is not on the page by default): `geocoding-api.open-meteo.com`, which receives the city name you type when you press Search, and `api.open-meteo.com`, which receives the coordinates of the city you picked (rounded to two decimals, about a kilometre) to answer with its forecast. If you switch on **Weather at the venue** under Customize → Scores (off by default), opening the page of an upcoming outdoor game also asks `geocoding-api.open-meteo.com` for the coordinates of the venue's city (only the city's name is sent, which is public information about the game, never anything about you) and `api.open-meteo.com` for the forecast at those coordinates. Nothing is requested from either host until you search or switch that on and open such a game, and HomePlate never asks the browser for your location: you type a city and pick a match. Removing the widget or choosing Remove location stops the widget's requests, and switching off Weather at the venue stops the game-page ones.
- Only when you type in the search box on the **Players** page, or in the header's search while players are among the things it is showing: `site.web.api.espn.com`, the same ESPN host the page already reads its data from. It receives the name **as you type it** (after a short pause, once there are three letters, or when you press Enter), and, when a name finds nobody, a few shorter pieces of it so that a misspelled name can still be matched. Each request carries only those letters (and, when the header's search is narrowed to some sports, their names), no identifier, cookie or referrer. Browsing a roster on that page asks ESPN for the roster of the team shown, like a team page does. Finding a team or a sport is matched on this device from the bundled lists and sends nothing, and so is the header's search when it is set to leave players out or to **Following only**. What you type is not saved, and no new host is involved.
- Only when you search with the **Web search** widget (not on the page by default): the search engine you choose (Google, DuckDuckGo, Bing, Brave, Ecosia, Startpage, Kagi or ESPN's own search). HomePlate makes no request to these sites itself and shows no results. When you press Search, your browser goes to that engine's results page with the words you typed in the address, the way following a link does, and from then on that site's own privacy policy applies. Nothing is sent while you type, and nothing is sent unless you press Search or Enter.

The optional **Formula 1** tab (off by default) asks ESPN's public feeds, on the same hosts as the other sports, for the season's calendar, results and standings, and only when it is opened. If the Season progress widget shows Formula 1, it asks for the season's calendar without the tab being opened.

The optional **Golf**, **Tennis**, **UFC** and **NASCAR** tabs (off by default) ask ESPN's public feeds, on the same hosts, for tournaments, matches, fight cards, races, standings and headlines, and only when one of them is opened.
The **Golf**, **Tennis**, **UFC** and **NASCAR** widgets (not on the page until you add them) ask the same feeds, apart from headlines, while they are on the page.
The athletes you follow are kept in your browser, and the feed requests don't include them.
Athlete photos and country flags, on those tabs and widgets and in search and the Players page, come from ESPN's image host (`a.espncdn.com`), so ESPN can see which athletes' pictures are asked for, as it already does for team logos and player photos. Since these are often the athletes you follow, it could infer who they are.

Only if you add the optional **MLB WAR leaders** widget, or press **Load spray chart** on a baseball game page: `statsapi.mlb.com`, MLB's own Stats API, which is asked for a season's WAR leaders, or for one game's schedule entry and hit locations (a season, a date or a game number). Nothing about you is sent. Nothing is requested from it until the widget is on the page or you press the button, and the spray chart says so before it asks.

`fetch()` requests from the page are made with `credentials: 'omit'` and `referrerPolicy: 'no-referrer'`; third-party `<img>` loads rely on `Referrer-Policy: no-referrer` and follow your browser's own image-cookie handling. Like any website you load, ESPN (and Open-Meteo, CBS Sports or MLB, if you use those opt-in features) can see your IP address and browser details when your browser contacts it, under their own privacy policies. HomePlate cannot see or influence that.

Everything else (fonts, icons, scripts) is bundled with the page, so no other third party is contacted. Links to TV and streaming services, news stories and the support page only load if you click them.

The **Feedback** links under Customize → About also send nothing until you press one. _Report a bug_ and _Request a feature_ open GitHub's issue form, and the bug report's address carries your browser's user agent string (so the form can fill in your browser) and how you are using HomePlate. You can edit both before submitting. _Email feedback_ opens your own mail app with your user agent string in the message, which you can delete; mail to feedback@homeplate.page is forwarded to the maintainer by Cloudflare Email Routing.

This is enforced, not just promised:

- the page's Content-Security-Policy only allows its own files, inline styles, `data:` images and fonts, and the hosts above (the two Open-Meteo hosts only ever receive requests from the Weather widget or, once switched on, game pages),
- the end-to-end tests fail if the page contacts any other host,
- hosting analytics (Cloudflare Web Analytics) is switched off.

The host, Cloudflare, handles requests for the page the way any web host does (for example, standard server logs and DDoS protection), under Cloudflare's own policies. A college's celebration art is one file per school, downloaded when it is needed or when you follow the school, so those logs can show which schools' files were asked for.

## Weather data

Weather data is provided by [Open-Meteo.com](https://open-meteo.com/) and licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The widget and the page footer (while the widget is on the page) credit and link to Open-Meteo. Open-Meteo's free service is for **non-commercial use** only; HomePlate is a free, ad-free, open-source project. If HomePlate ever carried ads, charged for anything or otherwise became commercial, it would need Open-Meteo's paid plan first, or the widget would have to go.

## Browser permissions

The optional new-tab extension (`site/manifest.json`, loaded unpacked in Chrome, Edge or Brave; it is not in any store) requests no permissions and contacts only the hosts listed above, because it is the same page and the same Content-Security-Policy. It has no service worker. The page does not ask for location, camera or microphone; the site's headers disable all three. It asks for notification permission only if you switch on _Browser notifications_ for game alerts in Customize, at that moment and never before. Game alerts are off by default and run entirely in the page: they use the same ESPN scoreboard the dashboard already reads, and nothing about them is stored or sent anywhere.

Installing HomePlate as an app uses the browser's own install feature. HomePlate reads only the browser's install offer, its user agent string (and `navigator.brave.isBrave` on Brave, to tell it apart from Chrome) to show the right steps, keeps nothing, and sends nothing anywhere.

## Data and trademark disclaimer

HomePlate is an independent, free, open-source project. It is **not affiliated with, endorsed by, or sponsored by ESPN, The Walt Disney Company, or any sports league, conference or team**, including the NFL, NBA, MLB, NHL, WNBA, MLS and the NCAA.

Scores, schedules, standings, news, logos and player photos come from ESPN's public web feeds and belong to their respective owners. Team, league and player names and marks are used only to identify them. The feeds are undocumented and unofficial, may change or disappear without notice, and may be wrong or delayed. Don't rely on HomePlate for betting or anything where accuracy matters; check the official source.

Where betting lines are shown, they are information from the feed only. HomePlate does not take or promote bets.

## Questions

Open an issue on GitHub. For security concerns, see [SECURITY.md](../.github/SECURITY.md).
