/* Stats tables: press a column heading to sort, and a key that spells out the abbreviations.
   Sorting reorders the rows already on the page. What was picked lasts until the page is closed. */
(function (HP) {
  'use strict';
  const picks = new Map(); // table key -> { col, label, step }: step 1 is best first, 2 the other way round
  const open = new Set(); // keys that were left open
  const esc = (s) => HP.esc(s);

  const LOW = /^(l|otl|gb|ga|ra|gaa|era|whip|qual|to|pf|fc|yc|rc|fum|lost|oba|oobp|oslug|oops|blsv)$/i; // the smaller number is the better one
  /* The same letters are good for one side of the ball and bad for the other, so these depend on the table's other headings. */
  const LOW_IN = [
    [/^(ip|era)$/i, /^(h|r|er|bb|hr)$/i], // pitching
    [/^(c\/att|cmp)$/i, /^(int|sacks?)$/i], // passing
  ];
  const lowerIsBetter = (label, labels) => LOW.test(label) || LOW_IN.some(([mark, low]) => low.test(label) && labels.some((l) => mark.test(l)));
  const RECORD = /^(home|away|road|div|conf|overall|record|l10)$/i; // "12-3-1" is ordered by how often it was a win
  /** The number a cell stands for, or NaN (text, a dash, a hidden value). */
  function value(text, label = '') {
    const t = String(text).replace(/,/g, '').trim();
    if (t === '-' && /^gb$/i.test(label)) return 0; // the leader
    let m = /^([▲▼])(\d+)/.exec(t);
    if (m) return m[1] === '▲' ? +m[2] : -m[2];
    m = /^([WLT])(\d+)$/.exec(t);
    if (m) return m[1] === 'W' ? +m[2] : m[1] === 'L' ? -m[2] : 0;
    m = /^(\d+):(\d\d)$/.exec(t);
    if (m) return m[1] * 60 + +m[2];
    m = /^(\d+)-(\d+)(?:-(\d+))?(?:,.*)?$/.exec(t);
    if (m) {
      if (!RECORD.test(label)) return +m[1];
      const games = +m[1] + +m[2] + +(m[3] || 0);
      return games ? (+m[1] + (m[3] || 0) / 2) / games : NaN;
    }
    m = /^(\d+)\/\d+$/.exec(t);
    if (m) return +m[1];
    return /^[+-]?(\d+\.?\d*|\.\d+)%?$/.test(t) ? parseFloat(t) : NaN;
  }

  /** What a cell or heading says, without rank numbers and screen reader extras. */
  function said(el) {
    const c = el.cloneNode(true);
    c.querySelectorAll('.rk, .sr:not(:only-child), small').forEach((x) => x.remove());
    return c.textContent.trim();
  }

  function order(table) {
    const pick = picks.get(table.dataset.sort);
    const heads = [...table.tHead.rows[0].cells];
    const body = table.tBodies[0];
    const rows = [...body.rows].sort((a, b) => a.dataset.i - b.dataset.i);
    const col = pick && heads[pick.col] && heads[pick.col].dataset.label === pick.label ? pick.col : -1;
    heads.forEach((th, i) => {
      const b = th.querySelector('[data-tsort]');
      if (!b) return;
      th.setAttribute('aria-sort', 'none');
    });
    if (col >= 0) {
      const label = pick.label;
      const texts = new Map(rows.map((r) => [r, r.cells[col] ? r.cells[col].dataset.v ?? said(r.cells[col]) : '']));
      const nums = new Map(rows.map((r) => [r, col ? value(texts.get(r), label) : NaN])); // the first column is a name
      const numeric = rows.some((r) => Number.isFinite(nums.get(r)));
      const first = !numeric || lowerIsBetter(label, heads.map((h) => h.dataset.label || '')) ? 1 : -1;
      const dir = pick.step === 1 ? first : -first;
      heads[col].setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
      rows.sort((a, b) => {
        if (!numeric) return dir * texts.get(a).localeCompare(texts.get(b), undefined, { numeric: true });
        const x = nums.get(a), y = nums.get(b);
        if (Number.isFinite(x) !== Number.isFinite(y)) return Number.isFinite(x) ? -1 : 1; // no number: always last
        return Number.isFinite(x) ? dir * (x - y) : 0;
      });
    }
    // Totals stay at the bottom, whatever the order.
    body.append(...rows.filter((r) => !r.matches('.dt-tot')), ...rows.filter((r) => r.matches('.dt-tot')));
  }

  /** Make the headings of every `table[data-sort]` under `root` sortable and put open keys back. `data-nosort` lists columns to leave alone. */
  function enhance(root) {
    root.querySelectorAll('details.st-key').forEach((d) => { if (open.has(d.dataset.key)) d.open = true; });
    root.querySelectorAll('table[data-sort]').forEach((table) => {
      const body = table.tBodies[0];
      if (table.dataset.on || !table.tHead || !body || [...body.rows].filter((r) => !r.matches('.dt-tot')).length < 2) return;
      table.dataset.on = '1';
      [...body.rows].forEach((r, i) => { r.dataset.i = i; });
      const skip = (table.dataset.nosort || '').split(' ');
      [...table.tHead.rows[0].cells].forEach((th, i) => {
        if (skip.includes(String(i))) return;
        th.dataset.label = said(th);
        th.setAttribute('scope', 'col');
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'dt-sort st-col'; b.dataset.tsort = String(i);
        b.append(...th.childNodes);
        th.append(b);
      });
      order(table);
    });
  }

  /** One press: best first, then the other way round, then back to the order the table came in. */
  const next = (now, col, label) => (!now || now.col !== col || now.label !== label ? { col, label, step: 1 } : now.step === 1 ? { col, label, step: 2 } : null);

  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-tsort]');
    if (!b) return;
    const table = b.closest('table'); const th = b.closest('th');
    const key = table.dataset.sort; const n = next(picks.get(key), +b.dataset.tsort, th.dataset.label);
    if (n) picks.set(key, n); else picks.delete(key);
    order(table);
  });
  document.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.matches && d.matches('details.st-key')) open[d.open ? 'add' : 'delete'](d.dataset.key);
  }, true);

  const INFO = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1 6h2v7h-2Zm0-3h2v2h-2Z"/></svg>';
  /** The key for a table: an info button that opens the list. `pairs` is [[abbreviation, meaning]]; ones that need no explaining are left out. */
  function legend(key, pairs) {
    const found = new Map();
    pairs.forEach(([label, meaning]) => {
      const l = String(label || '').trim(); const m = String(meaning || '').trim().replace(/\.$/, '');
      if (!l || !m || l.toLowerCase() === m.toLowerCase()) return;
      if (!found.has(l)) found.set(l, []);
      if (!found.get(l).includes(m)) found.get(l).push(m);
    });
    if (!found.size) return '';
    return `<details class="st-key" data-key="${esc(key)}"${open.has(key) ? ' open' : ''}><summary data-key="${esc(key)}">${INFO}<span>What do these mean?</span></summary><dl>${[...found].map(([l, m]) => `<div><dt>${esc(l)}</dt><dd>${esc(m.join(' / '))}</dd></div>`).join('')}</dl></details>`;
  }

  /* Standings columns are the app's own (see SPORTS in leagues/espn.js), so their meanings are written here. */
  const STANDINGS = {
    GP: 'Games played', W: 'Wins', L: 'Losses', T: 'Ties', D: 'Draws', OTL: 'Losses in overtime or a shootout', PTS: 'Points in the standings',
    'P%': 'Share of possible points won', PCT: 'Winning percentage', GB: 'Games behind the leader', STRK: 'Current winning or losing streak',
    GD: 'Goal difference', GF: 'Goals for', GA: 'Goals against', PF: 'Points for', PA: 'Points against', RS: 'Runs scored', RA: 'Runs allowed',
    PPG: 'Points scored per game', OPP: 'Points allowed per game', L10: 'Record in the last ten games', Home: 'Record at home', Away: 'Record on the road',
    Div: 'Record against the division', Conf: 'Record against the conference', Overall: 'Record in all games',
  };
  const DIFF = { hockey: 'Goals for minus goals against', football: 'Points for minus points against' };
  const standingsKey = (key, sport, labels) => legend(key, labels.map((l) => [l, l === 'DIFF' ? DIFF[sport] || 'Scored minus allowed' : STANDINGS[l]]));

  HP.tables = { value, record: (l) => RECORD.test(l), enhance, legend, standingsKey, next };
})(window.HP);
