/* Sam Houston's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, cat, hall, tower, portico, pines, loom, rake, eyesUp, chant } = K;
  K.college('2534', {
    glow: '#fe5100', eyebrow: 'Eat \'em up, Kats', icon: 'paw-prints', neon: ['#ffc090', 'lonestar'],
    // Austin Hall, oldest college building west of the Mississippi still in use, on its hilltop.
    town: ['#1f0c04', '#ffe0a8', () => P('M-20 600V550Q150 500 330 560L380 600Z', '#2f4a30') + `<g transform="translate(0 -46)">${hall(50, 200, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 7, gap: [104, 196] })}${portico(108, 84, 488, { cols: 4, h: 30 })}${tower(134, 32, 424, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#4a5060', bel: 2, top: 'dome', th: 24 })}</g>` + P('M-20 600V584Q150 540 360 600Z', '#3a5a3a') + pines([[680, 210], [724, 250], [770, 230], [816, 260], [864, 220], [906, 240]], '#1a3a26'), false],
    scene(S) {
      // Nobody agrees what a Bearkat is. It is orange, it has teeth, and it is coming out of the Piney Woods.
      S.wash('#fe5100', 1.3);
      eyesUp(S, '#ffd23f', [[130, 430, 13], [820, 440, 15], [740, 500, 12]]);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#8a3208', '#f0681a', '#ffa05a'], ear: '#c04a0c', br: '#f88a3a', sh: '#a83c08', ch: '#fff3e2', tuft: '#1a1014', lidc: '#f0681a', iris: ['#fff', '#8fe0ff', '#1f6ab0'] }), { scale: 0.5 });
      rake(S, '#fe5100', '#fff');
      chant(S, ['EAT ’EM', 'UP', 'KATS!'], { y: 42, size: 74, colors: ['#fff', '#ffc090', '#fff'], step: 10 });
      S.confetti(['#fe5100', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
