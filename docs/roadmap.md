# Roadmap

This is a list of directions, not promises. HomePlate is a hobby project with one maintainer, so order and timing change. Ideas marked **help wanted** are good places to start; open an issue to say you are taking one so work isn't duplicated. Anything new must keep the [ground rules](../.github/CONTRIBUTING.md#ground-rules): no tracking, no accounts, no mandatory browser permissions, and only the hosts documented in [privacy.md](privacy.md) (ESPN plus opt-in Open-Meteo, CBS Sports and MLB Stats API).

For what exists today, see the [feature list](features.md).

## Now: keep it solid

- Keep up with ESPN feed changes. A daily workflow compares today's real feeds against what the app expects (see [operations.md](operations.md)).
- Accessibility: every screen is checked with axe in every theme; reports of keyboard or screen-reader problems are always a priority (label: `accessibility`).
- Performance: instant load from saved data, with Lighthouse budgets in CI.

## Next: ideas that fit the current design

- **More leagues** through the existing ESPN adapter, such as other college sports or additional soccer competitions. See [Adding a league](../.github/CONTRIBUTING.md#adding-a-league). **Help wanted.**
- **More themes and clock styles**, or a theme builder with a live preview.
- **Widget polish:** more options for existing widgets (Countdown, Upcoming, Rankings, League leaders), and new widgets that use data already fetched from ESPN.
- **Accessibility and language:** a High Contrast theme exists in light and dark, each with its own accent. Groundwork to translate the interface, which is English only today. **Help wanted.**
- **Layout sharing:** easier browsing of saved layouts and share codes.
- **Docs:** short guides per browser, with screenshots. Done: [Firefox](set-as-home-page-firefox.md). **Help wanted** for Chrome, Edge, Safari, Brave and the mobile browsers.

## Later: bigger questions

- **More for golf, tennis, UFC and NASCAR** (each has an optional tab): tennis rankings (ESPN's feed was listing none when the tab was built), following golfers, players, fighters and drivers, and widgets for the dashboard.
- **A new-tab extension for Firefox and Safari** (today's is load-unpacked in Chromium browsers only), if it can still ask for no permissions.
- **Playoff views** for more competitions where ESPN's feeds carry them, such as two-legged soccer knockouts (the Standings widget already covers the NFL, college football and basketball, and the NBA, NHL, MLB, WNBA and MLS).

## Not planned

These go against the point of the project:

- accounts, sign-in or syncing through a server,
- analytics, ads, tracking or error reporting,
- third-party scripts, fonts, embeds or widgets,
- location, camera, microphone or any mandatory browser permission (optional browser notifications for game alerts are off by default and requested only when switched on),
- a backend of any kind.

Moving settings between devices is done by exporting and importing a file (Customize → Your data) or with a layout share code.
