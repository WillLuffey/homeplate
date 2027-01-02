/* Indiana State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, portico, dome, up, drift, dot, chant } = K;
  K.college('282', {
    glow: '#0a3a7a', eyebrow: 'March on', icon: 'fallen-leaf', neon: ['#9fd0ff', 'drumkit'],
    // Normal Hall's columns and stained-glass dome, in the town that gave the world the glass pop bottle.
    town: ['#05142a', '#ffe0a8', () => hall(20, 250, 500, { c: '#d0c6ae', d: '#9c927a', t: '#ece6d6', r: '#4a5060', rt: 'flat', fl: 2, n: 9, gap: [96, 194] }) + portico(100, 90, 486, { cols: 6, c: '#ece6d6', d: '#b0a68c', h: 30 }) + dome(145, 452, 34, { c: '#4a8a9a', t: '#ece6d6', drum: 20 }) + hall(750, 210, 490, { c: '#a8523a', rt: 'flat', fl: 3, n: 7 }), false],
    scene(S) {
      // One enormous sycamore, lit blue from underneath, lets every leaf go at the same moment.
      S.wash('#0a5ab8', 1.4);
      const sway = S.kf('0%,100%{rotate:-1.5deg}50%{rotate:1.5deg}');
      up(S, `<g style="transform-origin:480px 600px;animation:${sway} 3s ease-in-out infinite">${P('M452 600Q462 520 458 470L410 420L420 414L462 448L470 380H488L494 440L540 406L548 414L504 468Q500 530 512 600Z', '#e6e0d0')}${P('M490 600Q484 530 490 470L504 468Q500 530 512 600Z', '#a8a08c')}${[[464, 500, 12], [482, 540, 15], [470, 574, 10], [486, 470, 8]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.5}" ry="${r}" fill="#8a8268"/>`).join('')}${[[400, 410, 56], [460, 372, 64], [540, 380, 62], [580, 420, 50], [360, 440, 40], [610, 450, 36]].map(([x, y, r], i) => dot(x, y, r, ['#1f6ac8', '#3a86e0', '#2a78d4', '#1f6ac8', '#4a96ea', '#4a96ea'][i])).join('')}</g>`, true, 340);
      ['#3a86e0', '#8fc4ff', '#fff'].forEach((c) => drift(S, P('M30 2L36 18L54 12L48 28L58 38L40 40L32 58L30 44L28 58L20 40L2 38L12 28L6 12L24 18Z', c), 60, 60, 12, { lo: 18, hi: 38 }));
      chant(S, ['GO', 'TREES!'], { y: 38, size: 92, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#0a3a7a', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
