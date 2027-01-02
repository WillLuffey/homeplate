/* Houston's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, embers, launch, rake, chant } = K;
  K.college('248', {
    glow: '#c8102e', eyebrow: 'Whose house? Coogs\' house', icon: 'rocket', neon: ['#ff6a7a', 'claw'],
    // Ezekiel Cullen's limestone front and fountain, and Houston's downtown.
    town: ['#0c1026', '#ffe0a8', () => hall(20, 250, 500, { c: '#d8ccb2', t: '#ece2ca', r: '#8d98ad', rt: 'flat', fl: 3, n: 11, gap: [90, 200] }) + R(92, 470, 106, 130, '#e6dcc4') + row(6, 100, 16, (x) => R(x, 486, 9, 114, '#5a5348')) + [[690, 46, 400], [742, 50, 310], [798, 44, 350], [848, 56, 270], [910, 50, 380]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#33405f', '#3f5380', '#2c3852'][i % 3]) + row(4, x + 5, (w - 6) / 4, (a) => R(n(a), y + 10, 6, 580 - y, '#ffe0a8', 'opacity=".45"'))).join('') + P('M742 310L767 276L792 310Z', '#3f5380'), false],
    scene(S) {
      // The Eagle has landed here before: three red boosters light, one after another.
      S.wash('#c8102e', 1.1); rake(S, '#c8102e');
      launch(S, [425, 250, 600], { t: '#c8102e', k: '#15151a', w: 110, at: 8, every: 16 });
      embers(S, 480, 580, ['#ff8a1f', '#ffd23f'], 24, 260);
      chant(S, ['WHOSE', 'HOUSE?'], { y: 24, size: 64, colors: ['#fff'], at: 4, step: 6 });
      chant(S, ['COOGS’', 'HOUSE!'], { y: 96, size: 64, colors: ['#ff6a7a'], at: 34, step: 6 });
      S.confetti(['#c8102e', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
