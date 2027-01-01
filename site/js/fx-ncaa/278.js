/* Fresno State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, stand, up, loom, bulldog, orb, dot, chant } = K;
  K.college('278', {
    glow: '#c8102e', eyebrow: 'For the V', icon: 'tractor', neon: ['#ff7a8a', 'citrus'],
    // Old Fresno Water Tower under its red cap, and rows of Valley vines and citrus.
    town: ['#1a080c', '#ffe0a8', (S) => R(60, 360, 76, 240, '#d8c49c') + R(118, 360, 18, 240, '#a8966e') + P('M52 360H144L134 300H62Z', '#c9b48a') + row(5, 66, 15, (x) => arch(x, 310, 9, 40, '#4a3424')) + P('M50 302Q98 230 146 302Z', '#b8402c') + R(90, 236, 16, 24, '#d8c49c') + P('M86 238L98 218L110 238Z', '#b8402c') + row(3, 72, 20, (x) => arch(x, 400, 10, 30, '#4a3424') + arch(x, 460, 10, 30, '#4a3424')) + stand(S, 720, 965, 560, 420, ['#c8102e', '#c8102e', '#fff', '#13284c'], '#33384a') + row(6, 180, 24, (x) => dot(x, 580, 16, '#1f5a34') + dot(x - 4, 576, 3.5, '#ff9a2a') + dot(x + 6, 584, 3.5, '#ff9a2a')), false],
    scene(S) {
      // Dawn over the San Joaquin, a tractor in the rows and a bulldog who was up before it.
      orb(S, 480, 440, 200, '#ff8a4a', { rays: true }); S.wash('#c8102e', 1.5);
      loom(S, (a) => bulldog(a, { p: '#a8683a', collar: '#13284c' }), { scale: 0.44, hinge: 480 });
      S.waddle('tractor', 2, 120, 486, 900, 6);
      chant(S, ['GO', '’DOGS!'], { y: 38, size: 92, colors: ['#fff', '#ff7a8a'], step: 12 });
      S.confetti(['#c8102e', '#13284c', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
