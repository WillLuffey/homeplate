/* Morgan State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, trees, n, hall, tower, portico, up, loom, bear, dot, chant } = K;
  K.college('2415', {
    glow: '#0a3a7a', eyebrow: 'Fair Morgan', icon: 'drum', neon: ['#ffb070', 'arrow'],
    // Holmes Hall's clock and cupola at the top of the academic quad, all in Baltimore stone.
    town: ['#06122a', '#ffe0a8', (S) => {
      const o = { c: '#a8a294', d: '#7a7468', t: '#f3ead6', r: '#4a5a6a' };
      return hall(20, 290, 490, { ...o, rt: 'hip', rh: 32, win: 'a', fl: 2, n: 11, gap: [124, 206] }) + portico(126, 78, 480, { cols: 4, h: 28 }) + tower(144, 42, 380, { ...o, c: '#f3ead6', d: '#cfc8b4', clk: 1, bel: 2, top: 'dome', th: 34 }) + hall(740, 220, 510, { ...o, rt: 'hip', rh: 28, fl: 2, n: 8 }) + trees(S, [[690, 56]], '#16302a');
    }, false],
    scene(S) {
      // The Magnificent Marching Machine rolls on gears, and the gears are driven by a bear.
      S.wash('#f47937', 1.1);
      const a1 = S.kf('to{rotate:360deg}'), a2 = S.kf('to{rotate:-360deg}');
      const gear = (x, y, r, c, k, s) => `<g style="transform-origin:${x}px ${y}px;animation:${k} ${s}s linear infinite">${row(10, 0, 36, (a) => R(n(x - r * 0.16), n(y - r * 1.18), n(r * 0.32), n(r * 0.4), c, `transform="rotate(${a} ${x} ${y})"`))}${dot(x, y, r, c)}${dot(x, y, n(r * 0.55), '#0a1a34')}${dot(x, y, n(r * 0.28), c)}</g>`;
      up(S, gear(190, 510, 84, '#f47937', a1, 4) + gear(770, 510, 84, '#1f6ab8', a2, 4) + gear(330, 590, 56, '#1f6ab8', a2, 2.7) + gear(630, 590, 56, '#f47937', a1, 2.7), false, 260);
      loom(S, (a) => bear(a, { f: '#6a4024', fd: '#44280f', hi: '#8a5a34', iris: '#ffa03a' }), { scale: 0.42 });
      chant(S, ['GO', 'BEARS!'], { y: 38, size: 92, colors: ['#ffb070', '#8fb8ff'], step: 12 });
      S.confetti(['#014786', '#f47937', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
