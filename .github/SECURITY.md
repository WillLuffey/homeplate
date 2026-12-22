# Security policy

## Reporting a vulnerability

Please report security problems privately, not in a public issue or pull request.

Use GitHub's private reporting: open the repository's **Security** tab and choose **Report a vulnerability** (<https://github.com/willluffey/homeplate/security/advisories/new>). Include what you found, steps to reproduce, and the browser and version.

You can expect an acknowledgement within a few days. HomePlate is a hobby project maintained by one person, so there is no bounty and no guaranteed timeline, but valid reports are taken seriously and you will be credited if you wish.

## What's in scope

HomePlate is a static page with no accounts and no server-side data, so the interesting issues are:

- Cross-site scripting: feed data, imported settings files or layout share codes that execute script or inject markup.
- Anything that makes the page contact hosts other than ESPN (or the opt-in sources: Open-Meteo for Weather and venue weather, `www.cbssports.com` / `sportshub.cbsistatic.com` for CBS Sports news, and `statsapi.mlb.com` for MLB extras), or leak what you follow or your settings.
- Weaknesses in the Content-Security-Policy or the response headers in `site/_headers`.
- Problems in the GitHub Actions workflows, such as a pull request being able to run with elevated permissions.
- Vulnerabilities in the bundled dependencies (SortableJS) that affect the page.

Out of scope: problems in ESPN's own services, in Cloudflare, or in someone's browser; reports that need an attacker to already control the victim's device or browser profile; automated scanner output with no demonstrated impact.

## Supported versions

Only the live site at <https://homeplate.page> (the latest commit on `main`). There are no older supported releases.

## How the app limits risk

- Restrictive Content-Security-Policy in both `site/index.html` and `site/_headers` (`default-src 'self'`, `script-src-attr 'none'`, `frame-src 'none'`, `media-src 'none'`, `worker-src 'self'`; only ESPN and opt-in Open-Meteo, CBS Sports and `statsapi.mlb.com` for connections; ESPN and `sportshub.cbsistatic.com` for images), plus `frame-ancestors 'none'`, `Cross-Origin-Opener-Policy: same-origin`, `Permissions-Policy`, `nosniff`, `no-referrer` and HSTS.
- Feed text is escaped before it is rendered; feed links must be `https:`; links you type must be `http(s):`.
- Settings read from storage or imported are validated and trimmed to known values.
- No cookies, no credentials in requests, no secrets in the repository.
