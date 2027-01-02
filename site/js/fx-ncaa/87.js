/* Notre Dame's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, lancet, row, clock, columns, glow, W, H, LOOP, line, dot, chant, burst, text } = K;
  K.college('87', {
    glow: '#c99700', eyebrow: 'Play like a champion', icon: 'shamrock',
    neon: ['#ffd23f', 'M300 60C420 160 440 310 300 420C160 310 180 160 300 60ZM300 420C440 310 500 340 540 450C430 540 330 520 300 420ZM300 420C160 310 100 340 60 450C170 540 270 520 300 420ZM300 210a110 110 0 1 0 1 0', true],
    // The Main Building's golden dome with Mary on top, the Basilica's single spire, and the Hesburgh Library's
    // "Word of Life" mural (the figure with raised arms).
    town: ['#0a1633', '#ffd873', () => {
      const dome = R(36, 520, 190, 80, '#c9a66a') + R(76, 486, 110, 40, '#d6b57a') + P('M70 486L131 466L192 486Z', '#8a6a42')
        + row(7, 46, 27, (x) => arch(x, 540, 12, 32, '#2a1c10')) + R(101, 446, 60, 30, '#e0c48c') + columns(5, 106, 450, 12, 22, 4, '#fff0cc')
        + glow(131, 420, 62, 52, '#ffcf4a', 0.6) + P('M101 446Q101 392 131 386Q161 392 161 446Z', '#e8b71e')
        + line('M131 388V444M116 396Q110 420 110 444M146 396Q152 420 152 444', '#fff0a8', 2)
        + R(124, 370, 14, 18, '#e8b71e') + P('M131 338Q141 352 138 370H124Q121 352 131 338Z', '#ffe066') + dot(131, 336, 5, '#ffe066')
        + row(12, 0, 1, (_, i) => dot(131 + 11 * Math.cos((i * Math.PI) / 6), 336 + 11 * Math.sin((i * Math.PI) / 6), 1.6, '#fff6c0'));
      const basilica = R(236, 500, 44, 100, '#b98f5a') + R(242, 452, 32, 50, '#c9a06a') + arch(250, 462, 16, 30, '#2a1c10') + clock(258, 512, 11)
        + P('M240 452L258 372L276 452Z', '#4a5672') + line('M258 372V354M251 362H265', '#ffd873', 3) + P('M280 600V528L340 500L400 528V600Z', '#a88050')
        + row(4, 292, 27, (x) => lancet(x, 536, 14, 44, '#ffd873'));
      const figure = '#f4d9a0';
      const library = R(748, 350, 156, 250, '#cbbd9c') + R(742, 340, 168, 12, '#e4d8ba') + R(766, 362, 120, 196, '#27406e')
        + glow(826, 420, 50, 70, '#ffd873', 0.4)
        + dot(826, 402, 12, figure) + '<circle cx="826" cy="402" r="19" fill="none" stroke="#e8b71e" stroke-width="4"/>'
        + P('M812 416H840L852 520H800Z', '#b9362e') + line('M814 424L790 398L788 370M838 424L862 398L864 370', figure, 9)
        + row(5, 776, 22, (x, i) => dot(x + 6, 528, 6, figure) + P(`M${x} 556L${x + 3} 536H${x + 10}L${x + 13} 556Z`, i % 2 ? '#3f8f7a' : '#c9882e'))
        + R(716, 560, 224, 40, '#b3a483') + row(8, 724, 27, (x) => R(x, 570, 14, 30, '#2a2418'));
      return basilica + dome + library;
    }, false],
    scene(S) {
      // "Play Like A Champion Today": the gold sign from the foot of the stairs, struck again and again, under the gold dome's light.
      S.wash('#c99700', 1.6);
      S.rise('shamrock', 12, 24, 48);
      S.spots('#c99700');
      const slap = S.kf('0%,4%{translate:0 260px;rotate:0deg}14%,24%{translate:0 0;rotate:0deg}25.5%{translate:0 9px;rotate:-2.4deg}28%,38%{translate:0 0;rotate:0deg}39.5%{translate:0 9px;rotate:2.4deg}42%,52%{translate:0 0;rotate:0deg}53.5%{translate:0 9px;rotate:-2.4deg}56%,66%{translate:0 0;rotate:0deg}67.5%{translate:0 9px;rotate:2.4deg}70%,88%{translate:0 0;rotate:0deg}98%,100%{translate:0 260px}');
      S.svg(`${R(272, 432, 416, 152, '#8a6d10', 'rx="10"')}${R(280, 440, 400, 136, '#f5c518', 'rx="6"')}${[[294, 454], [666, 454], [294, 562], [666, 562]].map(([x, y]) => dot(x, y, 5, '#8a6d10')).join('')}${['PLAY LIKE A', 'CHAMPION', 'TODAY'].map((t, i) => text(480, 478 + i * 41, 38, '#0c2340', t)).join('')}`, 0, 0, W, H, `${slap} ${LOOP}s ease-out infinite`, true, 'transform-origin:480px 510px;');
      [25, 39, 53, 67].forEach((at, i) => burst(S, i % 2 ? 600 : 360, 440, ['#ffd23f', '#fff'], at, 12, 170));
      S.fireworks([[140, 130, '#ffd23f', 0], [820, 120, '#4dffb0', 0.7], [480, 70, '#fff', 1.4]]);
      chant(S, ['GO', 'IRISH!'], { y: 40, size: 84, colors: ['#ffd23f', '#4dffb0'], step: 11 });
      S.confetti(['#c99700', '#0c2340', '#00843d', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
