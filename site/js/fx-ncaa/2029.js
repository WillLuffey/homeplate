/* Arkansas-Pine Bluff's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { trees, cat, hall, tower, loom, embers, chant } = K;
  K.college('2029', {
    glow: '#8a6a10', eyebrow: 'Golden Lions', icon: 'bell', neon: ['#ffe08a', 'crown'],
    // The brick Bell Tower in the middle of the yard, and Caldwell Hall behind it.
    town: ['#120e06', '#ffe0a8', (S) => hall(20, 90, 520, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 3 }) + tower(130, 60, 330, { c: '#a8523a', d: '#7c3826', t: '#f3ead6', bel: 2, bh: 60, clk: 1, top: 'pyr', th: 54, slits: 2 }) + hall(210, 90, 520, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 3 }) + hall(720, 240, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, fl: 3, n: 9 }) + trees(S, [[690, 46]], '#1c3a2a'), false],
    scene(S) {
      // The mane is gold all the way through. When he opens up, they hear it in Little Rock.
      S.wash('#c9970a', 1.3); S.spots('#ffe08a', 4);
      loom(S, (a) => cat(a, { st: '', f: ['#9a6a1a', '#e0a020', '#f5cf6a'], ear: '#9a6a1a', br: '#e8b840', sh: '#9a6a1a', ch: '#fff6e2', lidc: '#e0a020', iris: ['#fff6c0', '#e8a31e', '#8a4a0a'], mane: '#1a1612', maneD: '#c9970a' }), { scale: 0.44 });
      embers(S, 480, 540, ['#ffd23f', '#e8a31e'], 24, 440);
      chant(S, ['GO', 'LIONS!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#eeb310', '#15151a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
