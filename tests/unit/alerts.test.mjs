import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { loadHP, mockEspnFetch, ALL_FILES } from './load.mjs';
import { NOW } from '../fixtures/espn.mjs';

let HP;
beforeEach(() => { HP = loadHP({ files: [...ALL_FILES, 'js/alerts.js'] }); });

const T = (short, score) => ({ id: short, short, score });
const game = (state, a, h, o = {}) => ({ id: '1', league: 'nhl', state, status: state === 'post' ? 'Final' : '2nd 5:00', away: T('PIT', a), home: T('CBJ', h), ...o });
const step = (prev, g, now = 1e6) => HP.alerts.gameEvents(prev, g, now);

describe('what changed in a game', () => {
  it('only records a game the first time it is seen, even one already under way', () => {
    expect(step(undefined, game('in', 1, 2))).toEqual({ snap: { state: 'in', lead: 'home', at: 0 }, events: [] });
    expect(step(undefined, game('post', 3, 2)).events).toEqual([]);
  });
  it('reports a game starting, once', () => {
    const a = step(step(undefined, game('pre', null, null)).snap, game('in', 0, 0));
    expect(a.events).toEqual([{ type: 'start' }]);
    expect(step(a.snap, game('in', 0, 0)).events).toEqual([]);
  });
  it('reports a game ending with the winner', () => {
    const live = step(undefined, game('in', 2, 3)).snap;
    expect(step(live, game('post', 2, 3)).events).toEqual([{ type: 'final', side: 'home' }]);
    expect(step(step(undefined, game('pre', null, null)).snap, game('post', 2, 3)).events).toEqual([{ type: 'final', side: 'home' }]); // finished while the page was away (asleep)
    expect(step(step(undefined, game('post', 2, 3)).snap, game('post', 2, 3)).events).toEqual([]);
  });
  it('reports the lead changing hands, but not a tie or a bigger lead', () => {
    let snap = step(undefined, game('in', 1, 2)).snap;
    let r = step(snap, game('in', 1, 4)); expect(r.events).toEqual([]);
    r = step(r.snap, game('in', 3, 3)); expect(r.events).toEqual([]);
    expect(r.snap.lead).toBe('home'); // the tie keeps who led before it
    expect(step(r.snap, game('in', 3, 3)).events).toEqual([]);
    r = step(r.snap, game('in', 4, 3)); expect(r.events).toEqual([{ type: 'lead', side: 'away' }]);
    expect(r.snap).toMatchObject({ lead: 'away', at: 1e6 });
  });
  it('does not repeat lead changes inside two minutes, and still tracks who leads', () => {
    let r = step(undefined, game('in', 1, 2), 1e6);
    r = step(r.snap, game('in', 3, 2), 1e6 + 30000); expect(r.events).toHaveLength(1);
    r = step(r.snap, game('in', 3, 4), 1e6 + 60000); expect(r.events).toEqual([]); // too soon
    expect(r.snap.lead).toBe('home');
    r = step(r.snap, game('in', 5, 4), 1e6 + 200000); expect(r.events).toEqual([{ type: 'lead', side: 'away' }]);
  });
  it('treats a missing score as unknown, not as a tie', () => {
    const r = step(step(undefined, game('in', 1, 2)).snap, game('in', null, null));
    expect(r.events).toEqual([]);
    expect(r.snap.lead).toBe('home');
  });
});

