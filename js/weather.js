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
  const FAHRENHEIT = ['US', 'BS', 'BZ', 'KY', 'LR', 'PW', 'FM', 'MH'];
  /** 'f' or 'c' from a locale such as "en-US", used until the visitor chooses. */
  function defaultUnit(lang) {
    try {
      const region = new Intl.Locale(lang || (typeof navigator !== 'undefined' && navigator.language) || 'en-US').maximize().region;
      return FAHRENHEIT.includes(region) ? 'f' : 'c';
    } catch (e) { return 'c'; }
  }
  const toUnit = (c, unit) => (c === null ? null : Math.round(unit === 'f' ? c * 9 / 5 + 32 : c));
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

  /** Drops every saved forecast, so a city that was changed or removed leaves nothing behind but what is in the settings. */
  const forget = () => HP.cache.prune((k) => k.startsWith('weather:'));
  /** Today's date (YYYY-MM-DD) in a place's own time zone, worked out when it is shown, not when it was fetched. */
  function todayIn(tz) {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: tz }); } catch (e) { return ''; }
  }

  HP.weather = { forget, todayIn, search, forecast, describe, defaultUnit, toUnit, windUnit, cleanPlace };
})(window.HP);
