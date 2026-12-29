# Disclaimer: trademarks and ESPN data

## Not affiliated

HomePlate is an independent, unofficial, free project. It is **not affiliated with, sponsored by or endorsed by** ESPN, The Walt Disney Company, or any sports league, conference, association, team, player or broadcaster.

## Trademarks and logos

All team, league and conference names, logos, wordmarks and player names and photos are the property of their respective owners and are used only to identify the teams and players you choose to follow. The website and app do not store or redistribute logos or photos: the page loads them at view time from ESPN's image hosts. The README pictures in `docs/screenshots/` do show team logos, as the app displays them. The team names it bundles (`js/data/teams.js`) are facts used for identification. If you are a rights holder and want something changed, please open an issue.

"HomePlate" and the HomePlate logo (`site/img/`) identify this project. The [MIT license](../LICENSE) covers the code. The license text itself has no trademark exception, so this is a request, not a license term: please don't present a modified copy as the official HomePlate or as homeplate.page, and give forks their own name and logo. The logo files sit in the repository because the site needs them; as a courtesy, please don't use them as the identity of a different project.

## ESPN data

HomePlate reads the unofficial, undocumented JSON feeds that ESPN's own website and apps use (`site.api.espn.com`, `site.web.api.espn.com`), directly from your browser. They are not a published API: ESPN offers no key, no terms for third-party use and no guarantee, and can change or block them at any time. Because of that:

- scores, schedules, standings, news and rankings are shown as ESPN provides them, with **no guarantee that they are correct, complete or current**. Do not rely on HomePlate for anything that matters, such as betting, fantasy deadlines or travel;
- betting lines, TV listings and streaming links are ESPN's information, shown for convenience, and are not an endorsement or an offer to bet;
- HomePlate sends no data to ESPN beyond the requests every web page makes (your browser's IP address and details, as described in [privacy.md](privacy.md));
- anyone running a copy of HomePlate is responsible for using ESPN's data in line with ESPN's terms. If you fork or deploy it, check those terms for your use. In particular, don't scrape or republish the data at scale.

The project makes no money from ESPN's data. It has an optional link to support the author; see the [README](../README.md#support-homeplate).

## Optional third-party sources

When you turn them on, HomePlate can also show data from three independent services, with which it is likewise not affiliated or endorsed:

- **Open-Meteo** (Weather widget and opt-in venue weather): free non-commercial tier, data licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **MLB Stats API** (`statsapi.mlb.com`, opt-in MLB WAR leaders widget and on-demand baseball spray charts): used to display season WAR and hit-location data without warranty of accuracy.
- **CBS Sports** (opt-in news source under Customize → News sources): public RSS headlines, links, dates and lead pictures belonging to CBS Sports; every story names CBS Sports and links directly to its site.

## No warranty

HomePlate is provided "as is", without warranty of any kind, as stated in the [MIT license](../LICENSE).
