/* Colgate's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, glow, hall, dome, up, embers, torch, chant, far } = K;
  K.college('2142', {
    glow: '#7a0a24', eyebrow: 'Thirteen torches', icon: 'fire', neon: ['#ffb0b8', 'candle'],
    // Colgate Memorial Chapel's gold cupola at the top of the hill, over stone halls and Taylor Lake.
    town: ['#140608', '#ffe0a8', (S) => P('M-20 600V540Q160 470 360 560L400 600Z', '#1c3a2a') + hall(40, 240, 480, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a5060', rt: 'hip', rh: 30, win: 'a', fl: 2, n: 8, gap: [112, 198] }) + R(114, 440, 84, 160, '#9a9488') + P('M106 442L156 406L206 442Z', '#e6e0d0') + R(138, 360, 36, 50, '#f6f0e2') + dome(156, 360, 24, { c: '#e8b71e', t: '#f6f0e2', drum: 16 }) + hall(740, 220, 510, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a5060', rt: 'gable', rh: 40, win: 'a', fl: 2, n: 7 }) + trees(S, [[700, 50]], '#1c3a2a'), false],
    scene(S) {
      // Thirteen men, thirteen dollars, thirteen prayers. Two hundred years on, thirteen torches come down the hill.
      S.wash('#a00a2a', 1.3);
      up(S, row(13, 48, 72, (x, i) => torch(S, x, 110 + Math.round(70 * Math.sin((i / 12) * Math.PI)), { cs: ['#ff5a1f', '#ffd23f'] })), true, 300);
      embers(S, 480, 540, ['#ffd23f', '#ff6a1f', '#fff'], 40, 460);
      far(S, glow(480, 520, 440, 130, '#ff7a3a', 0.5));
      chant(S, ['GO', '’GATE!'], { y: 38, size: 94, colors: ['#ffb0b8', '#ffd87a'], step: 12 });
      S.confetti(['#821019', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
