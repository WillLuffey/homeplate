import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadHP } from './load.mjs';
import { openMeteoRespond, FORECAST } from '../fixtures/openmeteo.mjs';

const mockFetch = () => {
  const fn = vi.fn(async (url) => { const { status, body } = openMeteoRespond(String(url)); return { ok: status < 300, status, json: async () => structuredClone(body) }; });
  vi.stubGlobal('fetch', fn);
  return fn;
};

describe('weather settings', () => {
  it('is not in the default layout, and a fresh install has no city', () => {
    const HP = loadHP();
    expect(JSON.stringify(HP.settings.get().layout)).not.toContain('weather');
    expect(HP.settings.get().weather).toBeNull();
    expect(HP.WIDGETS).toContain('weather');
  });
  it('keeps a chosen city, rounds its coordinates and drops anything else', () => {
    const HP = loadHP({ settings: { weather: { name: ' Columbus ', region: 'Ohio', lat: 39.96118, lon: -82.99879, extra: 'x' } } });
    HP.settings.sanitize();
    expect(HP.settings.get().weather).toEqual({ name: 'Columbus', region: 'Ohio', lat: 39.96, lon: -83 });
    for (const bad of [{ name: 'x', lat: 91, lon: 0 }, { name: 'x', lat: 'a', lon: 0 }, { name: '', lat: 1, lon: 1 }, 'Columbus', [], 5]) {
      const h = loadHP({ settings: { weather: bad } });
      h.settings.sanitize();
      expect(h.settings.get().weather, JSON.stringify(bad)).toBeNull();
    }
  });
  it('accepts only f or c as the unit choice', () => {
    const HP = loadHP({ settings: { widgetPrefs: { 'weather.unit': 'kelvin' } } });
    HP.settings.sanitize();
    expect(HP.settings.get().widgetPrefs).not.toHaveProperty('weather.unit');
    const ok = loadHP({ settings: { widgetPrefs: { 'weather.unit': 'c' } } });
    ok.settings.sanitize();
    expect(ok.settings.get().widgetPrefs['weather.unit']).toBe('c');
  });
  it('lets the widget be placed in a layout, and drops it from share codes it does not know', () => {
    const HP = loadHP();
    expect(HP.cleanLayout([{ cols: '1', items: [['weather', 'nonsense']] }])).toEqual([{ cols: '1', items: [['weather']] }]);
  });
});

