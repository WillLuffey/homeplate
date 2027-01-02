/* High Point's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, cat, hall, tower, portico, loom, rake, dot, chant } = K;
  K.college('2272', {
    glow: '#3a1070', eyebrow: 'Furniture city', icon: 'couch-and-lamp', neon: ['#d8b8ff', 'claw'],
    // High Point's landmark chest of drawers, built house-high with two socks hanging out, and the university's fountains and columns.
    town: ['#0c0620', '#ffe0a8', () => hall(20, 270, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 34, fl: 2, n: 10, gap: [100, 210] }) + portico(102, 106, 478, { cols: 6, h: 36 }) + tower(136, 38, 400, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 34 }) + P('M780 600V400Q780 376 810 380Q830 384 846 366Q862 384 882 380Q912 376 912 400V600Z', '#8a5430') + [[414, 40], [462, 40], [510, 40], [556, 36]].map(([y, h], i) => R(790, y, 112, h, i % 2 ? '#a86a3e' : '#b87848') + dot(816, y + h / 2, 5, '#f0d080') + dot(876, y + h / 2, 5, '#f0d080')).join('') + P('M800 500h18v44l-16 12l-12 -10l10 -10Z', '#e8d0ff') + P('M868 500h18v36l-16 12l-12 -10l10 -8Z', '#9a6ae0'), false],
    scene(S) {
      // Somebody left the top drawer open. Something large, purple-black and quiet has been asleep in it.
      S.wash('#6a2ac0', 1.3);
      K.fountain(S, 330, '#e8d8ff', 80); K.fountain(S, 640, '#e8d8ff', 80);
      loom(S, (a) => cat(a, { st: 'plain', f: ['#14101f', '#33284e', '#5a4880'], ear: '#14101f', sh: '#0a0812', br: '#4a3a6e', ch: '#8a76b8', lidc: '#33284e', iris: ['#f4e0ff', '#c07aff', '#5a1aa0'] }), { scale: 0.42 });
      rake(S, '#b88aff', '#fff');
      chant(S, ['GO', 'PANTHERS!'], { y: 40, size: 86, colors: ['#d8b8ff', '#fff'], step: 12 });
      S.confetti(['#330072', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
