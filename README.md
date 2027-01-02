<p align="center">
  <img src="site/img/logo.png" alt="HomePlate: The Sports Homepage" width="240">
</p>

# HomePlate

A free sports homepage for your browser: a sports dashboard made for sports fans and data nerds alike.
Follow your teams and players, and arrange the page the way you like it.
No sign-up, no tracking, and no browser permissions needed to use it.

**Try it at [homeplate.page](https://homeplate.page).**

**Leagues:**

- **Pro:** NFL, NBA, MLB, NHL and WNBA
- **College:** football, and men's and women's basketball, hockey and lacrosse
- **Lacrosse:** PLL and NLL
- **Soccer:** MLS, NWSL, Liga MX, Premier League, EFL Championship, La Liga, Bundesliga, Serie A, Ligue 1, Eredivisie, Liga Portugal, Liga Profesional, Champions League, Europa League, Copa Libertadores and the World Cup
- **Racing:** Formula 1 and NASCAR (optional)
- **Golf, tennis and fighting:** PGA and LPGA, ATP and WTA, UFC (optional)

## Screenshots
Pictures use sample data from the test feed, so scores and news are made up.
Team names and logos belong to their owners.

<img src="docs/screenshots/dashboard-midnight.png" alt="HomePlate's default layout on the Classic theme: greeting, flip clock, followed teams and the day's games" width="100%">

| Light mode | Team Colors theme on a league tab | Phone |
| --- | --- | --- |
| <img src="docs/screenshots/dashboard-daylight.png" alt="HomePlate in light mode"> | <img src="docs/screenshots/nhl-tab-team-colors.png" alt="The NHL tab on the Team Colors theme"> | <img src="docs/screenshots/phone.png" alt="HomePlate at phone width on the Violet theme" width="200"> |

## Use it
- **Online:** open [homeplate.page](https://homeplate.page) and set it as your browser's home page or startup page.
- **As an app:** install it from your browser, or add it to your Home Screen or Dock.
- **Offline copy:** download this repository (Code → Download ZIP), unzip it and open `site/index.html`.
- **New tab page:** Chrome, Edge and Brave can load the `site` folder as an extension that asks for no permissions.

[docs/install.md](docs/install.md) has step-by-step instructions for each browser.

## Features
The highlights are below.
[docs/features.md](docs/features.md) describes everything in detail.

### Your teams
- A **My Sports** tab with every favorite across leagues, plus a tab for each league you choose.
- Follow whole sports, and see how far through each season is, playoffs included.
- Live scores that refresh every 30 seconds, with line scores, scoring summaries, TV listings and betting lines.
- Standings, team schedules, college rankings, followed players' stats and team news.
- Scoring celebrations with art for every NHL, NFL, NBA, MLB and MLS team and nearly 400 colleges, optional game alerts, and a recap of what you missed since your last visit.

### Game, team and player pages
- Click any game, team or player for a full page.
- Game pages have box scores, play by play, and charts such as win probability and shot maps, depending on the sport.
- Team and player pages have schedules, rosters, stats, injuries and news.
- Stats tables sort by their column headings and have a key that spells out the abbreviations.

### Make it yours
- Drag widgets around, resize them, duplicate them and split the page into columns.
- Search every sport, team and player from the header or with `/`, filtered to what you want.
- Widgets include a clock, greeting, web search, games, standings, news, countdown, calendar, quick links and more.
- 12 themes in light and dark, including high contrast and one built from your team's colors, plus accent color, fonts and density.

### Watch without spoilers
- Spoiler-free mode hides scores, for everything or just for the teams you pick.
- Watching on a delay? Set the game clock your stream shows, and that game's scores and alerts stay in step with it.

### Extras
- Full screen shows your dashboard without the browser around it, with a Scoreboard view of today's games as big tiles.
- Playoff brackets for the NFL and college football, March Madness for men's and women's college basketball, and series by series playoffs for the NBA, NHL, MLB, WNBA and MLS.
- Export your teams' schedules to your calendar.
- Report a bug or ask for a feature from the page, on GitHub or by email.
- Optional Formula 1, golf, tennis, UFC and NASCAR tabs, and MLB WAR leaders.
- Follow golfers, tennis players, fighters and drivers, with a dashboard widget for each of those sports.
- Opens instantly with the last saved scores, clearly marked until fresh ones arrive.

## Privacy
No sign-up, no tracking, no cookies.
Your settings, favorites and the last data each widget showed stay in your browser.
You can export and import them from Customize → Your data.
To bring them to your phone or another computer, scan the QR code or send yourself the link found there.

The page talks to ESPN for sports data and pictures.
Open-Meteo (weather), CBS Sports (news) and MLB's Stats API are contacted only if you turn on the features that use them.
[docs/privacy.md](docs/privacy.md) lists exactly what is stored and contacted.

## Data and disclaimer
Scores and stats come from ESPN's public feeds, which need no key.
The official league APIs block requests from web pages, so they mostly can't be used directly.

HomePlate is an independent project, not affiliated with or endorsed by ESPN or any sports league, conference or team.
Team names, logos and player photos belong to their owners.
ESPN's feeds are unofficial and can change or stop at any time, so scores may be late or wrong.
Read the full [disclaimer](docs/disclaimer.md).

## Contributing
Bug reports, fixes, new leagues, themes and widgets are all welcome.

- Start with [CONTRIBUTING.md](.github/CONTRIBUTING.md), which also covers [adding a league](.github/CONTRIBUTING.md#adding-a-league).
- Look for issues labeled [good first issue](https://github.com/willluffey/homeplate/labels/good%20first%20issue) or [help wanted](https://github.com/willluffey/homeplate/labels/help%20wanted).
- See the [roadmap](docs/roadmap.md) for where the project is headed.
- Everyone taking part follows the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
- Keep to the privacy rules: no tracking, no accounts, and only the hosts listed in [docs/privacy.md](docs/privacy.md).

## Development
HomePlate is plain HTML, CSS and JavaScript with no build step and no backend.
With Node 22.22.2 or newer (or 24.15 or newer on Node 24):

```
npm ci
npm run serve   # http://localhost:4173
```

- [CONTRIBUTING.md](.github/CONTRIBUTING.md): set up, test and open a pull request
- [docs/architecture.md](docs/architecture.md): how data, caching, settings and layout work
- [docs/operations.md](docs/operations.md): deploys, rollback and daily checks
- [AGENTS.md](AGENTS.md): how the code is laid out, and notes for AI coding agents

## Support HomePlate
HomePlate is free.
If you'd like to chip in, you can [buy HomePlate a coffee](https://buymeacoffee.com/homeplate).

## Credits
Sport icons are from [Material Symbols](https://github.com/google/material-design-icons) by Google, bundled in `js/icons.js` (no requests to Google).
Licensed under the Apache License 2.0; see `licenses/MATERIAL-SYMBOLS-LICENSE.txt`.

Clock fonts are bundled from [Fontsource](https://fontsource.org) and the [DSEG](https://www.keshikan.net/fonts-e.html) project, all under the SIL Open Font License 1.1: Bebas Neue, Big Shoulders Display, DSEG7 Classic, Graduate, Limelight, Monoton, Orbitron, Pacifico, Playfair Display, Press Start 2P, Racing Sans One, Tilt Neon and VT323 (see `licenses/FONT-*.txt`).
They're inlined in `css/fonts/*.css` because Chrome won't load font files from a page opened with `file://`.

Search engine logos in the Web search widget are from [Simple Icons](https://simpleicons.org) (CC0), bundled in `js/icons.js`; Bing and ESPN are plain marks drawn here.
The logos stay their owners' trademarks; see `licenses/SEARCH-ICONS.txt`.

Some pictures in the team celebrations are [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft (MIT), bundled in `img/fx/` alongside our own drawings; see `licenses/FLUENT-EMOJI-LICENSE.txt`.

Drag and drop uses [SortableJS](https://github.com/SortableJS/Sortable) (MIT), bundled in `vendor/`; see `licenses/SORTABLEJS-LICENSE.txt`.
Setup QR codes are drawn with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT), also in `vendor/`; see `licenses/QRCODE-GENERATOR-LICENSE.txt`.

## License
[MIT](LICENSE).
Bundled fonts, icons, SortableJS and qrcode-generator keep their own licenses; see `licenses/`.
The license covers the code, not ESPN's data or any team's name or logo; see the [disclaimer](docs/disclaimer.md).