describe('weather data', () => {
  it('picks Fahrenheit for the United States and Celsius elsewhere', () => {
    const { weather } = loadHP();
    expect(weather.defaultUnit('en-US')).toBe('f');
    expect(weather.defaultUnit('en')).toBe('f'); // English alone is read as en-US
    expect(weather.defaultUnit('en-GB')).toBe('c');
    expect(weather.defaultUnit('de-DE')).toBe('c');
    expect(weather.defaultUnit('nonsense!!')).toBe('c');
  });
  it('converts units', () => {
    const { weather } = loadHP();
    expect(weather.toUnit(0, 'f')).toBe(32);
    expect(weather.toUnit(1.5, 'f')).toBe(35);
    expect(weather.toUnit(1.5, 'c')).toBe(2);
    expect(weather.toUnit(null, 'f')).toBeNull();
    expect(Object.is(weather.toUnit(-0.2, 'c'), 0)).toBe(true);
    expect(weather.windUnit(16.1, 'f')).toBe(10);
    expect(weather.windUnit(16.1, 'c')).toBe(16);
  });
  it('describes weather codes, with a night picture, and copes with unknown codes', () => {
    const { weather } = loadHP();
    expect(weather.describe(0).text).toBe('Clear');
    expect(weather.describe(0).icon).not.toBe(weather.describe(0, true).icon);
    expect(weather.describe(96).text).toBe('Thunderstorm with hail');
    expect(weather.describe(12345).text).toBe('Unknown');
    expect(weather.describe(null).text).toBe('Unknown');
  });
  it('searches for cities and sends only what was typed', async () => {
    const f = mockFetch();
    const { weather } = loadHP();
    const r = await weather.search('Columbus');
    expect(r).toEqual([{ name: 'Columbus', region: 'Ohio, United States', lat: 39.96, lon: -83 }, { name: 'Columbus', region: 'Georgia, United States', lat: 32.46, lon: -84.99 }]);
    const url = new URL(f.mock.calls[0][0]);
    expect(url.origin).toBe('https://geocoding-api.open-meteo.com');
    expect([...url.searchParams.keys()].sort()).toEqual(['count', 'format', 'language', 'name']);
    expect(await weather.search('Zzzz')).toEqual([]); // no `results` key at all
    expect(await weather.search('a')).toEqual([]); // too short: no request
    expect(f).toHaveBeenCalledTimes(2);
  });
  it('loads a forecast for rounded coordinates, once per 15 minutes', async () => {
    const f = mockFetch();
    const { weather } = loadHP();
    const place = { name: 'Columbus', lat: 39.96118, lon: -82.99879 };
    const w = await weather.forecast(place);
    expect(w.current).toEqual({ temp: 1.5, feels: -3.2, code: 71, wind: 16.1, day: false });
    expect(w.days).toHaveLength(5);
    expect(w.tz).toBe('America/New_York');
    expect(weather.todayIn('Asia/Tokyo')).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(weather.todayIn('Not/AZone')).toBe('');
    expect(w.days[0]).toEqual({ date: '2026-01-15', code: 71, hi: 2.1, lo: -3.6, pop: 80 });
    const url = new URL(f.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe('39.96');
    expect(url.searchParams.get('longitude')).toBe('-83');
    await weather.forecast(place);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('rejects an answer that is not a forecast, and a place that is not one', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ current: {}, daily: {} }) })));
    const { weather } = loadHP();
    await expect(weather.forecast({ name: 'X', lat: 1, lon: 1 })).rejects.toThrow();
    await expect(weather.forecast(null)).rejects.toThrow();
  });
  it('forget() drops saved forecasts and nothing else', async () => {
    mockFetch();
    const HP = loadHP();
    await HP.weather.forecast({ name: 'X', lat: 1, lon: 1 });
    HP.cache.set('other', 1, true);
    HP.weather.forget();
    expect(HP.cache.stale('weather:1,1')).toBeUndefined();
    expect(HP.cache.stale('other')).toBe(1);
  });
  it('the fixture covers the days the widget shows', () => { expect(FORECAST.daily.time).toHaveLength(5); });
});

