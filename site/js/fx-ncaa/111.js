/* Northeastern's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, n, LIT, hall, pass, loom, wolf, orb, line, dot, chant } = K;
  K.college('111', {
    glow: '#a00a14', eyebrow: 'Howlin’', icon: 'wolf', neon: ['#ffb0b0', 'paw'],
    // Ell Hall's long white brick front, and a Green Line trolley down the middle of Huntington Avenue.
    town: ['#140608', '#ffe0a8', () => hall(20, 290, 490, { c: '#d8d0bc', d: '#a8a08c', t: '#fff', rt: 'flat', fl: 3, n: 11, gap: [120, 206] }) + R(122, 474, 84, 126, '#c9c0a8') + row(5, 128, 16, (x) => R(x, 486, 9, 114, '#3a4a5a')) + [[740, 56, 370], [802, 50, 300], [858, 60, 400]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3a5a') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 12, 8, 570 - y, LIT, 'opacity=".45"'))).join(''), false],
    scene(S) {
      // Rub the nose of the bronze husky for luck. This one you can try, but it is bigger.
      S.wash('#d41b2c', 1.2);
      orb(S, 480, 400, 130, '#f4f7fc', { halo: 0.5 });
      loom(S, (a) => wolf(a, { f: '#26262e', fd: '#101016', m: '#fff', k: '#101016', iris: '#7fc8ff', ear: '#d8b0a8' }), { scale: 0.46 });
      pass(S, `<svg viewBox="0 0 300 90" width="100%" height="100%">${R(0, 10, 296, 62, '#1a7a4a', 'rx="8"')}${R(0, 44, 296, 8, '#f6f2ea')}${row(7, 14, 40, (x) => R(x, 20, 30, 22, LIT, 'rx="3"'))}${row(4, 40, 72, (x) => dot(x, 76, 11, '#22262f'))}${line('M150 10L176 -18', '#8d98ad', 4)}</svg>`, 300, 90, 512, { from: 6, to: 44 });
      S.fall('snowflake', 18, 12, 28);
      chant(S, ['GO', 'HUSKIES!'], { y: 38, size: 88, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#cc0001', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
