import { describe, it, expect, vi } from 'vitest';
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
