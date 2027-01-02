/* SIU Edwardsville's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, cat, LIT, hall, loom, chant } = K;
  K.college('2565', {
    glow: '#8a0a1a', eyebrow: 'Cougars across the river', icon: 'sunrise-over-mountains', neon: ['#ffb8b8', 'paw'],
    // The Arch and the St. Louis skyline, straight across the Mississippi flats from the bluffs at Edwardsville.
    town: ['#14060a', '#ffe0a8', () => hall(20, 220, 500, { c: '#8a4434', d: '#5e2c22', t: '#c9b08a', rt: 'flat', win: 'l', fl: 2, n: 7 }) + R(90, 440, 80, 160, '#7c3826') + row(3, 100, 22, (x) => R(x, 452, 13, 140, '#8fc0e0')) + `<path d="M720 600Q730 250 830 250T940 600" fill="none" stroke="#dfe6f2" stroke-width="16"/>` + [[680, 40, 510], [760, 40, 480], [806, 46, 460], [858, 44, 490]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a2434') + row(2, x + 8, 16, (q) => R(q, y + 12, 7, 580 - y, LIT, 'opacity=".4"'))).join(''), false],
    scene(S) {
      // It keeps to the bluffs and the tall grass, and it has been watching the lights of St. Louis all evening.
      S.wash('#d01a2a', 1.2);
      loom(S, (a) => cat(a, { st: 'plain', f: ['#8a5228', '#c88a4e', '#eec492'], ear: '#8a5228', br: '#d89a60', sh: '#8a5228', ch: '#fff6e6', lidc: '#c88a4e', iris: ['#fff0c0', '#ff8a2a', '#8a1a0a'] }), { scale: 0.42, x: 225 });
      S.fireworks([[140, 110, '#ff5a6a', 0.1], [840, 110, '#fff', 0.8]]);
      chant(S, ['GO', 'COUGARS!'], { y: 40, size: 86, colors: ['#ffb8b8', '#fff'], step: 12 });
      S.confetti(['#e31837', '#15151a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
