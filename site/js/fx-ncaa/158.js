/* Nebraska's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, lights, stand, up, swing, balloons, line, chant, text } = K;
  K.college('158', {
    glow: '#e31937', eyebrow: 'Go Big Red', icon: 'tractor', neon: ['#ff6a72', 'corn'],
    // The State Capitol, a tower on the plains with a gold dome and the Sower on top, and Memorial Stadium.
    town: ['#20050a', '#ffe0a8', (S) => R(20, 530, 220, 70, '#d8ccb2') + R(98, 300, 60, 300, '#e6dcc4') + R(142, 300, 16, 300, '#bcae8c') + row(3, 106, 13, (x) => R(x, 314, 5, 210, '#5a5348')) + R(92, 290, 72, 12, '#d8ccb2') + R(104, 270, 48, 22, '#e6dcc4') + P('M102 270Q102 236 128 234Q154 236 154 270Z', '#e8b71e') + R(124, 222, 8, 14, '#d8ccb2') + P('M122 222Q120 206 128 198Q138 206 134 222Z', '#8a6d2a') + line('M132 208L142 214', '#8a6d2a', 4) + row(8, 30, 26, (x) => (x > 84 && x < 166 ? '' : arch(x, 546, 14, 40, '#ffe0a8')))
      + stand(S, 640, 965, 560, 400, ['#e31937', '#e31937', '#e31937', '#fff'], '#4a4f60') + text(820, 590, 26, '#fff', 'GO BIG RED') + lights(700, 380) + lights(900, 330), false],
    scene(S) {
      // Thousands of red balloons go up over a field of corn.
      S.wash('#e31937', 1.3);
      balloons(S, ['#e31937', '#ff4256', '#c40f2b'], 36);
      const sway = swing(S, 3, 1.4);
      up(S, row(20, -10, 50, (x, i) => `<g style="transform-origin:${x}px 600px;animation:${sway}">${line(`M${x} 600V${470 + (i % 3) * 14}`, '#3f7a3a', 8)}${P(`M${x} 560Q${x - 40} 520 ${x - 46} 556Q${x - 20} 540 ${x} 580ZM${x} 530Q${x + 40} 490 ${x + 48} 528Q${x + 20} 512 ${x} 552Z`, '#4f9a45')}${P(`M${x} ${500 + (i % 3) * 14}Q${x + 22} ${490 + (i % 3) * 14} ${x + 20} ${530 + (i % 3) * 14}Q${x + 10} 560 ${x} 556Z`, '#f5c542')}${line(`M${x} ${470 + (i % 3) * 14}l-12 -18M${x} ${470 + (i % 3) * 14}l0 -24M${x} ${470 + (i % 3) * 14}l12 -18`, '#d8b04a', 4)}</g>`), true, 200);
      chant(S, ['GO', 'BIG', 'RED'], { y: 40, size: 88, colors: ['#fff', '#ff6a72', '#fff'], step: 10 });
    },
  });
})(window.HP.fxKit);
