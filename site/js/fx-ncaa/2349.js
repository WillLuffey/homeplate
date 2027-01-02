/* UMass Lowell's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hall, tower, water, up, drift, swoop, dot, chant } = K;
  K.college('2349', {
    glow: '#1a4a9a', eyebrow: 'Mill City', icon: 'water-wave', neon: ['#ff9aa8', 'gearwheel'],
    // The Boott Mills' brick clock tower, and the long mill walls standing in the Merrimack canals.
    town: ['#06102a', '#ffe0a8', () => {
      const o = { c: '#a04a36', d: '#743122', t: '#d8c3a0', r: '#4a3436' };
      return hall(0, 130, 480, { ...o, rt: 'flat', fl: 4, n: 6 }) + tower(130, 54, 380, { ...o, clk: 1, bel: 2, top: 'dome', th: 46 }) + hall(184, 110, 480, { ...o, rt: 'flat', fl: 4, n: 5 }) + hall(740, 230, 500, { ...o, rt: 'flat', fl: 3, n: 9 }) + tower(880, 30, 380, { ...o, top: 'flat', taper: 5 });
    }, false],
    scene(S) {
      // A wheel like this once turned every loom in Lowell. Today it throws up a hawk.
      S.wash('#1a5ab8', 1.2);
      const turn = S.kf('to{rotate:360deg}');
      up(S, `<g style="transform-origin:480px 560px;animation:${turn} 7s linear infinite"><circle cx="480" cy="560" r="176" fill="none" stroke="#6a4226" stroke-width="18"/><circle cx="480" cy="560" r="128" fill="none" stroke="#8a5a34" stroke-width="10"/>${row(12, 0, 30, (a) => `<g transform="rotate(${a} 480 560)">${R(474, 380, 12, 180, '#7a4e2c')}${R(446, 366, 68, 18, '#a86f3c')}</g>`)}${dot(480, 560, 30, '#3a2414')}</g>`, false, 380);
      water(S, '#2a6aa8', 66); drift(S, dot(10, 10, 8, '#dff2ff'), 20, 20, 26, { lo: 8, hi: 18, rise: true, dur: [2, 4] });
      swoop(S, { c1: '#3a6ab0', c2: '#1f4a8a', fe: '#2a5aa0', ed: '#0f2a5a', tip: '#0a1a3a', arm: '#1a3f7a', armHi: '#7fb0ff', tail: '#c8202c', tailHi: '#ff6a72', band: '#7a0a14' }, { w: 540, y: 296 });
      chant(S, ['GO', 'RIVER', 'HAWKS!'], { y: 42, size: 76, colors: ['#8fb8ff', '#fff', '#ff9aa8'], step: 10 });
      S.confetti(['#0469b1', '#cf1f2f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
