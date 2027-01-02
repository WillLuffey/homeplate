/* Utah Valley's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, LIT, peaks, pines, loom, bear, rake, chant, far } = K;
  K.college('3084', {
    glow: '#1f4a2c', eyebrow: 'Wolverine country', icon: 'evergreen-tree', neon: ['#a8ffc0', 'claw'],
    // The Fulton Library's glass front under Mount Timpanogos.
    town: ['#061a0e', '#ffe0a8', () => R(20, 450, 260, 150, '#a8604a') + R(90, 420, 120, 180, '#4a7a90') + row(6, 96, 19, (x) => R(x, 428, 15, 164, '#9fd0e0')) + R(80, 412, 140, 10, '#e6e0d0') + row(3, 28, 20, (x) => R(x, 466, 12, 120, LIT)) + row(3, 222, 20, (x) => R(x, 466, 12, 120, LIT)) + pines([[690, 180], [740, 220], [800, 190], [860, 230], [920, 200]], '#14381f'), false],
    scene(S) {
      // Thirty-five pounds, and it will take the carcass off a grizzly. Mind your fingers.
      far(S, peaks([[220, 380, 1.3], [460, 330, 1.1], [620, 350, 1.1], [820, 380, 1.3]], '#5a7a8a', '#3a5464', 0.5));
      S.wash('#1f6a3a', 1.3);
      loom(S, (a) => bear(a, { f: '#3a2618', fd: '#1f130b', m: '#c9a070', hi: '#a87c4c', iris: '#a8ff5a', k: '#0c0806' }), { scale: 0.44 });
      rake(S, '#1f6a3a', '#dfffe8');
      S.fall('snowflake', 16, 12, 26);
      chant(S, ['GO', 'WOLVERINES!'], { y: 42, size: 74, colors: ['#a8ffc0', '#fff'], step: 12 });
      S.confetti(['#1f6a3a', '#111', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
