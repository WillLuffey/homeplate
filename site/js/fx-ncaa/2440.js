/* Nevada's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, tower, peaks, loom, wolf, guns, dot, chant, far, text } = K;
  K.college('2440', {
    glow: '#1f4f9a', eyebrow: 'Paint it blue', icon: 'wolf', neon: ['#9fd0ff', 'gem'],
    // Morrill Hall on the Quad, and Reno's arch over Virginia Street.
    town: ['#081630', '#ffe0a8', () => hall(20, 200, 490, { rt: 'mansard', rh: 50, win: 'a', fl: 3, n: 7, r: '#4a5060', dorm: 4 }) + tower(96, 46, 400, { bel: 2, top: 'lantern', th: 54, r: '#4a5060' }) + R(660, 440, 22, 160, '#8d98ad') + R(926, 440, 22, 160, '#8d98ad') + P('M652 440Q804 330 956 440L948 470Q804 380 660 470Z', '#c9a23c') + text(804, 420, 46, '#ff4a4a', 'RENO') + row(13, 664, 23, (x, i) => dot(x, n(456 - Math.sin((i / 12) * Math.PI) * 50), 5, '#ffe9a0')), false],
    scene(S) {
      // The Fremont Cannon, back in blue, and the pack coming down off the Sierra.
      far(S, peaks([[160, 350, 1.2], [480, 300, 1.2], [800, 340, 1.2]], '#4a5f86', '#34466a', 0.45));
      S.wash('#1f4f9a', 1.4);
      loom(S, (a) => wolf(a, { iris: '#7fc0ff' }), { scale: 0.44 });
      guns(S, { c: '#1f5ac0', d: '#123a84', w: '#c9ced8', xs: [60, 660], whens: [14, 30, 46, 62] });
      S.fall('snowflake', 12, 12, 24);
      chant(S, ['GO', 'PACK!'], { y: 38, size: 92, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#1f4f9a', '#c9ced8'], 14);
    },
  });
})(window.HP.fxKit);
