/* Bryant's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, n, LIT, hall, up, loom, bulldog, line, chant } = K;
  K.college('2803', {
    glow: '#7a5a14', eyebrow: 'Mind the Archway', icon: 'dog-face', neon: ['#ffe08a', 'gate'],
    // Smithfield's glass-domed rotunda, and the iron Archway no student walks through before graduation day.
    town: ['#100c06', '#ffe0a8', () => hall(20, 260, 510, { c: '#8a8478', d: '#5e594f', t: '#c9c3b6', rt: 'flat', fl: 2, n: 9, gap: [110, 192] }) + P('M100 510Q150 420 202 510Z', '#8fb8d8') + line('M100 510Q150 420 202 510M150 466V510M124 478V510M176 478V510', '#e6e0d0', 3) + R(100, 510, 102, 90, '#a8a294') + arch(132, 540, 38, 60, LIT) + hall(740, 220, 520, { c: '#a8523a', t: '#e6dcc4', rt: 'hip', rh: 24, fl: 2, n: 7 }), false],
    scene(S) {
      // Walk through it early and you will never graduate. Tupper waits on the other side and dares you.
      S.wash('#b8923a', 1.3);
      const iron = '#c9a95a';
      up(S, `${R(210, 380, 42, 230, '#8f8a80')}${R(708, 380, 42, 230, '#8f8a80')}${R(202, 370, 58, 14, '#c9c3b6')}${R(700, 370, 58, 14, '#c9c3b6')}<path d="M232 400Q480 220 728 400" fill="none" stroke="${iron}" stroke-width="12"/><path d="M232 430Q480 262 728 430" fill="none" stroke="${iron}" stroke-width="7"/>${row(11, 268, 42, (x) => { const t = (x - 232) / 496, y = 400 - 360 * t * (1 - t); return `<circle cx="${x}" cy="${n(y + 15)}" r="11" fill="none" stroke="${iron}" stroke-width="4"/>`; })}`, false, 300);
      loom(S, (a) => bulldog(a, { collar: '#15151a', stud: '#e8b838', p: '#c9a46a' }), { scale: 0.42, hinge: 480 });
      chant(S, ['GO', 'BRYANT!'], { y: 38, size: 90, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#b4975a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
