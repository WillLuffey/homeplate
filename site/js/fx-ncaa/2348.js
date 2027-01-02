/* Louisiana Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hall, portico, loom, bulldog, pyro, chant } = K;
  K.college('2348', {
    glow: '#002f8b', eyebrow: 'Bark louder', icon: 'dog-face', neon: ['#ff9aa8', 'M300 190Q250 120 180 150Q90 190 110 320Q130 450 250 500Q300 516 350 500Q470 450 490 320Q510 190 420 150Q350 120 300 190ZM300 190Q270 300 320 420M300 180Q300 120 330 90M330 110Q390 50 450 90Q410 140 330 110'],
    // Wyly Tower's sixteen storeys, and Keeny Hall's columns on the Quad.
    town: ['#060f2a', '#ffe0a8', () => R(60, 230, 90, 370, '#c9bfa4') + R(132, 230, 18, 370, '#988f76') + row(5, 68, 13, (x) => R(x, 246, 7, 340, '#3a4a6a')) + R(54, 220, 102, 12, '#e6e0d0') + hall(160, 120, 520, { c: '#a04a32', rt: 'hip', fl: 2 }) + hall(690, 260, 500, { c: '#a04a32', t: '#f6f0e2', rt: 'hip', rh: 28, fl: 2, n: 10, gap: [776, 864] }) + portico(780, 82, 486, { cols: 6, h: 30 }), false],
    scene(S) {
      // Peach-country pyrotechnics: red, white and blue off every rooftop, and one enormous underbite.
      S.wash('#002f8b', 1.5);
      loom(S, (a) => bulldog(a, { collar: '#e31b23', stud: '#fff', p: '#8a5a3a' }), { scale: 0.46, hinge: 480 });
      S.fireworks([[130, 130, '#ff5a6a', 0], [830, 120, '#7fb0ff', 0.5], [300, 70, '#fff', 1], [680, 70, '#ff5a6a', 1.5]]);
      pyro(S, [60, 900], ['#ff4a5a', '#fff', '#7fb0ff'], 260);
      chant(S, ['GO', 'TECH!'], { y: 38, size: 92, colors: ['#ff9aa8', '#fff'], step: 12 });
      S.confetti(['#002f8b', '#e31b23', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
