/* HomePlate: the optional Weather widget's data, from Open-Meteo (https://open-meteo.com/):
   free, no key, no sign-in, CORS-enabled. Weather data by Open-Meteo.com, licensed CC BY 4.0
   (https://creativecommons.org/licenses/by/4.0/). Their free tier is for non-commercial use.

   Nothing here runs unless the visitor adds the Weather widget and picks a city: the only
   requests are the city search (what they typed) and the forecast (the chosen place's
   coordinates, rounded to two decimals). No geolocation permission is ever asked for.

   Normalized forecast (always in Celsius and km/h; the widget converts):
   { tz: the place's IANA time zone, current: { temp, feels, code, wind, day }, days: [{ date: 'YYYY-MM-DD', code, hi, lo, pop }] } */
(function (HP) {
  'use strict';

  const GEO = 'https://geocoding-api.open-meteo.com/v1/search';
  const API = 'https://api.open-meteo.com/v1/forecast';
  const MIN = 60 * 1000;
  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

  /** WMO weather codes as Open-Meteo reports them: a short description and a picture. */
  const CODES = [
    [[0], 'Clear', '☀️', '🌙'], [[1], 'Mostly clear', '🌤️', '🌙'], [[2], 'Partly cloudy', '⛅', '☁️'], [[3], 'Overcast', '☁️', '☁️'],
    [[45, 48], 'Fog', '🌫️', '🌫️'], [[51, 53, 55], 'Drizzle', '🌦️', '🌧️'], [[56, 57], 'Freezing drizzle', '🌧️', '🌧️'],
    [[61, 63, 65], 'Rain', '🌧️', '🌧️'], [[66, 67], 'Freezing rain', '🌧️', '🌧️'], [[71, 73, 75, 77], 'Snow', '🌨️', '🌨️'],
    [[80, 81, 82], 'Rain showers', '🌦️', '🌧️'], [[85, 86], 'Snow showers', '🌨️', '🌨️'], [[95], 'Thunderstorm', '⛈️', '⛈️'], [[96, 99], 'Thunderstorm with hail', '⛈️', '⛈️'],
  ];
  /** { text, icon } for a weather code; night picks the moon where there is one. */
  function describe(code, night = false) {
    const hit = CODES.find((c) => c[0].includes(code));
    return hit ? { text: hit[1], icon: night ? hit[3] : hit[2] } : { text: 'Unknown', icon: '🌡️' };
  }

  /** Countries that show Fahrenheit. Everyone else gets Celsius. */
  const FAHRENHEIT = ['US', 'PR', 'VI', 'GU', 'AS', 'MP', 'BS', 'BZ', 'KY', 'LR', 'PW', 'FM', 'MH'];
  /** 'f' or 'c' from a locale such as "en-US", used until the visitor chooses. */
  function defaultUnit(lang) {
    try {
      const region = new Intl.Locale(lang || (typeof navigator !== 'undefined' && navigator.language) || 'en-US').maximize().region;
      return FAHRENHEIT.includes(region) ? 'f' : 'c';
    } catch (e) { return 'c'; }
  }
  const toUnit = (c, unit) => (c === null ? null : Math.round(unit === 'f' ? c * 9 / 5 + 32 : c) || 0);
  const windUnit = (kmh, unit) => (kmh === null ? null : Math.round(unit === 'f' ? kmh * 0.621371 : kmh));

  /** A place that is safe to keep: a name, an optional region, and coordinates to two decimals; null if it isn't one. */
  function cleanPlace(p) {
    if (!p || typeof p !== 'object') return null;
    const lat = num(p.lat), lon = num(p.lon);
    if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    const name = typeof p.name === 'string' ? p.name.trim().slice(0, 60) : '';
    if (!name) return null;
    return { name, region: typeof p.region === 'string' ? p.region.trim().slice(0, 80) : '', lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 };
  }

  /** Up to six cities matching what was typed. Resolves [] for no match; rejects when the service can't be reached. */
  async function search(query) {
    const q = String(query || '').trim().slice(0, 80);
    if (q.length < 2) return [];
    const j = await HP.fetchJSON(`${GEO}?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);
    return (Array.isArray(j && j.results) ? j.results : []).map((r) => cleanPlace({
      name: r.name, lat: r.latitude, lon: r.longitude,
      region: [r.admin1, r.country].filter((x) => typeof x === 'string' && x).join(', '),
    })).filter(Boolean);
  }

  /** The current conditions and a five day outlook for a place, kept 15 minutes. */
  function forecast(place, run) {
    const p = cleanPlace(place);
    if (!p) return Promise.reject(new Error('no place'));
    const url = `${API}?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,is_day`
      + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5';
    return HP.cache.wrap(`weather:${p.lat},${p.lon}`, 15 * MIN, async () => {
      const j = await HP.fetchJSON(url);
      const c = j && j.current, d = j && j.daily;
      if (!c || !d || !Array.isArray(d.time) || num(c.temperature_2m) === null) throw new Error('unexpected answer');
      const days = d.time.map((date, i) => ({
        date: String(date), code: num(d.weather_code && d.weather_code[i]), hi: num(d.temperature_2m_max && d.temperature_2m_max[i]),
        lo: num(d.temperature_2m_min && d.temperature_2m_min[i]), pop: num(d.precipitation_probability_max && d.precipitation_probability_max[i]),
      })).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x.date) && x.hi !== null && x.lo !== null).slice(0, 5);
      return { tz: typeof j.timezone === 'string' ? j.timezone.slice(0, 60) : '', current: { temp: num(c.temperature_2m), feels: num(c.apparent_temperature), code: num(c.weather_code), wind: num(c.wind_speed_10m), day: c.is_day !== 0 }, days };
    }, true, run);
  }

  /** The weather expected where and when a game is played, for the game page. Only a venue's city is looked up (a
      public place name, never the visitor's own location), and only when the visitor has switched on "Weather at the
      venue" in Settings. Resolves null when the game is out of forecast range (about 15 days) or the city isn't found.
      { temp, code, pop, wind, text, icon } in Celsius and km/h. */
  const US_STATES = { AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming' };
  const CA_PROVINCES = { AB: 'Alberta', BC: 'British Columbia', MB: 'Manitoba', NB: 'New Brunswick', NL: 'Newfoundland and Labrador', NS: 'Nova Scotia', NT: 'Northwest Territories', NU: 'Nunavut', ON: 'Ontario', PE: 'Prince Edward Island', QC: 'Quebec', SK: 'Saskatchewan', YT: 'Yukon' };
  const COUNTRY_CODES = [
    [/^(USA|US|United States)/i, 'US'],
    [/^(UK|GB|United Kingdom|England|Scotland|Wales|Northern Ireland)$/i, 'GB'],
    [/^(CAN|CA|Canada)$/i, 'CA'],
  ];
  const SUB_GB = /^(England|Scotland|Wales|Northern Ireland)$/i;
  async function atVenue(place, iso) {
    const when = new Date(iso).getTime();
    if (!place || !place.city || !isFinite(when) || when < Date.now() - 3 * 3600 * 1000 || when > Date.now() + 14 * 24 * 3600 * 1000) return null;
    const city = String(place.city).slice(0, 60), region = String(place.state || '').trim().slice(0, 40), countryRaw = String(place.country || '').trim().slice(0, 40), country = countryRaw.toLowerCase();
    const on = () => !!(HP.settings && HP.settings.get().venueWeather), wasOn = on();
    const spot = await HP.cache.wrap(`weather:venue:${city}|${region}|${country}`, 7 * 24 * 60 * MIN, async () => {
      const j = await HP.fetchJSON(`${GEO}?name=${encodeURIComponent(city)}&count=10&language=en&format=json`);
      const rs = Array.isArray(j && j.results) ? j.results : [];
      const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
      const alias = COUNTRY_CODES.find(([re]) => re.test(countryRaw));
      const cc = alias ? alias[1] : (!countryRaw && has(US_STATES, region) ? 'US' : !countryRaw && has(CA_PROVINCES, region) ? 'CA' : '');
      const inCountry = cc ? rs.filter((r) => r.country_code === cc) : countryRaw ? rs.filter((r) => String(r.country || '').toLowerCase() === country) : rs;
      const pool = inCountry.length ? inCountry : (cc || countryRaw) ? [] : rs;
      const stRaw = cc === 'US' ? (has(US_STATES, region) ? US_STATES[region] : region) : cc === 'CA' ? (has(CA_PROVINCES, region) ? CA_PROVINCES[region] : region) : region;
      const st = String(stRaw || (SUB_GB.test(countryRaw) ? countryRaw : '')).toLowerCase();
      const strict = cc === 'US' || cc === 'CA';
      const hit = st ? (pool.find((r) => String(r.admin1 || '').toLowerCase() === st) || (!strict && inCountry.length ? pool[0] : null)) : pool[0];
      return hit ? cleanPlace({ name: hit.name, lat: hit.latitude, lon: hit.longitude }) : { none: true };
    }, true);
    if (!spot || spot.none || (wasOn && !on())) return null; // switched off during the lookup: ask nothing more
    const j = await HP.cache.wrap(`weather:at:${spot.lat},${spot.lon}`, 30 * MIN, () => HP.fetchJSON(`${API}?latitude=${spot.lat}&longitude=${spot.lon}&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m&timezone=GMT&forecast_days=16`), true);
    return pickHour(j, when);
  }
  /** The forecast hour closest to a game's start (hourly times are GMT), or null. */
  function pickHour(j, when) {
    const h = j && j.hourly;
    if (!h || !Array.isArray(h.time)) return null;
    let best = -1, gap = Infinity;
    h.time.forEach((t, i) => { const d = Math.abs(Date.parse(String(t) + 'Z') - when); if (d < gap) { gap = d; best = i; } });
    if (best < 0 || gap > 90 * 60 * 1000 || num(h.temperature_2m && h.temperature_2m[best]) === null) return null;
    const code = num(h.weather_code && h.weather_code[best]), d = describe(code);
    return { temp: h.temperature_2m[best], code, pop: num(h.precipitation_probability && h.precipitation_probability[best]), wind: num(h.wind_speed_10m && h.wind_speed_10m[best]), text: d.text, icon: d.icon };
  }

  /** Drops every saved forecast, so a city that was changed or removed leaves nothing behind but what is in the settings. */
  const forget = () => HP.cache.prune((k) => k.startsWith('weather:'));
  /** Today's date (YYYY-MM-DD) in a place's own time zone, worked out when it is shown, not when it was fetched. */
  function todayIn(tz) {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: tz }); } catch (e) { return ''; }
  }

  HP.weather = { atVenue, pickHour, forget, todayIn, search, forecast, describe, defaultUnit, toUnit, windUnit, cleanPlace };
})(window.HP);