describe('weather at a venue', () => {
  it('is off until switched on, and the setting is a boolean', () => {
    const HP = loadHP();
    expect(HP.settings.get().venueWeather).toBe(false);
    const on = loadHP({ settings: { venueWeather: 'yes' } });
    on.settings.sanitize();
    expect(on.settings.get().venueWeather).toBe(false);
  });
  it('picks the forecast hour closest to the start, and nothing when it is far off', () => {
    const { weather } = loadHP();
    const j = { hourly: { time: ['2026-01-17T23:00', '2026-01-18T00:00', '2026-01-18T01:00'], temperature_2m: [4, 3, 2], weather_code: [3, 61, 0], precipitation_probability: [10, 60, 0], wind_speed_10m: [5, 9, 7] } };
    const hit = weather.pickHour(j, Date.parse('2026-01-18T00:10:00Z'));
    expect(hit).toMatchObject({ temp: 3, code: 61, pop: 60, text: 'Rain' });
    expect(weather.pickHour(j, Date.parse('2026-01-18T06:00:00Z'))).toBeNull();
    expect(weather.pickHour({}, 0)).toBeNull();
  });
  it('does not ask about a game that is days past or beyond the forecast range', async () => {
    const fn = mockFetch();
    const { weather } = loadHP();
    expect(await weather.atVenue({ city: 'Kansas City', state: 'MO' }, '2020-01-01T00:00:00Z')).toBeNull();
    expect(await weather.atVenue({ city: 'Kansas City', state: 'MO' }, new Date(Date.now() + 40 * 864e5).toISOString())).toBeNull();
    expect(await weather.atVenue(null, new Date().toISOString())).toBeNull();
    expect(fn).not.toHaveBeenCalled();
  });
  it('asks for no forecast when the setting is switched off during the city lookup', async () => {
    const urls = [];
    let HP;
    vi.stubGlobal('fetch', vi.fn(async (url) => {
      urls.push(String(url));
      HP.settings.set({ venueWeather: false });
      return { ok: true, status: 200, json: async () => ({ results: [{ name: 'London', latitude: 51.5, longitude: -0.1 }] }) };
    }));
    HP = loadHP({ settings: { venueWeather: true } });
    expect(await HP.weather.atVenue({ city: 'London' }, new Date(Date.now() + 864e5).toISOString())).toBeNull();
    expect(urls).toHaveLength(1);
  });
  it('finds the right namesake city: a US state abbreviation picks the state, other countries pick by country', async () => {
    const R = [
      { name: 'Cleveland', latitude: 54.5, longitude: -1.2, admin1: 'England', country: 'United Kingdom', country_code: 'GB' },
      { name: 'Cleveland', latitude: 35.1, longitude: -84.9, admin1: 'Tennessee', country: 'United States', country_code: 'US' },
      { name: 'Cleveland', latitude: 41.5, longitude: -81.7, admin1: 'Ohio', country: 'United States', country_code: 'US' },
      { name: 'Valencia', latitude: 39.5, longitude: -0.4, admin1: 'Valencia', country: 'Spain', country_code: 'ES' },
      { name: 'Valencia', latitude: 10.2, longitude: -68, admin1: 'Carabobo', country: 'Venezuela', country_code: 'VE' },
    ];
    const urls = [];
    vi.stubGlobal('fetch', vi.fn(async (url) => { urls.push(String(url)); const u = new URL(String(url)); const q = u.searchParams.get('name'); return { ok: true, status: 200, json: async () => (u.hostname.startsWith('geocoding') ? { results: R.filter((r) => r.name === q) } : { hourly: { time: [] } }) }; }));
    const { weather } = loadHP();
    const when = new Date(Date.now() + 864e5).toISOString();
    await weather.atVenue({ city: 'Cleveland', state: 'OH', country: 'USA' }, when);
    await weather.atVenue({ city: 'Valencia', state: '', country: 'Spain' }, when);
    const fc = urls.filter((u) => /\/v1\/forecast/.test(u));
    expect(fc[0]).toContain('latitude=41.5&longitude=-81.7');
    expect(fc[1]).toContain('latitude=39.5&longitude=-0.4');
  });
  it('keeps same-named cities in different countries apart in the geocode cache', async () => {
    const R = [
      { name: 'London', latitude: 51.5, longitude: -0.1, admin1: 'England', country: 'United Kingdom', country_code: 'GB' },
      { name: 'London', latitude: 43, longitude: -81.2, admin1: 'Ontario', country: 'Canada', country_code: 'CA' },
    ];
    const urls = [];
    vi.stubGlobal('fetch', vi.fn(async (url) => { urls.push(String(url)); const u = new URL(String(url)); return { ok: true, status: 200, json: async () => (u.hostname.startsWith('geocoding') ? { results: R } : { hourly: { time: [] } }) }; }));
    const { weather } = loadHP();
    const when = new Date(Date.now() + 864e5).toISOString();
    await weather.atVenue({ city: 'London', state: '', country: 'United Kingdom' }, when);
    await weather.atVenue({ city: 'London', state: '', country: 'Canada' }, when);
    const fc = urls.filter((u) => /\/v1\/forecast/.test(u));
    expect(fc[0]).toContain('latitude=51.5&longitude=-0.1');
    expect(fc[1]).toContain('latitude=43&longitude=-81.2');
  });
  it('resolves UK constituent countries and Canadian provinces, falls back for non-US/CA admin1 mismatch, and returns null for US/CA mismatch', async () => {
    const R = [
      { name: 'Birmingham', latitude: 52.48, longitude: -1.9, admin1: 'England', country: 'United Kingdom', country_code: 'GB' },
      { name: 'Birmingham', latitude: 33.52, longitude: -86.8, admin1: 'Alabama', country: 'United States', country_code: 'US' },
      { name: 'London', latitude: 43, longitude: -81.2, admin1: 'Ontario', country: 'Canada', country_code: 'CA' },
      { name: 'Springfield', latitude: 39.8, longitude: -89.6, admin1: 'Illinois', country: 'United States', country_code: 'US' },
      { name: 'Monterrey', latitude: 25.67, longitude: -100.31, admin1: 'Nuevo León', country: 'Mexico', country_code: 'MX' },
    ];
    const urls = [];
    vi.stubGlobal('fetch', vi.fn(async (url) => { urls.push(String(url)); const u = new URL(String(url)); const q = u.searchParams.get('name'); return { ok: true, status: 200, json: async () => (u.hostname.startsWith('geocoding') ? { results: R.filter((r) => r.name === q) } : { hourly: { time: [] } }) }; }));
    const { weather } = loadHP();
    const when = new Date(Date.now() + 864e5).toISOString();
    await weather.atVenue({ city: 'Birmingham', state: '', country: 'England' }, when);
    await weather.atVenue({ city: 'London', state: 'ON', country: 'CAN' }, when);
    await weather.atVenue({ city: 'Monterrey', state: 'NL', country: 'Mexico' }, when);
    expect(await weather.atVenue({ city: 'Springfield', state: 'MO', country: 'USA' }, when)).toBeNull();
    const fc = urls.filter((u) => /\/v1\/forecast/.test(u));
    expect(fc).toHaveLength(3);
    expect(fc[0]).toContain('latitude=52.48&longitude=-1.9');
    expect(fc[1]).toContain('latitude=43&longitude=-81.2');
    expect(fc[2]).toContain('latitude=25.67&longitude=-100.31');
  });
});