describe('alert wording', () => {
  const g = game('post', 2, 3, { status: 'Final/OT' });
  it('names the teams, the score and the overtime', () => {
    expect(HP.alerts.describe({ type: 'start' }, game('in', 0, 0))).toEqual({ title: 'Game starting', body: 'PIT at CBJ' });
    expect(HP.alerts.describe({ type: 'final', side: 'home' }, g)).toEqual({ title: 'Final', body: 'PIT 2, CBJ 3 (OT)' });
    expect(HP.alerts.describe({ type: 'final', side: 'home' }, game('post', 1, 1, { status: 'AET' }))).toEqual({ title: 'Final', body: 'PIT 1, CBJ 1 (AET)' });
    expect(HP.alerts.describe({ type: 'final', side: 'away' }, game('post', 2, 1, { status: 'FT-Pens', away: { id: 'PIT', short: 'PIT', score: 2, shootoutScore: 4 }, home: { id: 'CBJ', short: 'CBJ', score: 1, shootoutScore: 5 } }))).toEqual({ title: 'Final', body: 'PIT 2, CBJ 1 (4–5 pens)' });
    expect(HP.alerts.describe({ type: 'final', side: '' }, game('post', null, null, { status: 'Final' }))).toEqual({ title: 'Final', body: 'PIT at CBJ' });
    expect(HP.alerts.describe({ type: 'lead', side: 'away' }, game('in', 4, 3))).toEqual({ title: 'Lead change', body: 'PIT take the lead, PIT 4, CBJ 3' });
  });
  it('keeps scores and lead changes out of spoiler-free alerts', () => {
    expect(HP.alerts.describe({ type: 'start' }, game('in', 0, 0), true).body).toBe('PIT at CBJ');
    expect(HP.alerts.describe({ type: 'final', side: 'home' }, g, true)).toEqual({ title: 'Game over', body: 'PIT at CBJ' });
    expect(HP.alerts.describe({ type: 'lead', side: 'away' }, game('in', 4, 3), true)).toBeNull();
  });
});

describe('browser notifications switch', () => {
  const input = (checked) => ({ checked });
  it('never asks for permission unless it is switched on, and stays off if refused', async () => {
    let asked = 0;
    globalThis.Notification = { permission: 'default', requestPermission: () => { asked++; return Promise.resolve('denied'); } };
    expect(asked).toBe(0);
    const el = input(true);
    HP.alerts.setBrowser(el);
    expect(asked).toBe(1);
    await Promise.resolve(); await Promise.resolve();
    expect(el.checked).toBe(false);
    expect(HP.settings.get().alertBrowser).toBe(false);
  });
  it('turns on when the browser allows it, and off again without asking', async () => {
    globalThis.Notification = { permission: 'default', requestPermission: () => { globalThis.Notification.permission = 'granted'; return Promise.resolve('granted'); } };
    const el = input(true);
    HP.alerts.setBrowser(el);
    await Promise.resolve(); await Promise.resolve();
    expect(HP.settings.get().alertBrowser).toBe(true);
    expect(HP.alerts.browserOn()).toBe(true);
    el.checked = false; HP.alerts.setBrowser(el);
    expect(HP.settings.get().alertBrowser).toBe(false);
  });
  it('tags a game’s notification, so a newer one replaces it instead of piling up', async () => {
    const shown = [];
    globalThis.Notification = function (title, options) { shown.push(options); };
    globalThis.Notification.permission = 'granted';
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    mockEspnFetch();
    HP.settings.set({ alertFinal: true, alertBrowser: true });
    HP.favs.toggleTeam('nhl', '29');
    HP.ui = { alert: vi.fn(), revealed: new Set() };
    HP.alerts._seen.set('nhl:9003', { state: 'in', lead: 'away', at: 0 });
    await HP.alerts.poll();
    expect(shown.map((o) => o.tag)).toEqual(['hp:nhl:9003']);
    vi.useRealTimers();
    delete globalThis.Notification;
  });
  it('does not ask when the site is blocked, or the browser has no notifications', () => {
    let asked = 0;
    globalThis.Notification = { permission: 'denied', requestPermission: () => { asked++; return Promise.resolve('granted'); } };
    const el = input(true); HP.alerts.setBrowser(el);
    expect([asked, el.checked, HP.settings.get().alertBrowser]).toEqual([0, false, false]);
    delete globalThis.Notification;
    const el2 = input(true); HP.alerts.setBrowser(el2);
    expect([el2.checked, HP.settings.get().alertBrowser]).toEqual([false, false]);
  });
});

