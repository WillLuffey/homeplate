/* Idaho State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, columns, cat, up, loom, rake, eyesUp, line, chant, text } = K;
  K.college('304', {
    glow: '#f47920', eyebrow: 'Roar, Bengals', icon: 'tiger-face', neon: ['#ffc080', 'paw'],
    // The four pillars up on Red Hill, and Holt Arena's long low vault.
    town: ['#1a0c04', '#ffe0a8', () => P('M-20 600V540Q150 460 330 540L400 600Z', '#9a5030') + R(90, 380, 130, 14, '#e6dcc4') + columns(4, 98, 396, 34, 84, 13, '#f6f0e2') + R(84, 484, 142, 12, '#e6dcc4') + P('M640 600V540Q800 440 960 540V600Z', '#c9ced8') + P('M640 540Q800 440 960 540Q800 486 640 540Z', '#f3f5f8') + text(800, 578, 28, '#15151c', 'IDAHO STATE'), false],
    scene(S) {
      // It was lying in the sagebrush the whole time. You walked right past it.
      S.wash('#f47920', 1.3);
      eyesUp(S, '#ffd23f', [[120, 560, 15], [850, 470, 14]]);
      loom(S, (a) => cat(a, { iris: ['#fff', '#ffe14d', '#c96a00'] }), { scale: 0.5 });
      up(S, row(40, -10, 25, (x, i) => line(`M${x} 610Q${x + (i % 2 ? 8 : -10)} ${572 - (i * 29) % 40} ${x + (i % 3 ? 18 : -20)} ${550 - (i * 41) % 60}`, ['#7a8a5a', '#9aa86a', '#5f7048'][i % 3], 6)), true);
      rake(S, '#f47920', '#15151c');
      chant(S, ['GO', 'BENGALS!'], { y: 40, size: 84, colors: ['#ffc080', '#fff'], step: 12 });
      S.confetti(['#f47920', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
