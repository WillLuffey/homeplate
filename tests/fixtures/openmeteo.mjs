/* Fake Open-Meteo answers (geocoding and forecast) for tests, shaped like the real service's JSON.
   No test talks to the real service. The week starts on the fake season's NOW (Thursday, Jan 15 2026). */
export const OPEN_METEO_API = /^https:\/\/(api|geocoding-api)\.open-meteo\.com\//;

const CITIES = [
  { id: 4509177, name: 'Columbus', latitude: 39.96118, longitude: -82.99879, admin1: 'Ohio', country: 'United States' },
  { id: 4517009, name: 'Columbus', latitude: 32.46098, longitude: -84.98771, admin1: 'Georgia', country: 'United States' },
  { id: 1, name: 'Testville', latitude: 41.5, longitude: -81.7, admin1: 'Ohio', country: 'United States', country_code: 'US' },
  { id: 2650225, name: 'Edinburgh', latitude: 55.95206, longitude: -3.19648, admin1: 'Scotland', country: 'United Kingdom' },
];

export const FORECAST = {
  timezone: 'America/New_York',
  current: { time: '2026-01-15T20:30', temperature_2m: 1.5, apparent_temperature: -3.2, weather_code: 71, wind_speed_10m: 16.1, is_day: 0 },
  daily: {
    time: ['2026-01-15', '2026-01-16', '2026-01-17', '2026-01-18', '2026-01-19'],
    weather_code: [71, 3, 61, 0, 95],
    temperature_2m_max: [2.1, 4.0, 8.4, 10.2, 12.0],
    temperature_2m_min: [-3.6, -1.0, 2.2, 3.1, 5.0],
    precipitation_probability_max: [80, 10, 65, 0, 40],
  },
  hourly: { // around the fake Eredivisie game on Jan 17 (3 PM Eastern is 20:00 GMT)
    time: ['2026-01-17T19:00', '2026-01-17T20:00', '2026-01-17T21:00'],
    temperature_2m: [3, 2, 1],
    weather_code: [3, 61, 61],
    precipitation_probability: [30, 65, 70],
    wind_speed_10m: [10, 12, 14],
  },
};

/** { status, body } for an Open-Meteo URL. */
export function openMeteoRespond(rawUrl) {
  const u = new URL(rawUrl);
  if (u.hostname === 'geocoding-api.open-meteo.com') {
    const q = (u.searchParams.get('name') || '').toLowerCase();
    const results = CITIES.filter((c) => c.name.toLowerCase().startsWith(q));
    return { status: 200, body: results.length ? { results, generationtime_ms: 0.5 } : { generationtime_ms: 0.5 } }; // the real service leaves `results` out when nothing matches
  }
  if (u.pathname === '/v1/forecast') return { status: 200, body: { latitude: +u.searchParams.get('latitude'), longitude: +u.searchParams.get('longitude'), ...FORECAST } };
  return { status: 404, body: { error: true } };
}
