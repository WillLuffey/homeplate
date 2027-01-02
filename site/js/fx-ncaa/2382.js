/* Mercer's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, tower, loom, bear, chant } = K;
  K.college('2382', {
    glow: '#a04a0a', eyebrow: 'Roar, Macon', icon: 'bear', neon: ['#ffd0a0', 'guitarra'],
    // Mercer's Administration Building in Macon: red brick, a forest of spires, and one tall pointed tower.
    town: ['#160c06', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#4a5060' };
      return hall(20, 290, 480, { ...o, rt: 'mansard', rh: 50, win: 'a', fl: 3, n: 11, gap: [90, 150] }) + tower(94, 52, 400, { ...o, bel: 2, win: 'a', top: 'spire', th: 130 }) + tower(222, 44, 420, { ...o, win: 'a', bel: 2, top: 'spire', th: 70 }) + [[40, 440], [180, 440], [290, 440]].map(([x, y]) => P(`M${x - 16} ${y + 20}L${x} ${y - 40}L${x + 16} ${y + 20}Z`, '#5a6070')).join('') + R(750, 530, 210, 70, '#9a9488') + row(3, 766, 64, (x) => arch(x, 552, 44, 48, '#2a1a14')) + R(742, 520, 226, 12, '#c9bfa8');
    }, false],
    scene(S) {
      // Cherry blossoms by the thousand, and something large walking through them that did not come for the flowers.
      S.wash('#e0701a', 1.2);
      loom(S, (a) => bear(a, { f: '#6a3a1a', fd: '#42220e', m: '#e0a868', hi: '#8a5226' }), { scale: 0.46 });
      S.fall('cherry-blossom', 26, 16, 36);
      chant(S, ['GO', 'BEARS!'], { y: 38, size: 96, colors: ['#ffd0a0', '#fff'], step: 12 });
      S.confetti(['#f76800', '#15151a', '#ffc0d8'], 16);
    },
  });
})(window.HP.fxKit);
