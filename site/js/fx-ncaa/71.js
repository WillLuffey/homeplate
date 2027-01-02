/* Bradley's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, up, pyro, dot, chant, burst } = K;
  K.college('71', {
    glow: '#a50000', eyebrow: 'Kaboom', icon: 'gear', neon: ['#ffb0a8', 'tractor'],
    // Bradley Hall's limestone tower, and the big yellow machines they build across the river.
    town: ['#17060a', '#ffe0a8', () => {
      const o = { c: '#c9bb9a', d: '#96886a', t: '#e6dcc0', r: '#4a5060' };
      return hall(20, 260, 500, { ...o, rt: 'hip', rh: 40, win: 'a', fl: 3, n: 10 }) + tower(112, 70, 370, { ...o, bel: 3, win: 'a', top: 'battle', slits: 1, clk: 1 }) + P('M700 560H900L920 600H680Z', '#22222a') + R(760, 470, 140, 80, '#f5b81e') + R(840, 420, 62, 60, '#f5b81e') + R(848, 428, 46, 36, '#9fd0e0') + P('M760 500L700 460L690 560L712 566Z', '#d89a0e') + row(6, 706, 38, (x) => dot(x, 580, 14, '#5c667c'));
    }, false],
    scene(S) {
      // Gears the size of a garage mesh, turn twice, and the whole works goes up in red.
      S.wash('#d01020', 1.2);
      const a1 = S.kf('to{rotate:360deg}'), a2 = S.kf('to{rotate:-360deg}');
      const gear = (x, y, r, c, d, k, s) => `<g style="transform-origin:${x}px ${y}px;animation:${k} ${s}s linear infinite">${row(12, 0, 30, (a) => R(x - r * 0.13, y - r * 1.16, r * 0.26, r * 0.4, c, `transform="rotate(${a} ${x} ${y})"`))}${dot(x, y, r, c)}${dot(x, y, r * 0.74, d)}${row(5, 0, 72, (a) => R(x - r * 0.08, y - r * 0.76, r * 0.16, r * 0.76, c, `transform="rotate(${a} ${x} ${y})"`))}${dot(x, y, r * 0.28, c)}${dot(x, y, r * 0.14, '#15151c')}</g>`;
      up(S, gear(400, 500, 104, '#c9ced8', '#5c667c', a1, 4) + gear(596, 470, 78, '#d01020', '#7a0a12', a2, 3) + gear(600, 604, 50, '#f5b81e', '#a87410', a1, 2), false, 320);
      pyro(S, [70, 240, 720, 900], ['#ff4a3a', '#ffd23f', '#fff6c8'], 260);
      [24, 48, 70].forEach((a) => burst(S, 500, 480, ['#ffd23f', '#fff', '#ff6a1f'], a, 16, 260));
      chant(S, ['GO', 'BRADLEY!'], { y: 40, size: 86, colors: ['#ffb0a8', '#fff'], step: 12 });
      S.confetti(['#a50000', '#c0c0c0', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
