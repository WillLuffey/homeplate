import { describe, it, expect, beforeEach } from 'vitest';
import { loadHP } from './load.mjs';

let HP;
beforeEach(() => { HP = loadHP({ files: ['js/util.js', 'js/tables.js'] }); document.body.innerHTML = ''; });

describe('the number a cell stands for', () => {
  it('reads numbers, percentages, streaks, times and pairs', () => {
    expect(['12', '1,204', '.912', '47.9%', '+6', '-3'].map((t) => HP.tables.value(t))).toEqual([12, 1204, 0.912, 47.9, 6, -3]);
    expect(['W3', 'L2', 'T1'].map((t) => HP.tables.value(t, 'STRK'))).toEqual([3, -2, 0]);
    expect(HP.tables.value('18:30')).toBe(1110);
    expect(HP.tables.value('24/31', 'C/ATT')).toBe(24);
    expect(HP.tables.value('▲3')).toBe(3);
    expect(HP.tables.value('▼2')).toBe(-2);
  });
  it('orders a record by how often it was a win, and other pairs by their first number', () => {
    expect(HP.tables.value('3-1', 'Home')).toBe(0.75);
    expect(HP.tables.value('2-1-1', 'L10')).toBe(0.625);
    expect(HP.tables.value('10-5', 'Record')).toBeCloseTo(0.667, 3);
    expect(HP.tables.value('2-4', 'H-AB')).toBe(2);
    expect(HP.tables.value('0-0', 'Away')).toBeNaN();
  });
  it('has no number for text or a hidden value', () => {
    expect(['', '–', '-', 'DNP'].map((t) => HP.tables.value(t))).toEqual([NaN, NaN, NaN, NaN]);
    expect(HP.tables.value('-', 'GB')).toBe(0);
  });
});

describe('sorting a table by its headings', () => {
  const HTML = (key = 'k') => `<table data-sort="${key}" data-nosort="3"><thead><tr><th>Player</th><th>G</th><th>L</th><th>Note</th></tr></thead><tbody>
    <tr><td><span class="rk">1</span> Cy <small>C</small></td><td>2</td><td>5</td><td></td></tr>
    <tr><td><span class="rk">2</span> Al</td><td>9</td><td>1</td><td></td></tr>
    <tr><td><span class="rk">3</span> Bo</td><td>–</td><td>3</td><td></td></tr>
    <tr class="dt-tot"><td>Totals</td><td>11</td><td>9</td><td></td></tr></tbody></table>`;
  const draw = (key) => { document.body.innerHTML = HTML(key); HP.tables.enhance(document.body); };
  const names = () => [...document.querySelectorAll('tbody tr')].map((r) => r.cells[0].textContent.replace(/\d|\bC\b/g, '').trim());
  const press = (label) => [...document.querySelectorAll('th button')].find((b) => b.textContent === label).click();
  const state = (label) => [...document.querySelectorAll('th')].find((t) => t.textContent === label).getAttribute('aria-sort');

  it('goes best first, then the other way, then back, with totals and missing numbers last', () => {
    draw('a');
    press('G');
    expect(names()).toEqual(['Al', 'Cy', 'Bo', 'Totals']);
    expect(state('G')).toBe('descending');
    press('G');
    expect(names()).toEqual(['Cy', 'Al', 'Bo', 'Totals']);
    expect(state('G')).toBe('ascending');
    press('G');
    expect(names()).toEqual(['Cy', 'Al', 'Bo', 'Totals']);
    expect(state('G')).toBe('none');
  });
  it('puts the fewest first where fewer is better, and names A to Z', () => {
    draw('b');
    press('L');
    expect(names()).toEqual(['Al', 'Bo', 'Cy', 'Totals']);
    press('Player');
    expect(names()).toEqual(['Al', 'Bo', 'Cy', 'Totals']);
    expect(state('L')).toBe('none');
  });
  it('keeps what was picked when the table is drawn again, and leaves listed columns alone', () => {
    draw('c');
    press('L');
    draw('c');
    expect(names()).toEqual(['Al', 'Bo', 'Cy', 'Totals']);
    expect(document.querySelectorAll('th button')).toHaveLength(3);
    draw('other');
    expect(names()).toEqual(['Cy', 'Al', 'Bo', 'Totals']);
  });
  it('keeps rows without a number in the order they came', () => {
    document.body.innerHTML = '<table data-sort="nan"><thead><tr><th>Player</th><th>G</th></tr></thead><tbody><tr><td>A</td><td>–</td></tr><tr><td>B</td><td>new</td></tr><tr><td>C</td><td>4</td></tr></tbody></table>';
    HP.tables.enhance(document.body);
    press('G');
    expect([...document.querySelectorAll('tbody tr')].map((r) => r.cells[0].textContent)).toEqual(['C', 'A', 'B']);
  });
  it('uses the number a cell carries over what it shows', () => {
    document.body.innerHTML = '<table data-sort="v"><thead><tr><th>Team</th><th>Move</th></tr></thead><tbody><tr><td>A</td><td>▼1</td></tr><tr><td>B</td><td data-v="0">–</td></tr><tr><td>C</td><td>new</td></tr></tbody></table>';
    HP.tables.enhance(document.body);
    press('Move');
    expect([...document.querySelectorAll('tbody tr')].map((r) => r.cells[0].textContent)).toEqual(['B', 'A', 'C']);
  });
  it('knows which columns are better low, by the kind of table', () => {
    const first = (labels, label) => {
      document.body.innerHTML = `<table data-sort="low:${labels}:${label}"><thead><tr><th>Player</th>${labels.map((l) => `<th>${l}</th>`).join('')}</tr></thead><tbody><tr><td>A</td>${labels.map(() => '<td>1</td>').join('')}</tr><tr><td>B</td>${labels.map(() => '<td>2</td>').join('')}</tr></tbody></table>`;
      HP.tables.enhance(document.body);
      press(label);
      return state(label);
    };
    expect(first(['IP', 'ER', 'K'], 'ER')).toBe('ascending');
    expect(first(['W', 'ERA'], 'ERA')).toBe('ascending');
    expect(first(['AB', 'HR'], 'HR')).toBe('descending');
    expect(first(['C/ATT', 'INT'], 'INT')).toBe('ascending');
    expect(first(['INT', 'YDS'], 'INT')).toBe('descending');
    expect(first(['MIN', 'TO'], 'TO')).toBe('ascending');
    expect(first(['AB', 'OBA'], 'OBA')).toBe('ascending'); // what batters did against a pitcher
    expect(first(['SV', 'BLSV'], 'BLSV')).toBe('ascending');
  });
  it('leaves a table with one row as it is', () => {
    document.body.innerHTML = '<table data-sort="one"><thead><tr><th>G</th></tr></thead><tbody><tr><td>1</td></tr></tbody></table>';
    HP.tables.enhance(document.body);
    expect(document.querySelector('button')).toBeNull();
  });
});

