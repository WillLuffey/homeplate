/* Yale's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, LIT, hall, tower, loom, bulldog, chant } = K;
  K.college('43', {
    glow: '#00356b', eyebrow: 'Boola, boola', icon: 'dog-face', neon: ['#a8ccff', 'candle'],
    // Harkness Tower's lace-work crown, and the Beinecke's marble panels lit from inside.
    town: ['#06142a', '#ffe0a8', () => {
      const o = { c: '#c0ae8c', d: '#8a7a5c', t: '#d8c8a4', r: '#5a6a7a' };
      return hall(20, 260, 530, { ...o, rt: 'gable', rh: 40, win: 'l', fl: 1, n: 9 }) + tower(96, 66, 320, { ...o, bel: 3, bh: 70, win: 'l', clk: 1, slits: 2 }) + P('M104 320L114 262H144L154 320Z', o.c) + row(3, 112, 13, (x) => lancet(x, 272, 9, 40, LIT)) + [102, 114, 142, 154].map((x) => P(`M${x - 4} 322L${x} ${x > 110 && x < 150 ? 226 : 274}L${x + 4} 322Z`, o.t)).join('') + R(690, 440, 270, 120, '#e6e0d0') + row(10, 700, 26, (x) => row(4, 450, 27, (y, i) => R(x, y, 20, 21, ['#e8a85a', '#d8904a', '#f0bc74'][(i + x) % 3]))) + P('M690 560L716 600H700L680 560ZM960 560L934 600H950L966 560Z', '#e6e0d0');
    }, false],
    scene(S) {
      // Handsome Dan, the first live mascot of them all, in front of a tower full of bells.
      S.wash('#00356b', 1.5);
      loom(S, (a) => bulldog(a, { f: '#f3e6d4', p: '#a86a3c', collar: '#00356b', stud: '#a8ccff' }), { scale: 0.46, hinge: 480 });
      S.rise('musical-note', 12, 22, 42);
      S.fireworks([[120, 110, '#7fb4ff', 0], [840, 120, '#fff', 0.8]]);
      chant(S, ['BOOLA', 'BOOLA'], { y: 38, size: 92, colors: ['#a8ccff', '#fff'], step: 13 });
      S.confetti(['#00356b', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
