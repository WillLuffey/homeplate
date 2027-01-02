/* Western Carolina's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, cat, hall, tower, pines, loom, smoke, chant, far } = K;
  K.college('2717', {
    glow: '#4a1a7a', eyebrow: 'Smoky Mountain cats', icon: 'fog', neon: ['#d8b8ff', 'claw'],
    // The Alumni Tower's brick and white clock in Cullowhee, deep in the Smokies.
    town: ['#0c0620', '#ffe0a8', () => tower(140, 54, 380, { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#4a5060', clk: 1, bel: 2, win: 'a', top: 'pyr', th: 60 }) + hall(20, 120, 510, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 26, fl: 2, n: 4 }) + hall(200, 80, 530, { c: '#a8523a', t: '#fff', rt: 'flat', fl: 1, n: 3 }) + pines([[730, 210], [780, 250], [850, 230], [910, 260]], '#1a1a3a'), false],
    scene(S) {
      // The smoke on these mountains is only fog. The eyes in it are not.
      S.wash('#6a2ab0', 1.3);
      far(S, P('M-20 600V430Q140 380 280 420Q440 350 600 410Q760 370 980 430V600Z', '#5a4a9a') + P('M-20 600V480Q200 430 400 470Q600 420 980 480V600Z', '#40327a') + P('M-20 600V540Q260 490 520 530T980 530V600Z', '#281e54'));
      loom(S, (a) => cat(a, { st: 'plain', f: ['#8a5a2e', '#c8945a', '#ecc896'], ear: '#8a5a2e', br: '#d8a870', sh: '#8a5a2e', ch: '#fff6e6', lidc: '#c8945a', iris: ['#f0dcff', '#b06aff', '#4a1a8a'] }), { scale: 0.43 });
      smoke(S, ['#d8c8f4', '#b8a0e8'], 16);
      chant(S, ['GO', 'CATS!'], { y: 38, size: 100, colors: ['#d8b8ff', '#ffe08a'], step: 12 });
      S.confetti(['#592c88', '#c1a875', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