describe('the key to the abbreviations', () => {
  const read = (html) => { const d = document.createElement('div'); d.innerHTML = html; return [...d.querySelectorAll('dl div')].map((x) => [x.querySelector('dt').textContent, x.querySelector('dd').textContent]); };
  it('lists each abbreviation once, joining different meanings and leaving out ones that say nothing', () => {
    expect(read(HP.tables.legend('k', [['G', 'Goals.'], ['G', 'Goals'], ['YDS', 'Passing yards'], ['YDS', 'Rushing yards'], ['Sacks', 'sacks'], ['X', '']])))
      .toEqual([['G', 'Goals'], ['YDS', 'Passing yards / Rushing yards']]);
    expect(HP.tables.legend('k', [['X', undefined]])).toBe('');
  });
  it('escapes what a feed says', () => {
    expect(HP.tables.legend('k', [['<b>', '<img src=x>']])).not.toMatch(/<b>|<img/);
  });
  it('spells out standings columns for the sport', () => {
    expect(read(HP.tables.standingsKey('k', 'hockey', ['W', 'DIFF']))).toEqual([['W', 'Wins'], ['DIFF', 'Goals for minus goals against']]);
    expect(read(HP.tables.standingsKey('k', 'baseball', ['DIFF']))).toEqual([['DIFF', 'Scored minus allowed']]);
  });
  it('puts an info button in the card header, and takes it away with the key', () => {
    document.body.innerHTML = `<section class="card"><div class="card-h"><h2>S</h2><button data-act="open-full">F</button></div><div data-body>${HP.tables.legend('k', [['G', 'Goals']], '<p>marks</p>')}</div></section>`;
    const body = document.querySelector('[data-body]');
    HP.tables.enhance(body);
    HP.tables.enhance(body);
    const buttons = document.querySelectorAll('.st-info');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].nextElementSibling.dataset.act).toBe('open-full');
    expect(buttons[0].getAttribute('popovertarget')).toBe(document.querySelector('.st-key').id);
    body.innerHTML = '';
    HP.tables.enhance(body);
    expect(document.querySelector('.st-info')).toBeNull();
  });
  it('still shows marks when no abbreviation needs explaining', () => {
    expect(HP.tables.legend('k', [], '<p>marks</p>')).toContain('<p>marks</p>');
  });
  it('keeps an open key open under its button through a redraw, and closes it with Escape', () => {
    const html = HP.tables.legend('open', [['G', 'Goals']]);
    document.body.innerHTML = `<section class="card"><div class="card-h"></div><div data-body>${html}</div></section>`;
    const body = document.querySelector('[data-body]');
    // jsdom has no popovers, so stand in for the three parts of one that the page uses.
    let shown = false;
    const popover = () => {
      const key = document.querySelector('.st-key');
      key.showPopover = () => { shown = true; };
      key.hidePopover = () => { shown = false; };
      key.matches = (q) => (q === ':popover-open' ? shown : Element.prototype.matches.call(key, q));
      return key;
    };
    HP.tables.enhance(body);
    const toggle = Object.assign(new Event('toggle'), { newState: 'open' });
    const first = popover();
    shown = true;
    first.dispatchEvent(toggle);
    expect(first.style.top).not.toBe('');
    body.innerHTML = html; // drawn again, closed
    shown = false;
    const again = popover();
    HP.tables.enhance(body);
    expect(shown).toBe(true);
    window.dispatchEvent(new Event('scroll'));
    expect(again.style.left).not.toBe('');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
    expect(shown).toBe(false);
    expect(document.activeElement).toBe(document.querySelector('.st-info'));
  });
});