describe('polling', () => {
  beforeEach(() => { vi.useFakeTimers({ now: NOW, toFake: ['Date'] }); mockEspnFetch(); });
  afterEach(() => vi.useRealTimers());

  it("announces the final of a game that started yesterday and ended after midnight, then forgets it", async () => {
    HP.settings.set({ alertFinal: true });
    HP.favs.toggleTeam('nhl', '29');
    HP.ui = { alert: vi.fn(), revealed: new Set() };
    // The Blue Jackets' game from yesterday (9003, CBJ at NYR) is final now; the last poll saw it still going.
    HP.alerts._seen.set('nhl:9003', { state: 'in', lead: 'away', at: 0 });
    await HP.alerts.poll();
    expect(HP.ui.alert).toHaveBeenCalledTimes(1);
    expect(HP.ui.alert.mock.calls[0][0]).toBe('Final: Blue Jackets 4, Rangers 1');
    expect(HP.alerts._seen.get('nhl:9003').state).toBe('post');
    await HP.alerts.poll(); // yesterday's finished game is no longer fetched, so it is dropped
    expect(HP.ui.alert).toHaveBeenCalledTimes(1);
    expect(HP.alerts._seen.has('nhl:9003')).toBe(false);
  });
  it('does nothing while every alert is off', async () => {
    HP.ui = { alert: vi.fn(), revealed: new Set() };
    HP.alerts._seen.set('nhl:9003', { state: 'in', lead: 'away', at: 0 });
    await HP.alerts.poll();
    expect(HP.ui.alert).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
  it('ignores stale fallback cache data when polling', async () => {
    HP.settings.set({ alertFinal: true });
    HP.favs.toggleTeam('nhl', '29');
    HP.ui = { alert: vi.fn(), revealed: new Set() };
    HP.alerts._seen.set('nhl:9005', { state: 'in', lead: 'away', at: 0 });
    const orig = HP.leagues.nhl.scoreboard;
    HP.leagues.nhl.scoreboard = async (d, run) => { if (run) run.fellBack++; return [{ id: '9005', league: 'nhl', state: 'post', status: 'Final', away: { id: '16', short: 'PIT', score: 1 }, home: { id: '29', short: 'CBJ', score: 2 } }]; };
    await HP.alerts.poll();
    HP.leagues.nhl.scoreboard = orig;
    expect(HP.ui.alert).not.toHaveBeenCalled();
  });
});

describe('a game synced, or unsynced, between two looks', () => {
  beforeEach(() => { vi.useFakeTimers({ now: NOW, toFake: ['Date'] }); mockEspnFetch(); });
  afterEach(() => vi.useRealTimers());

  const watch = async (scoreboard) => {
    HP.settings.set({ alertFinal: true, alertLead: true, alertStart: true });
    HP.favs.toggleTeam('nhl', '29');
    HP.ui = { alert: vi.fn(), revealed: new Set() };
    let now;
    HP.leagues.nhl.scoreboard = async () => [now];
    return async (state, a, h, lag = 0) => {
      now = { id: '9005', league: 'nhl', state, status: state === 'post' ? 'Final' : '2nd 5:00', away: { id: '16', short: 'PIT', score: a }, home: { id: '29', short: 'CBJ', score: h } };
      vi.spyOn(HP.sync, 'lag').mockReturnValue(lag);
      await HP.alerts.poll();
    };
  };

  it('announces nothing for the jump, and no final a second time', async () => {
    const look = await watch();
    await look('in', 1, 2);
    await look('post', 1, 2);
    expect(HP.ui.alert).toHaveBeenCalledTimes(1);
    await look('in', 1, 0, 300000); // rewound five minutes: the other side led then
    await look('post', 1, 2, 300000); // the stream reaches the end
    expect(HP.ui.alert).toHaveBeenCalledTimes(1);
  });
  it('still announces what happens after the sync', async () => {
    const look = await watch();
    await look('in', 1, 2);
    await look('in', 1, 0, 300000);
    expect(HP.ui.alert).not.toHaveBeenCalled();
    await look('post', 1, 2, 300000);
    expect(HP.ui.alert).toHaveBeenCalledTimes(1);
  });
});
