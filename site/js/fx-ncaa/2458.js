/* Northern Colorado's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, trees, hall, peaks, drift, loom, bear, strikes, dot, chant, far } = K;
  K.college('2458', {
    glow: '#013c65', eyebrow: 'Bear country', icon: 'bear', neon: ['#ffe08a', 'boot'],
    // Michener Library, ten storeys of concrete on the plains, with Longs Peak to the west.
    town: ['#04142a', '#ffe0a8', (S) => R(60, 330, 170, 270, '#c9c0ac') + row(9, 70, 17, (x) => R(x, 344, 8, 250, '#3a4a5a')) + R(54, 320, 182, 12, '#e6dfcc') + R(40, 560, 210, 40, '#e6dfcc') + hall(750, 210, 510, { c: '#a8523a', rt: 'hip', fl: 2, n: 7 }) + trees(S, [[290, 46], [700, 50]], '#1a3f2c'), false],
    scene(S) {
      // Hail the size of baseballs over Greeley, and one bear who has decided it is refreshing.
      far(S, peaks([[420, 360, 1.5], [700, 400, 1.3]], '#4a6a8a', '#34506e', 0.5));
      S.wash('#f6b000', 1);
      strikes(S, [110, 860], '#ffe08a', { at: 10, every: 30 });
      loom(S, (a) => bear(a, { f: '#2a2a34', fd: '#16161e', m: '#c9a070', hi: '#4a4a5a', iris: '#ffc72e', k: '#08080c' }), { scale: 0.46 });
      drift(S, dot(15, 15, 12, '#e9f4ff') + dot(11, 11, 5, '#fff'), 30, 30, 34, { lo: 12, hi: 26, dur: [0.9, 1.5], front: true });
      chant(S, ['GO', 'BEARS!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#013c65', '#f6b000', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
