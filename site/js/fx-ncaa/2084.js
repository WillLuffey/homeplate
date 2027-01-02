/* Buffalo's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hall, tower, portico, loom, horned, W, H, chant } = K;
  K.college('2084', {
    glow: '#005bbb', eyebrow: 'Horns up', icon: 'ox', neon: ['#8fc8ff', 'snowflake'],
    // Hayes Hall's stone front and white clock tower, and the grain elevators on the lake.
    town: ['#071a33', '#ffe0a8', () => {
      const o = { c: '#c9c0aa', d: '#9a917a', t: '#e6e0d0', r: '#a8482f' };
      return hall(20, 250, 490, { ...o, rt: 'hip', rh: 34, fl: 3, n: 10, gap: [110, 180] }) + portico(106, 78, 500, { c: '#f6f0e2', d: o.d, cols: 4, h: 26 }) + R(118, 430, 54, 44, '#f6f0e2') + tower(126, 38, 380, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 34 }) + row(6, 720, 36, (x) => R(x, 420, 34, 180, '#aab4c4') + R(x + 24, 420, 10, 180, '#7d889c')) + R(760, 372, 110, 50, '#8d98ad');
    }, false],
    scene(S) {
      // Lake effect: a wall of snow, then the bull that was behind it.
      S.wash('#005bbb', 1.3);
      loom(S, (a) => horned(a, { horn: 'bull', f: '#3a4a6a', fd: '#212d47', iris: '#8fd0ff', ring: '#c9ced8' }), { scale: 0.46, y: 326, roar: false });
      S.fall('snowflake', 36, 12, 34, [1.4, 2.6], 360, true);
      const drift1 = S.kf('from{translate:0 0}to{translate:-480px 0}');
      S.svg(`<path d="M-20 560q60 -40 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0V640H-20Z" fill="#eef4fb" style="animation:${drift1} 6s linear infinite"/>`, 0, 0, W, H, '', true);
      chant(S, ['LET’S', 'GO', 'BUFFALO'], { y: 42, size: 72, colors: ['#8fc8ff', '#fff', '#8fc8ff'], step: 10 });
      S.confetti(['#005bbb', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
