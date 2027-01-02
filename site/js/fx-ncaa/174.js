/* Hobart's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, LIT, hall, tower, water, swoop, orb, chant } = K;
  K.college('174', {
    glow: '#5a2a0a', eyebrow: 'Statesmen on the lake', icon: 'sailboat', neon: ['#ffd0a0', 'feather'],
    // Coxe Hall's ivy gothic in Geneva, St. John's Chapel, and South Main's row houses over Seneca Lake.
    town: ['#140a06', '#ffe0a8', () => hall(20, 200, 500, { c: '#a8523a', t: '#e6dcc4', r: '#4a5060', rt: 'mansard', rh: 40, win: 'l', fl: 2, n: 7 }) + P('M90 500L120 420L150 500Z', '#a8523a') + lancet(112, 450, 16, 40, LIT) + P('M220 600V490L270 430L320 490V600Z', '#9a9488') + lancet(258, 480, 24, 70, '#c8a0ff') + tower(300, 34, 430, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a5060', win: 'l', top: 'spire', th: 60 }) + [['#b8604a', 490], ['#e6dcc4', 480], ['#8a98b0', 494], ['#c9a878', 484]].map(([c, y], i) => R(740 + i * 56, y, 52, 600 - y, c) + P(`M${736 + i * 56} ${y}L${766 + i * 56} ${y - 34}L${796 + i * 56} ${y}Z`, '#4a5060') + row(2, 750 + i * 56, 20, (x) => R(x, y + 16, 11, 20, LIT) + R(x, y + 54, 11, 20, LIT))).join(''), false],
    scene(S) {
      // Seneca Lake is so deep it almost never freezes. Tonight it sends up a great orange sunrise and one very formal eagle.
      S.wash('#d8701a', 1.3);
      orb(S, 480, 470, 150, '#ffb04a', { halo: 0.6 });
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#9a5ad8', c2: '#4a1a8a', fe: '#5a2aa0', ed: '#1e0840', tip: '#ff8a2a', arm: '#3a1470', armHi: '#ffb07a', tail: '#ff9a3a', tailHi: '#ffd8a0', band: '#3a1470' }, { w: 600, y: 278 });
      water(S, '#3a2a5a', 46);
      S.confetti(['#f37021', '#4b2e83', '#fff'], 14);
      chant(S, ['GO', "'BART!"], { y: 38, size: 98, colors: ['#ffd0a0', '#fff'], step: 12 });
    },
  });
})(window.HP.fxKit);
