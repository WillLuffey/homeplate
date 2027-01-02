/* Ohio's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, tower, drift, loom, chant } = K;
  K.college('195', {
    glow: '#00694e', eyebrow: 'Stand up and cheer', icon: 'trumpet', neon: ['#8fffd0', 'knot'],
    // Cutler Hall on College Green, and the cherry trees along the Hocking.
    town: ['#04180f', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#f6f0e2', r: '#3b4152' };
      return hall(30, 220, 490, { ...o, rt: 'hip', rh: 26, fl: 3, n: 9 }) + R(118, 440, 44, 30, o.t) + tower(124, 32, 400, { c: o.t, d: '#cfc8b4', t: o.t, r: o.t, clk: 1, bel: 2, bh: 26, top: 'dome', th: 24 }) + row(12, 0, 1, (_, i) => R(0 + i * 24, 592, 20, 8, '#8a3c28')) + [[690, 50], [760, 64], [840, 58], [920, 66], [300, 50]].map(([x, r]) => `<g fill="#f2a8c4"><circle cx="${x}" cy="${560 - r}" r="${r * 0.8}"/><circle cx="${x - r * 0.6}" cy="${576 - r * 0.7}" r="${r * 0.6}"/><circle cx="${x + r * 0.6}" cy="${576 - r * 0.7}" r="${r * 0.6}"/></g>` + R(x - 4, 560, 8, 40, '#4a2e28')).join('');
    }, false],
    scene(S) {
      // A bobcat in the cherry blossom, and the most exciting band in the land behind him.
      S.wash('#00694e', 1.3);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6e5236', '#a47c52', '#c8a478'], ear: '#6e5236', br: '#b48a5e', sh: '#6e5236', ch: '#f6ecd8', tuft: '#15151a', lidc: '#a47c52', iris: ['#e6ffe6', '#4fd08a', '#0a6a44'] }), { scale: 0.48 });
      drift(S, P('M15 2Q28 2 26 15Q24 28 15 28Q4 24 4 14Q6 4 15 2Z', '#ffc0dc'), 30, 30, 26, { lo: 10, hi: 20 });
      S.pulse('trumpet', 210, 480, 100, 14, 0.44); S.pulse('drum', 640, 490, 100, 8, 0.3);
      chant(S, ['GO', 'BOBCATS!'], { y: 40, size: 82, colors: ['#8fffd0', '#fff'], step: 12 });
      S.confetti(['#00694e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
