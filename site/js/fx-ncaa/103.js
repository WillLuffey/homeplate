/* Boston College's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, n, hall, tower, drift, swoop, line, dot, chant, fill } = K;
  K.college('103', {
    glow: '#8c2232', eyebrow: 'For Boston', icon: 'eagle', neon: ['#ffd9a0', 'knot'],
    // Gasson Hall, the English Gothic tower on the Heights, with the Back Bay's mirrored tower and the Citgo-lit skyline below.
    town: ['#1c070c', '#ffe0a8', () => {
      const o = { c: '#c2b496', d: '#968a6e', t: '#e0d5ba', r: '#5a5f70' };
      return hall(10, 250, 510, { ...o, rt: 'gable', rh: 40, win: 'l', fl: 1, n: 9 }) + tower(96, 76, 320, { ...o, bel: 2, bh: 96, win: 'l', top: 'pins', th: 70, slits: 2 }) + line('M122 314V300H146V314', '#e0d5ba', 5) + lancet(118, 548, 32, 52, '#3a2e22')
        + [[700, 46, 440], [754, 40, 380], [802, 54, 330], [866, 40, 420], [912, 48, 460]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#33304a', '#3f3b58', '#4a5a86', '#3a3652', '#2f2c44'][i]) + row(3, x + 6, (w - 6) / 3, (a) => R(n(a), y + 12, 6, 580 - y, '#ffe0a8', 'opacity=".45"'))).join('');
    }, false],
    scene(S) {
      // A bald eagle over the Heights and a red bandanna in every hand.
      S.wash('#8c2232', 1.4);
      swoop(S, { hd: '#fff', hdEdge: '#8a96a8', brow: '#c9d2de', bib: '#fff', beak: '#f5b921', cere: '#f5b921', tail: '#fff', tailHi: '#dfe6f0', band: '#fff', fe: '#5a3a24', c1: '#4a2e1c', c2: '#6b4528', arm: '#3e2415', armHi: '#7a5232', ed: '#24140b', tip: '#1c100a', bars: 0, chest: '#4a2e1c', side: '#3e2415', streak: '#7a5232' }, { w: 520 });
      const kerchief = `${P('M4 8Q30 -4 56 8Q52 32 58 54Q30 66 4 54Q10 30 4 8Z', '#c8102e')}${[[18, 20], [42, 20], [30, 32], [18, 44], [42, 44]].map(([x, y]) => dot(x, y, 4, '#fff') + dot(x, y, 2, '#15151a')).join('')}<path d="M10 12Q30 4 50 12Q48 32 52 50Q30 58 10 50Q14 30 10 12Z" fill="none" stroke="#fff" stroke-width="1.500" stroke-dasharray="3 3"/>`;
      drift(S, kerchief, 60, 62, 18, { lo: 30, hi: 54 });
      chant(S, ['FOR', 'BOSTON!'], { y: 40, size: 84, colors: ['#ffd9a0', '#fff'], step: 12 });
      S.confetti(['#8c2232', '#dbcca6'], 14);
    },
  });
})(window.HP.fxKit);
