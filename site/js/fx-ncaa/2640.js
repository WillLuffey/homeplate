/* Texas Southern's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, cat, LIT, hall, water, loom, breaker, chant } = K;
  K.college('2640', {
    glow: '#6a1020', eyebrow: 'Ocean of Soul', icon: 'water-wave', neon: ['#ffb0b8', 'wings'],
    // Houston's glass towers beyond Third Ward, and Hannah Hall out front.
    town: ['#14060c', '#ffe0a8', () => [[690, 50, 360], [746, 60, 270], [812, 46, 320], [864, 70, 390]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3a5a') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 12, 8, 570 - y, LIT, 'opacity=".45"'))).join('') + P('M746 270L776 240L806 270Z', '#2a3a5a') + hall(20, 260, 500, { c: '#d8c8a8', d: '#a8987a', t: '#f6f0e2', rt: 'flat', fl: 3, n: 10, gap: [116, 186] }) + R(118, 470, 66, 130, '#e6dcc4') + row(4, 128, 14, (x) => R(x, 486, 7, 112, '#3a2a2a')), false],
    scene(S) {
      // The band is the tide. It comes in maroon, and the tiger rides it.
      S.wash('#9a1a30', 1.2);
      breaker(S, { c: '#8a1428', hi: '#ff8a9a' });
      loom(S, (a) => cat(a, { iris: ['#fff', '#ff9a5a', '#8a2a0a'] }), { scale: 0.42, x: 330, y: 340 });
      water(S, '#6a1020', 54); S.rise('musical-note', 10, 22, 44);
      chant(S, ['T-S-U!', 'TIGERS!'], { y: 40, size: 80, colors: ['#ffb0b8', '#fff'], step: 12 });
      S.confetti(['#860038', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
