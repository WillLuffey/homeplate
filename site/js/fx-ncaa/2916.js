/* Incarnate Word's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, hall, tower, swoop, LOOP, line, dot, chant, far } = K;
  K.college('2916', {
    glow: '#9a0a1a', eyebrow: 'A million lights', icon: 'christmas-tree', neon: ['#ffd0a0', 'bulb'],
    // San Antonio's Tower of the Americas, and the red-roofed brick of Incarnate Word above the river's headwaters.
    town: ['#14060a', '#ffe0a8', () => hall(20, 260, 490, { c: '#c9a878', d: '#96784c', t: '#f0e4cc', r: '#a8402a', rt: 'hip', rh: 34, win: 'a', fl: 3, n: 9 }) + tower(112, 56, 390, { c: '#c9a878', d: '#96784c', t: '#f0e4cc', r: '#a8402a', bel: 2, win: 'a', top: 'pyr', th: 50 }) + P('M836 600L842 330H852L858 600Z', '#dfe0e6') + P('M810 322L822 300H872L884 322L872 340H822Z', '#c9ced8') + R(818, 314, 58, 8, '#ffe0a8') + line('M847 300V250', '#dfe0e6', 4) + [[740, 60, 480], [890, 70, 460]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a2430') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 14, 8, 580 - y, LIT, 'opacity=".4"'))).join(''), false],
    scene(S) {
      // Every winter they hang more than a million lights on this campus. The cardinal is the switch.
      S.wash('#c81a2a', 1.2);
      const on = (d) => S.kf(`0%,${d}%{opacity:.12}${d + 2}%,92%{opacity:1}100%{opacity:.12}`), cs = ['#ffd23f', '#ff4a4a', '#5ad0ff', '#6aff8a', '#ff8af0'];
      far(S, row(7, 0, 1, (_, r) => { const k = on(14 + r * 4), y = 388 + r * 30; return `<path d="M-10 ${y}Q120 ${y + 50} 240 ${y}T480 ${y}T720 ${y}T970 ${y}" stroke="#2a4a34" stroke-width="3" fill="none"/><g style="animation:${k} ${LOOP}s linear infinite">${row(33, 0, 30, (x, i) => { const yy = n(y + 24 * Math.sin(((x % 240) / 240) * Math.PI) * (Math.floor(x / 240) % 2 ? -1 : 1)); return `<circle cx="${x}" cy="${yy}" r="12" fill="${cs[(i + r) % 5]}" opacity=".25"/>` + dot(x, yy, 5.5, cs[(i + r) % 5]); })}</g>`; }));
      swoop(S, { hd: '#e0202a', hdEdge: '#8a0a12', brow: '#ff6a5a', c1: '#ff4a4a', c2: '#c8141e', fe: '#e0202a', ed: '#6a060c', tip: '#4a0408', arm: '#a80e18', armHi: '#ff9a8a', tail: '#e0202a', tailHi: '#ff8a7a', band: '#6a060c', chest: '#f05040', side: '#a80e18', streak: '#8a0a12', bib: '#15100f' }, { w: 560, y: 286 });
      chant(S, ['GO', 'CARDINALS!'], { y: 42, size: 80, colors: ['#ffd0a0', '#fff'], step: 12 });
      S.confetti(['#cb333b', '#fff', '#15151a'], 14);
    },
  });
})(window.HP.fxKit);
