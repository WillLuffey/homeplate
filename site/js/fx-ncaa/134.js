/* Minnesota Duluth's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, water, loom, bulldog, beacon, line, chant } = K;
  K.college('134', {
    glow: '#6a0a24', eyebrow: 'Howl, Bulldogs, howl', icon: 'ferry', neon: ['#ffe08a', 'gull'],
    // Duluth's Aerial Lift Bridge with its span up, the lakewalk, and Enger Tower's blue stone on the hill.
    town: ['#12060c', '#ffe0a8', () => P('M-10 600V500Q120 440 330 520V600Z', '#24302e') + P('M96 490L102 390H138L144 490Z', '#6a7a98') + R(96, 380, 48, 14, '#8a9ab8') + P('M98 380L120 356L142 380Z', '#3f8a5a') + row(3, 106, 11, (x) => R(x, 404, 6, 70, '#2a3040')) + [700, 890].map((x) => R(x, 290, 12, 310, '#b0bccc') + R(x + 30, 290, 12, 310, '#8a98ac') + row(7, 300, 42, (y) => line(`M${x + 6} ${y}L${x + 36} ${y + 42}M${x + 36} ${y}L${x + 6} ${y + 42}`, '#98a6ba', 3))).join('') + R(694, 284, 246, 9, '#b0bccc') + R(694, 318, 246, 9, '#b0bccc') + row(8, 700, 29, (x) => line(`M${x} 318L${x + 14} 293L${x + 29} 318`, '#98a6ba', 3)) + R(700, 420, 232, 22, '#8a98ac') + row(7, 744, 21, (x) => line(`M${x} 442L${x + 10} 420L${x + 21} 442`, '#4a566c', 3)), false],
    scene(S) {
      // The bridge goes up for the big ships, and for one dog, because nobody wants to have that conversation.
      S.wash('#a81a3a', 1.2);
      beacon(S, 120, 372, '#a8ffb0', { wide: 50 });
      loom(S, (a) => bulldog(a, { f: '#eceae4', fd: '#bdb6a8', p: '#5a4a44', collar: '#7a0019', stud: '#ffcc33' }), { scale: 0.45, hinge: 480 });
      water(S, '#1a3a5a', 44);
      S.fall('snowflake', 18, 14, 32);
      chant(S, ['GO', 'DULUTH!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#7a0019', '#ffcc33', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
