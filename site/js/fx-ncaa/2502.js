/* Portland State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, water, line, dot, act, svg, chant } = K;
  K.college('2502', {
    glow: '#154734', eyebrow: 'Vikings on the Willamette', icon: 'sailboat', neon: ['#a8ffc8', 'rose'],
    // The Steel Bridge's black towers, and the city's neon stag country beyond.
    town: ['#04160e', '#ffe0a8', () => [640, 860].map((x) => R(x, 320, 24, 280, '#3b4152') + R(x + 70, 320, 24, 280, '#3b4152') + line(`M${x} 330L${x + 94} 400M${x + 94} 330L${x} 400`, '#3b4152', 7) + R(x - 6, 312, 106, 14, '#3b4152')).join('') + R(560, 490, 420, 14, '#3b4152') + line('M640 500L690 440L740 500L790 440L840 500L890 440L940 500', '#3b4152', 6) + [[20, 60, 400], [88, 50, 340], [146, 64, 420], [218, 46, 380]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a4a3e') + row(3, x + 7, w / 3.3, (q) => R(q, y + 12, 8, 560 - y, LIT, 'opacity=".45"'))).join(''), false],
    scene(S) {
      // A dragon-headed longship noses up the river, shields along the rail, and they raise the bridge for it.
      S.wash('#1f8a5a', 1.3);
      const row2 = S.kf('0%,100%{rotate:-16deg}50%{rotate:18deg}');
      const ship = `${R(226, 10, 10, 190, '#8a5632')}${P('M130 30Q230 50 332 30Q350 90 332 140Q230 160 130 140Q112 90 130 30Z', '#f6f2e6')}${[154, 218, 282].map((x) => P(`M${x} 37H${x + 28}V146H${x}Z`, '#154734')).join('')}${P('M30 190Q230 240 430 190Q440 130 470 96Q500 84 506 108Q492 100 482 114Q470 190 420 246H60Q-4 210 4 130Q-10 110 -30 120Q-16 84 14 100Q20 160 30 190Z', '#7a4a2a')}${P('M34 206Q230 254 426 206L416 226Q230 264 48 226Z', '#5a3218')}${P('M470 96Q484 66 516 72L544 92L522 96L536 108L508 110Q490 116 482 114Z', '#154734')}${dot(508, 88, 4, '#ffe14d')}${P('M484 74L470 52L498 70Z', '#a8ffc8')}${row(8, 76, 46, (x, i) => dot(x, 202, 20, i % 2 ? '#154734' : '#f6f2e6') + dot(x, 202, 7, '#e8b838'))}${row(7, 96, 46, (x, i) => `<g style="transform-origin:${x}px 220px;animation:${row2} .9s ease-in-out infinite">${line(`M${x} 220L${x - 26} 296`, '#c9a070', 6)}</g>`)}`;
      act(S, svg(ship, 540, 290), 520, 279, [[0, -760, 330], [4, -760, 330], [34, 190, 326, -2], [50, 230, 332, 2], [66, 270, 326, -2], [96, 1250, 330], [100, 1250, 330]], { ease: 'ease-in-out' });
      water(S, '#1f5a4a', 48);
      S.fall('droplet', 18, 8, 14, [0.5, 0.8], 0);
      chant(S, ['GO', 'VIKS!'], { y: 38, size: 94, colors: ['#a8ffc8', '#fff'], step: 12 });
      S.confetti(['#154734', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