describe('weather defaults and bad answers', () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (body) => vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => structuredClone(body) })));
  it('reads the unit from the browser language, and en-US when there is none', () => {
    const { weather } = loadHP();
    vi.stubGlobal('navigator', { language: 'de-DE' });
    expect(weather.defaultUnit()).toBe('c');
    vi.stubGlobal('navigator', { language: '' });
    expect(weather.defaultUnit()).toBe('f');
    vi.stubGlobal('navigator', undefined);
    expect(weather.defaultUnit()).toBe('f');
  });
  it('rejects a forecast that is missing its readings', async () => {
    const good = { current: { temperature_2m: 1 }, daily: { time: [] } };
    for (const bad of [{ daily: good.daily }, { current: good.current }, { current: good.current, daily: {} }, { current: {}, daily: good.daily }, { current: { temperature_2m: '1' }, daily: good.daily }]) {
      reply(bad);
      await expect(loadHP().weather.forecast({ name: 'X', lat: 1, lon: 1 }), JSON.stringify(bad)).rejects.toThrow('unexpected answer');
    }
  });
  it('drops days with no date, high or low, and keeps at most five', async () => {
    const time = ['soon', '2026-01-01', '2026-01-02', '2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08'];
    const hi = time.map(() => 5), lo = time.map(() => 0);
    hi[1] = null; lo[2] = null;
    reply({ current: { temperature_2m: 1 }, daily: { time, temperature_2m_max: hi, temperature_2m_min: lo } });
    const w = await loadHP().weather.forecast({ name: 'X', lat: 1, lon: 1 });
    expect(w.days.map((d) => d.date)).toEqual(['2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07']);
    expect(w.tz).toBe('');
  });
});
