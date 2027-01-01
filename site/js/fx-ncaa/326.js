/* Texas State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, cat, hall, tower, water, up, loom, chant } = K;
  K.college('326', {
    glow: '#7a2038', eyebrow: 'Eat \'em up, Cats', icon: 'star', neon: ['#ffb0c0', 'guitarra'],
    // Old Main, the red-roofed Victorian Gothic castle on the hill above the San Marcos River.
    town: ['#1a080c', '#ffe0a8', (S) => {
      const o = { c: '#e0cfa4', d: '#b0a078', t: '#f0e4c4', r: '#a82a20' };
      return P('M-20 600Q140 480 330 560L360 600Z', '#1f4a34') + hall(40, 220, 430, { ...o, rt: 'hip', rh: 54, win: 'l', fl: 2, n: 8 }) + [[40, 40, 380, 80], [126, 48, 340, 100], [222, 38, 380, 80]].map(([x, w, y, th]) => tower(x, w, y, { ...o, bel: 2, win: 'l', top: 'spire', th, slits: 1 })).join('') + trees(S, [[20, 30], [290, 50], [330, 34], [690, 60], [780, 80], [880, 70], [950, 60]], '#1c4a30');
    }, false],
    scene(S) {
      // A bobcat comes up over a spring-fed river clear enough to see the bottom of.
      S.wash('#7a2038', 1.5);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#8a5a34', '#c08a56', '#dcb488'], ear: '#8a5a34', br: '#ca9662', sh: '#8a5a34', ch: '#fbf0dc', tuft: '#15151a', lidc: '#c08a56', iris: ['#fff6c0', '#e8c040', '#8a6a10'] }), { scale: 0.5 });
      water(S, '#2a9a94', 44);
      K.cross(S, 'fish', { y: 556, w: 46, count: 4, gap: 8, start: 20, dur: 46 });
      chant(S, ['EAT', '’EM', 'UP', 'CATS!'], { y: 42, size: 74, colors: ['#fff', '#ffb0c0'], step: 8 });
      S.confetti(['#501214', '#d8c49c', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
