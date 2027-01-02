/* UC Santa Barbara's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, palmRow, drift, gallop, horse, toss, breaker, dot, svg, chant, far } = K;
  K.college('2540', {
    glow: '#003660', eyebrow: 'Ole, ole', icon: 'flatbread', neon: ['#ffe08a', 'surf'],
    // Storke Tower's sixty-one bells over the lagoon, with the Santa Ynez range behind.
    town: ['#061428', '#ffe0a8', () => R(86, 250, 68, 350, '#e6e0d0') + R(136, 250, 18, 350, '#b0a998') + row(3, 94, 20, (x) => R(x, 262, 12, 60, '#2a2420')) + row(3, 94, 20, (x) => R(x, 340, 5, 250, '#b0a998')) + R(80, 242, 80, 10, '#f6f2ea') + hall(170, 130, 530, { c: '#d8c8a8', rt: 'flat', fl: 1, n: 5 }) + palmRow([[40, 180], [690, 200], [760, 230], [880, 190]]), false],
    scene(S) {
      // First goal of the night and the sky over the lagoon fills with flying tortillas.
      far(S, P('M-20 600V440Q160 400 340 420Q560 370 760 410Q880 400 980 430V600Z', '#3a4a70'));
      S.wash('#febc11', 1.1);
      const tort = `${dot(40, 40, 38, '#d8b070')}${dot(40, 40, 34, '#f3dca8')}${[[24, 28, 6], [50, 22, 4], [56, 46, 7], [32, 54, 5], [42, 38, 3]].map(([x, y, r]) => dot(x, y, r, '#c9925a')).join('')}`;
      toss(S, svg(tort, 80, 80), 76, 76, 30, { lo: 44, hi: 84, every: 2, peak: 30 });
      drift(S, svg(tort, 80, 80), 76, 76, 10, { lo: 30, hi: 56, tilt: 180 });
      gallop(S, (k) => horse(k, { f: '#2a2a3a', fd: '#16161f', hi: '#5a5a70', mane: '#febc11' }), { w: 360, y: 384, t: 0.42, dust: '#f0d8a0' });
      breaker(S, { c: '#0f5a8a', hi: '#9fe0ff' });
      chant(S, ['OLÉ', 'OLÉ', 'OLÉ'], { y: 38, size: 90, colors: ['#ffe08a', '#fff', '#ffe08a'], step: 10 });
      S.confetti(['#003660', '#febc11', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
