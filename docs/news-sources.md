# News sources

HomePlate shows news from ESPN and, if you turn it on, CBS Sports. Each source has a switch in Settings, under News sources (settings keys `newsEspn` and `newsCbs`). ESPN is on by default. **Other publishers are opt-in and off by default**, and a source that is off is never contacted.

## What is left out

- **Betting promotions** (promo and bonus codes) are adverts, so they are never shown.
- **CBS has one soccer feed for every competition**, so each soccer tab keeps only the stories whose headline names that league or one of its clubs, and women's soccer goes to the NWSL tab alone. The rules are in `site/js/news-sources.js`. A story that names neither is not shown anywhere.
- **College basketball is one CBS feed too:** headlines that name the women's game go to the women's tab, and the rest to the men's.

## What is allowed in

A source is added only if all of these hold:

1. It publishes a public RSS or Atom feed (or an open API that needs no key or sign-up).
2. A web page can read it directly: the feed answers with a CORS header. HomePlate has no proxy and will not add one.
3. The host's `robots.txt` does not disallow the feed path.
4. We use only what a headline reader needs: headline, link, time and the story's lead picture when the feed gives one (hotlinked from the publisher's image host, never copied or stored). No article text, no scraping. Every story names its publisher and links to the publisher's own site.
5. The feed host is added to `connect-src` (and its lead-picture host to `img-src`, if used) in both `site/index.html` and `site/_headers`, restricted in `IMAGE_HOST` inside `site/js/news-sources.js`, and listed in `docs/privacy.md`. Requests carry no cookies and no referrer. Feeds are cached under `hp:c3:ext:<id>:news2:<url>` and pruned when the source is switched off.

To add one, add an entry to `SOURCES` in `site/js/news-sources.js`, a default and a check in `site/js/core.js`, the CSP host(s) in `site/index.html` and `site/_headers`, opt-out cache pruning in `site/js/app.js`, and tests.

## Checked on 19 December 2026

Checked from a browser on the homeplate.page origin. "CORS" means the feed could be read from the page.

| Source                                                                                                                                                                                                          | CORS | Result                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CBS Sports (`cbssports.com/rss/headlines/<league>/`)                                                                                                                                                            | yes  | **Added.** Robots allow it (only `/info/search`, `/data/`, `/user` and the like are disallowed). Leagues: NFL, NBA, MLB, NHL, college football, college basketball, WNBA, soccer. CBS publishes no licence for the feeds that we could find, and its terms describe the site as for personal, non-commercial use, so it is **opt-in**; see "Terms" below. |
| ESPN RSS (`espn.com/espn/rss/...`)                                                                                                                                                                              | yes  | Not needed. ESPN's JSON feeds already cover this publisher.                                                                                                                                                                                                                                                                                               |
| NYT Sports RSS                                                                                                                                                                                                  | yes  | Rejected. The feed was empty when checked, and the Times' feed terms are for personal, non-commercial use.                                                                                                                                                                                                                                                |
| RotoWire RSS                                                                                                                                                                                                    | yes  | Rejected. Short fantasy-injury blurbs from a commercial service with no stated reuse terms.                                                                                                                                                                                                                                                               |
| BBC Sport, The Guardian, Sky Sports, Yahoo Sports, NBC Sports, NPR, SI, Sportsnet, TSN, CBC, AP, MLB.com, NHL.com, Reddit, SB Nation, The Athletic, Fox Sports, Bleacher Report, Sporting News, Washington Post | no   | Rejected. The feeds are reachable but send no CORS header, so a web page cannot read them. Working around that needs a proxy.                                                                                                                                                                                                                             |

## Terms

CBS Sports lets anyone fetch its feeds and lists them publicly, but the terms we found describe the site as for personal, non-commercial use and do not mention feed reuse. HomePlate is free, has no ads and shows only a headline that links back, and the owner approved offering it as an opt-in source: each person chooses to turn it on, and nothing is requested from CBS until they do. Removing the entry from `SOURCES` takes it out entirely.
