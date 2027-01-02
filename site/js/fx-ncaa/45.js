/* George Washington's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, columns, water, LOOP, dot, act, svg, chant, burst } = K;
  K.college('45', {
    glow: '#033c5a', eyebrow: 'Raise high', icon: 'hippopotamus', neon: ['#ffe0a0', 'torch'],
    // The Monument and the Lincoln Memorial, a few blocks down 23rd Street.
    town: ['#061a28', '#ffe0a8', () => P('M96 600L104 270L120 236L136 270L144 600Z', '#ece8dc') + P('M120 236L136 270L144 600H124Z', '#c0baa8') + dot(120, 262, 2.5, '#ff4a4a') + R(700, 470, 250, 20, '#ece8dc') + R(720, 450, 210, 22, '#dcd6c8') + columns(11, 710, 494, 23, 84, 12, '#f6f2e6') + R(690, 582, 270, 18, '#dcd6c8') + R(806, 500, 40, 80, '#a89c80') + [[200, 40], [260, 48], [660, 44]].map(([x, r]) => `<g fill="#f2a8c4">${dot(x, 590 - r, r, '#f2a8c4')}${dot(x - r * 0.7, 598 - r * 0.6, r * 0.7, '#f2a8c4')}${dot(x + r * 0.7, 598 - r * 0.6, r * 0.7, '#f2a8c4')}</g>`).join(''), false],
    scene(S) {
      // They say hippos once swam in the Potomac and a rub of the nose brings luck. Up comes one now, yawning.
      S.wash('#3a8ab8', 1.1);
      const gape = S.kf('0%,28%{translate:0 0}38%,58%{translate:0 74px}68%,100%{translate:0 0}'), ear = S.kf('0%,90%,100%{rotate:0deg}93%{rotate:26deg}96%{rotate:-10deg}');
      act(S, svg(`${[90, 310].map((x) => `<g style="transform-origin:${x}px 50px;animation:${ear} 1.4s linear infinite">${P(`M${x - 24} 54Q${x - 30} 8 ${x} 4Q${x + 30} 8 ${x + 24} 54Z`, '#6a6270')}${P(`M${x - 11} 48Q${x - 14} 22 ${x} 18Q${x + 14} 22 ${x + 11} 48Z`, '#d09aa0')}</g>`).join('')}<g style="animation:${gape} ${LOOP}s ease-in-out infinite">${P('M70 190Q200 280 330 190L340 250Q300 320 200 322Q100 320 60 250Z', '#5a5260')}${P('M96 196Q200 250 304 196L306 250Q260 290 200 290Q140 290 94 250Z', '#d0606c')}${P('M116 222L122 180Q132 172 140 182L146 228ZM284 222L278 180Q268 172 260 182L254 228Z', '#fff6dc')}</g>${P('M80 60Q110 26 200 26Q290 26 320 60Q334 100 326 130Q376 150 374 200Q360 240 300 236Q200 226 100 236Q40 240 26 200Q24 150 74 130Q66 100 80 60Z', '#7d7486')}${P('M100 236Q40 240 26 200Q26 180 34 166Q60 214 200 210Q340 214 366 166Q374 180 374 200Q360 240 300 236Q200 226 100 236Z', '#645c6c')}${[[118, 1], [282, -1]].map(([x]) => dot(x, 88, 20, '#5a5260') + dot(x, 86, 13, '#fff') + dot(x, 87, 8, '#15151a')).join('')}${[140, 260].map((x) => `<ellipse cx="${x}" cy="168" rx="20" ry="13" fill="#3a3440"/>`).join('')}${[[80, 186], [104, 196], [320, 186], [296, 196]].map(([x, y]) => dot(x, y, 4, '#3a3440')).join('')}`, 400, 330), 380, 314, [[0, 290, 680], [8, 290, 680], [22, 290, 356], [26, 290, 372], [84, 290, 372], [96, 290, 680], [100, 290, 680]], { ease: 'ease-in-out' });
      burst(S, 480, 560, ['#bfe8ff', '#fff'], 20, 18, 260);
      water(S, '#1f6a94', 50);
      S.fall('cherry-blossom', 12, 12, 24);
      chant(S, ['RAISE', 'HIGH!'], { y: 38, size: 92, colors: ['#ffe0a0', '#fff'], step: 12 });
      S.confetti(['#033c5a', '#e8d2a1', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
