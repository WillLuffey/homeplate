/* Gonzaga's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, loom, bulldog, W, H, line, dot, svg, chant } = K;
  K.college('2250', {
    glow: '#041e42', eyebrow: 'The Kennel', icon: 'dog-face', neon: ['#ff9aa8', 'bulb'],
    // St. Aloysius Church's twin spires, and the Monroe Street Bridge over Spokane Falls.
    town: ['#06101e', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#5a6a7a' };
      return hall(40, 190, 500, { ...o, rt: 'gable', rh: 60, win: 'a', fl: 1, n: 5 }) + tower(40, 50, 380, { ...o, bel: 2, win: 'a', top: 'spire', th: 150, slits: 1 }) + tower(180, 50, 380, { ...o, bel: 2, win: 'a', top: 'spire', th: 150, slits: 1 }) + R(660, 470, 320, 16, '#c9bfa8') + P('M660 600V486H980V600H960Q940 500 820 500Q700 500 680 600Z', '#b0a68c') + row(9, 690, 32, (x) => R(x, 478, 5, 40, '#8f8670')) + P('M700 600Q820 560 944 600Z', '#dff0fa');
    }, false],
    scene(S) {
      // The lights cut, the synth starts, six thousand people leave the floor at the same time. So does he.
      S.wash('#c8102e', 1); S.spots('#3a7aff', 4); S.spots('#ff3a5a', 3);
      const jump = S.kf('0%,100%{translate:0 0}50%{translate:0 -26px}');
      S.add(`<div style="position:absolute;inset:0;animation:${jump} .46s ease-in-out infinite">${svg(row(34, -10, 30, (x, i) => dot(x, 604 - (i % 3) * 16, 17, ['#0a1a3a', '#c8102e', '#15151c'][i % 3]) + line(`M${x - 8} ${594 - (i % 3) * 16}l-8 -36M${x + 8} ${594 - (i % 3) * 16}l8 -36`, ['#0a1a3a', '#c8102e', '#15151c'][i % 3], 9)), W, H)}</div>`, true);
      loom(S, (a) => bulldog(a, { f: '#d8c4a8', fd: '#a88e6c', collar: '#c8102e', stud: '#fff' }), { scale: 0.44, hinge: 480, y: 318 });
      chant(S, ['GO', 'ZAGS!'], { y: 38, size: 94, colors: ['#fff', '#ff9aa8'], step: 12 });
      S.confetti(['#041e42', '#c8102e', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
