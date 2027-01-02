/* Bucknell's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, arch, row, hills, bison, hall, tower, portico, gallop, orb, chant } = K;
  K.college('2083', {
    glow: '#e86a10', eyebrow: '’Ray Bucknell', icon: 'bison', neon: ['#8fb8ff', 'horseshoe'],
    // Bertrand Library's white lantern over the Lewisburg hills, and the gates of Christy Mathewson's stadium.
    town: ['#061026', '#ffe0a8', () => hills([[60, 560], [240, 520], [420, 580], [700, 570], [960, 540]], '#16352a') + hall(30, 250, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 9, gap: [110, 198] }) + portico(112, 84, 472, { cols: 6, h: 30 }) + tower(136, 38, 390, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'spire', th: 60 }) + [720, 880].map((x) => R(x, 470, 44, 130, '#a8523a') + R(x - 6, 460, 56, 14, '#f6f0e2')).join('') + row(4, 772, 27, (x) => arch(x, 510, 22, 90, '#2a3a5a')) + R(764, 496, 116, 10, '#f6f0e2'), false],
    scene(S) {
      // The gates are open and nobody thought to close them. Orange sky, blue hills, a ton of bison each.
      orb(S, 480, 430, 150, '#ff8a3a'); S.wash('#e86a10', 1.3);
      gallop(S, (k) => bison(k), { w: 400, y: 356, count: 2, gap: 460, t: 0.5, dust: '#e8b88a' });
      S.stripes('#e87722', '#003865', 18);
      chant(S, ['’RAY', 'BUCKNELL!'], { y: 42, size: 80, colors: ['#ffb070', '#8fb8ff'], step: 12 });
      S.confetti(['#e87722', '#003865', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
