/* Colorado College's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, cat, hall, tower, peaks, loom, chant, far } = K;
  K.college('2144', {
    glow: '#6a4a0a', eyebrow: 'Tigers at altitude', icon: 'snow-capped-mountain', neon: ['#ffe08a', 'picks'],
    // Cutler Hall's stone and steep spire in Colorado Springs, and the red fins of Garden of the Gods under Pikes Peak.
    town: ['#140c06', '#ffe0a8', () => hall(20, 220, 500, { c: '#c9a888', d: '#96785c', t: '#e6d8c0', r: '#4a5060', rt: 'gable', rh: 50, win: 'l', fl: 2, n: 7 }) + tower(110, 46, 420, { c: '#c9a888', d: '#96785c', t: '#e6d8c0', r: '#4a5060', bel: 2, win: 'l', top: 'spire', th: 90 }) + P('M700 600L724 470L750 430L768 490L790 400L820 360L836 450L852 420L880 390L900 480L930 450L960 600Z', '#c8603a') + P('M790 400L820 360L836 450L826 600H800ZM880 390L900 480L896 600H870Z', '#a04426'), false],
    scene(S) {
      // Six thousand feet up, and the tiger is the only one in town who is not out of breath.
      S.wash('#c8901a', 1.2);
      far(S, peaks([[300, 420, 1.1], [500, 310, 1.6], [720, 410, 1.1]], '#5a5a7a', '#3c3c58', 0.45));
      loom(S, (a) => cat(a, { iris: ['#fff6c0', '#ffc23a', '#8a4a0a'] }), { scale: 0.43 });
      S.fall('snowflake', 18, 16, 32);
      chant(S, ['GO', 'TIGERS!'], { y: 38, size: 94, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#c9a23a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
