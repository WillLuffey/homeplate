/* Stephen F. Austin's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, LIT, pines, chop, chant, far } = K;
  K.college('2617', {
    glow: '#4a1a7a', eyebrow: 'Axe \'em, Jacks', icon: 'wood', neon: ['#d8b8ff', 'axe'],
    // Steen Library's brick towers, and the wall of East Texas pine that gave Nacogdoches its nickname.
    town: ['#0c0620', '#ffe0a8', () => pines([[30, 260], [80, 220], [250, 250]], '#1a3a2a') + R(110, 400, 110, 200, '#a8523a') + R(196, 400, 24, 200, '#7c3826') + row(4, 122, 20, (x) => R(x, 414, 10, 180, '#2a1a24')) + R(104, 392, 122, 10, '#e6dcc4') + R(80, 510, 170, 90, '#b8644a') + row(6, 92, 27, (x) => R(x, 530, 16, 50, LIT)) + pines([[700, 230], [750, 280], [810, 250], [870, 290], [930, 240]], '#12302a'), false],
    scene(S) {
      // Two thousand students, one axe handle, and a pine tree that did not see the schedule.
      S.wash('#6a2ab8', 1.2);
      far(S, pines([[300, 250], [370, 290], [600, 280], [660, 240]], '#1a2a44'));
      chop(S, { blade: '#d8dfec', edge: '#fff', helve: '#a86f3c', band: '#5f259f' });
      chant(S, ["AXE", "'EM,", 'JACKS!'], { y: 44, size: 78, colors: ['#d8b8ff', '#fff'], step: 10 });
      S.confetti(['#5f259f', '#c9ced8', '#fff', '#d8a868'], 14);
    },
  });
})(window.HP.fxKit);
