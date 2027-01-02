/* Columbia's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, up, loom, W, H, LOOP, dot, chant } = K;
  K.college('171', {
    glow: '#4a86c8', eyebrow: 'Roar, lion, roar', icon: 'lion', neon: ['#c4e0ff', 'crown'],
    // Low Library's great dome on its steps, and Butler's long colonnade across the lawn.
    town: ['#08182c', '#ffe0a8', () => R(30, 480, 250, 120, '#dcd6c8') + P('M20 600L40 560H270L290 600Z', '#b8b2a4') + row(10, 62, 20, (x) => R(x, 470, 9, 92, '#f6f2e6')) + R(50, 456, 210, 16, '#f6f2e6') + R(70, 436, 170, 20, '#dcd6c8') + P('M76 436Q84 356 155 350Q226 356 234 436Z', '#c9c2b0') + P('M190 360Q226 376 234 436H206Q206 390 190 360Z', '#a8a08c') + hall(700, 260, 500, { c: '#c9bfa8', rt: 'flat', fl: 1, n: 12 }) + row(12, 712, 21, (x) => R(x, 510, 8, 74, '#f6f2e6')), false],
    scene(S) {
      // A pale blue mane, a gold crown and a roar that carries down Broadway.
      S.wash('#6cacE4', 1.1);
      loom(S, (a) => cat(a, { st: '', f: ['#8a6a44', '#c9a06a', '#e8c894'], ear: '#8a6a44', br: '#d0a870', sh: '#8a6a44', ch: '#fff6ea', lidc: '#c9a06a', iris: ['#fff6c0', '#ffc72c', '#a86a00'], mane: '#8fc4f0', maneD: '#3a78b8' }), { scale: 0.42, y: 356 });
      up(S, `<g transform="translate(480 372)">${P('M-70 20L-84 -34L-44 -8L-26 -50L0 -14L26 -50L44 -8L84 -34L70 20Z', '#ffc72c')}${R(-70, 16, 140, 14, '#d8982a')}${[-26, 0, 26].map((x) => dot(x, 23, 5, '#4a86c8')).join('')}</g>`, true, 300);
      const ring = S.kf('0%,58%{scale:.3;opacity:0}62%{opacity:.8}80%,100%{scale:3;opacity:0}');
      [0, 0.25, 0.5].forEach((d) => S.svg('<circle cx="480" cy="540" r="120" fill="none" stroke="#c4e0ff" stroke-width="6"/>', 0, 0, W, H, `${ring} ${LOOP}s ease-out ${d}s infinite`, true, 'transform-origin:480px 540px;'));
      chant(S, ['ROAR,', 'LION,', 'ROAR!'], { y: 42, size: 70, colors: ['#fff', '#c4e0ff', '#ffe08a'], step: 10 });
      S.confetti(['#6cace4', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
