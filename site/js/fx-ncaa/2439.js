/* UNLV's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, beacon, line, dot, chant, fill } = K;
  K.college('2439', {
    glow: '#cf0a2c', eyebrow: 'Lights on the Strip', icon: 'flashlight', neon: ['#ff6a7a', 'dice'],
    // The Strip's skyline: the half-scale tower, the observation wheel, the black pyramid, and the campus Flashlight.
    town: ['#1a050a', '#ffe0a8', () => line('M60 600Q100 480 104 330Q108 480 148 600M76 540H132M90 460H118', '#c9a46a', 8) + `<circle cx="230" cy="480" r="74" fill="none" stroke="#ff6ad0" stroke-width="6"/>${row(14, 0, 1, (_, i) => dot(n(230 + 74 * Math.cos(i * 0.449)), n(480 + 74 * Math.sin(i * 0.449)), 7, ['#ff6ad0', '#8fe0ff', '#ffe14d'][i % 3]))}${line('M230 480L196 600M230 480L264 600', '#8d98ad', 6)}` + P('M690 600L780 430L870 600Z', '#15151f', 'stroke="#ffe0a8" stroke-width="3"') + line('M712 560H848M734 520H826M754 482H806', '#3a3a4a', 2) + R(890, 380, 60, 220, '#c9963a') + row(7, 0, 1, (_, r) => R(894, 392 + r * 28, 52, 12, '#ffe9a0')) + P('M596 600V500L584 470H640L628 500V600Z', '#1b1b22'), false],
    scene(S) {
      // The great steel flashlight on campus comes on, the fountains dance and the reels stop red.
      S.wash('#cf0a2c', 1);
      beacon(S, 612, 470, '#fff3d0', { t: 3, wide: 110 }); beacon(S, 780, 430, '#fff', { t: 5, wide: 30 });
      [200, 340, 480, 620, 760].forEach((x, i) => K.fountain(S, x, i % 2 ? '#ff9aa8' : '#dff2ff', 90 + (i % 2) * 60));
      S.fireworks([[120, 120, '#ff4256', 0], [840, 110, '#fff', 0.6], [480, 60, '#ffd23f', 1.2]]);
      S.pop('game-die', 400, 400, 110, 0.5); S.pop('game-die', 500, 430, 90, 0.9);
      chant(S, ['RUNNIN’', 'REBELS!'], { y: 42, size: 76, colors: ['#fff', '#ff6a7a'], step: 13 });
      S.confetti(['#cf0a2c', '#c9ced8', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
