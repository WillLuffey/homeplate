/* South Carolina Upstate's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, n, LIT, hall, tower, W, H, LOOP, line, dot, chant } = K;
  K.college('2908', {
    glow: '#0a5a3a', eyebrow: 'Spartan Army', icon: 'military-helmet', neon: ['#a8ffd0', 'trident'],
    // Spartanburg's Morgan Square clock tower, 1881, and the mill chimneys the city was built on.
    town: ['#04160f', '#ffe0a8', () => [[20, '#a8523a', 490], [76, '#c9a878', 476], [200, '#8a4a34', 496], [256, '#b8745a', 484]].map(([x, c, y]) => R(x, y, 54, 600 - y, c) + R(x - 2, y - 7, 58, 9, '#e6dcc4') + row(3, x + 7, 15, (q) => arch(q, y + 16, 9, 24, LIT) + arch(q, y + 54, 9, 24, LIT))).join('') + tower(140, 50, 400, { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#4a5060', clk: 1, win: 'a', top: 'pyr', th: 50 }) + hall(740, 220, 500, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', win: 'a', fl: 3, n: 9 }) + P('M850 500L856 300H880L886 500Z', '#8a4434') + R(852, 294, 32, 10, '#e6dcc4'), false],
    scene(S) {
      // The shield wall locks, one bronze disc at a time, and then the spears come over the top.
      S.wash('#0a8a54', 1.2);
      const lock = S.kf('0%,100%{translate:0 300px}14%,86%{translate:0 0}'), jab = S.kf('0%,100%{translate:0 0}50%{translate:0 -26px}'), hold = S.kf('0%,16%{translate:0 360px}26%,86%{translate:0 0}97%,100%{translate:0 360px}');
      S.svg(`<g style="animation:${hold} ${LOOP}s ease-out infinite">${row(7, 228, 84, (x, i) => `<g style="animation:${jab} .7s ease-in-out -${n((i % 2) * 0.35)}s infinite">${R(x - 4, 420, 8, 200, '#8a5a34')}${P(`M${x} 352L${x + 14} 396L${x} 424L${x - 14} 396Z`, '#dfe6ee')}${P(`M${x} 352L${x + 14} 396L${x} 424Z`, '#9aa6b6')}</g>`)}</g>${row(5, 220, 130, (x, i) => `<g style="animation:${lock} ${LOOP}s cubic-bezier(.3,1.4,.5,1) -${n(0.5 - Math.abs(i - 2) * 0.16)}s infinite">${dot(x, 540, 82, '#8a6a24')}${dot(x, 540, 76, '#d8a83a')}${dot(x, 540, 62, '#0a6a42')}${line(`M${x - 34} 578L${x} 500L${x + 34} 578`, '#ffe08a', 13)}<path d="M${x - 62} 506A72 72 0 0 1 ${x - 20} 471" stroke="#fff3c0" stroke-width="7" fill="none" stroke-linecap="round"/></g>`)}`, 0, 0, W, H, '', false);
      chant(S, ['GO', 'UPSTATE!'], { y: 38, size: 88, colors: ['#a8ffd0', '#fff'], step: 12 });
      S.confetti(['#00703c', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
