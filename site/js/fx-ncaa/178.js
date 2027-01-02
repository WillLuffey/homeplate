/* RIT's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, loom, W, H, LOOP, chant } = K;
  K.college('178', {
    glow: '#8a3a0a', eyebrow: 'Tigers of Brick City', icon: 'brick', neon: ['#ffd0a0', 'atom'],
    // RIT's brick on brick on brick, the Sentinel's tall bent steel, and Rochester's Wings of Progress downtown.
    town: ['#160a06', '#ffe0a8', () => hall(20, 120, 470, { c: '#a8523a', d: '#7c3826', t: '#8a4030', rt: 'flat', win: 'l', fl: 3, n: 4 }) + hall(190, 130, 490, { c: '#b8604a', d: '#8a4434', t: '#8a4030', rt: 'flat', fl: 3, n: 5 }) + P('M140 600L146 400L160 340L172 410L166 470L182 520L178 600H168L170 530L156 480L152 600Z', '#c8b098') + R(820, 400, 80, 200, '#9a9488') + row(4, 828, 18, (x) => R(x, 414, 9, 180, '#3a342c')) + [0, 1, 2, 3].map((i) => P(`M860 400Q${820 - i * 4} ${350 - i * 16} ${838 - i * 12} ${300 + i * 18}Q${862} ${330 + i * 8} 860 400ZM860 400Q${900 + i * 4} ${350 - i * 16} ${882 + i * 12} ${300 + i * 18}Q858 ${330 + i * 8} 860 400Z`, i % 2 ? '#c9d2de' : '#8a98b0')).join('') + R(740, 500, 70, 100, '#3a2430'), false],
    scene(S) {
      // Fifteen million bricks went into this campus. The tiger went through about forty of them just now.
      S.wash('#e0661a', 1.3);
      const fly = (dx, dy, r) => S.kf(`0%,9%{translate:0 0;rotate:0deg;opacity:1}30%{translate:${dx}px ${dy}px;rotate:${r}deg;opacity:1}46%,97%{translate:${dx * 1.5}px ${dy + 420}px;rotate:${r * 2}deg;opacity:0}100%{translate:0 0;opacity:0}`);
      loom(S, (a) => cat(a, {}), { scale: 0.45 });
      S.svg(row(6, 410, 32, (y, r) => row(7, 292 + (r % 2) * 28, 56, (x, c) => `<g style="transform-origin:${x + 26}px ${y + 14}px;animation:${fly(Math.round((x - 454) * 1.1), -90 - ((r * 7 + c * 13) % 9) * 22, ((r * 31 + c * 47) % 300) - 150)} ${LOOP}s ease-out infinite">${R(x, y, 53, 29, (r + c) % 3 ? '#b85a3e' : '#96442c')}${R(x, y, 53, 5, '#d8785a')}</g>`)), 0, 0, W, H, '', false);
      chant(S, ['GO', 'TIGERS!'], { y: 38, size: 94, colors: ['#ffd0a0', '#fff'], step: 12 });
      S.confetti(['#f76902', '#513127', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
