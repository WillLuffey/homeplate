/* South Dakota State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, gallop, hare, line, chant } = K;
  K.college('2571', {
    glow: '#0033a0', eyebrow: 'Get your jacks up', icon: 'rabbit-face', neon: ['#ffe14d', 'bell'],
    // The Coughlin Campanile, 165 feet of white limestone over Brookings.
    town: ['#040f2c', '#ffe0a8', () => P('M104 600L112 300H156L164 600Z', '#f3ead6') + P('M146 300H156L164 600H150Z', '#c0b498') + row(3, 116, 13, (x) => arch(x, 316, 9, 54, '#2a2420')) + R(106, 290, 56, 12, '#fffaf0') + P('M112 290L134 236L156 290Z', '#5f9a8c') + line('M134 238V214', '#e8c474', 3) + row(4, 400, 46, (y) => R(130, y, 7, 24, '#8a8068')) + hall(190, 120, 520, { c: '#a8523a', rt: 'hip', fl: 2 }) + hall(750, 210, 510, { c: '#a8523a', rt: 'hip', fl: 2, n: 7 }) + row(22, 620, 16, (x) => line(`M${x} 600Q${x + 4} 578 ${x + 8} 562`, '#c9a84a', 4)), false],
    scene(S) {
      // Forty miles an hour, ten feet a bound, and there is a whole prairie of them.
      S.wash('#ffd100', 0.9);
      gallop(S, (k, i) => hare(k, { f: ['#c9a87a', '#a88558', '#dcc098'][i % 3], fd: '#8a6a44' }), { w: 270, y: 426, count: 4, gap: 230, t: 0.34, dust: '#e0d090' });
      S.fall('snowflake', 14, 12, 24);
      S.rise('musical-note', 8, 20, 36);
      chant(S, ['GO', 'BIG.', 'GO BLUE.', 'GO JACKS!'], { y: 46, size: 52, colors: ['#ffe14d', '#fff', '#8fb8ff', '#ffe14d'], step: 8 });
      S.confetti(['#0033a0', '#ffd100', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
