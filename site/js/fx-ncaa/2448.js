/* North Carolina A&T's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { trees, hall, portico, loom, bulldog, strikes, pyro, chant } = K;
  K.college('2448', {
    glow: '#0a2a8a', eyebrow: 'Aggie pride', icon: 'dog-face', neon: ['#ffe08a', 'plow'],
    // The Dudley Building's columns on the Greensboro lawn, and Harrison's brick and arches.
    town: ['#050f2c', '#ffe0a8', (S) => hall(20, 290, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 10, gap: [116, 214] }) + portico(118, 94, 482, { cols: 6, h: 34 }) + hall(740, 220, 500, { c: '#a8523a', t: '#f3ead6', rt: 'flat', win: 'a', fl: 2, n: 7 }) + trees(S, [[700, 60], [350, 40]], '#16352a'), false],
    scene(S) {
      // A furrow of gold fire, ploughed dead straight, and the bulldog standing at the end of it.
      S.wash('#ffb81c', 1.1);
      pyro(S, [60, 190, 330, 630, 770, 900], ['#1a4ac0', '#5a9aff', '#ffe08a'], 280);
      loom(S, (a) => bulldog(a, { f: '#eef0f4', p: '#1a3a8a', collar: '#ffb81c', stud: '#0a2a6a' }), { scale: 0.45, hinge: 480 });
      strikes(S, [110, 850], '#ffd23f', { at: 20, every: 30 });
      chant(S, ['AGGIE', 'PRIDE!'], { y: 38, size: 88, colors: ['#ffe08a', '#8fb8ff'], step: 14 });
      S.confetti(['#004684', '#fdb927', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
