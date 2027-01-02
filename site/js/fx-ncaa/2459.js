/* Northern Illinois's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { arch, trees, hall, tower, loom, wolf, belfry, chant } = K;
  K.college('2459', {
    glow: '#c8102e', eyebrow: 'Forward, together', icon: 'dog-face', neon: ['#ff7a8a', 'corn'],
    // Altgeld Hall, the limestone castle over the East Lagoon.
    town: ['#1a0608', '#ffe0a8', (S) => {
      const o = { c: '#cdbf9c', d: '#9c9070', t: '#e0d4b4', r: '#8a3a2a' };
      return hall(10, 280, 480, { ...o, rt: 'battle', win: 'l', fl: 3, n: 12 }) + [[6, 44, 420], [104, 84, 380], [252, 44, 420]].map(([x, w, y]) => tower(x, w, y, { ...o, top: 'crown', slits: 2 })).join('') + arch(128, 530, 36, 70, '#2a2018') + trees(S, [[700, 50], [800, 70], [920, 60]], '#1c3a2c');
    }, false],
    scene(S) {
      // A black and white sled dog with ice-blue eyes, and the victory bell to go with him.
      S.wash('#c8102e', 1.2);
      loom(S, (a) => wolf(a, { f: '#22252e', fd: '#101218', k: '#07080c', m: '#fff', iris: '#7fc8ff' }), { scale: 0.47 });
      belfry(S, 800, { k: 0.72, y: 450 });
      S.fall('snowflake', 18, 12, 26);
      chant(S, ['GO', 'HUSKIES!'], { y: 40, size: 84, colors: ['#fff', '#ff7a8a'], step: 12 });
      S.confetti(['#c8102e', '#111', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
