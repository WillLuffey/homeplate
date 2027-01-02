/* Lipscomb's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, bison, LIT, hall, portico, gallop, chant } = K;
  K.college('288', {
    glow: '#3a1a7a', eyebrow: 'The herd is loose', icon: 'musical-notes', neon: ['#ffd88a', 'bison'],
    // Lipscomb's Allen Bell Tower, and Nashville's two-eared tower up the road.
    town: ['#0c0620', '#ffe0a8', () => hall(20, 250, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9 }) + portico(70, 84, 490, { cols: 4, h: 30 }) + R(206, 380, 14, 220, '#a8523a') + R(246, 380, 14, 220, '#7c3826') + R(200, 366, 66, 18, '#f6f0e2') + P('M200 366L233 320L266 366Z', '#4a5060') + R(206, 440, 54, 10, '#f6f0e2') + P('M226 420Q226 396 233 394Q240 396 240 420L246 428H220Z', '#e8b838') + P('M790 600V360L796 300L810 350H866L880 300L886 360V600Z', '#3a4868') + row(5, 800, 17, (x) => R(x, 376, 7, 220, LIT, 'opacity=".5"')) + [[720, 56, 460], [900, 60, 430]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a2448')).join(''), false],
    scene(S) {
      // Three tons of music lovers, right down the middle of Belmont Boulevard. The bells set the tempo.
      S.wash('#5a2ab0', 1.2);
      gallop(S, (k, i) => bison(k), { w: 420, y: 344, count: 3, gap: 430, t: 0.48, dust: '#c8b0e8' });
      S.rise('musical-note', 12, 24, 44);
      chant(S, ['GO', 'BISONS!'], { y: 38, size: 90, colors: ['#ffd88a', '#fff'], step: 12 });
      S.confetti(['#331e54', '#f4aa00', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
