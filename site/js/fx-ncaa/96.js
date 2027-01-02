/* Kentucky's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hills, cat, hall, tower, portico, gallop, loom, horse, line, chant } = K;
  K.college('96', {
    glow: '#0033a0', eyebrow: 'Go Big Blue', icon: 'horse', neon: ['#6fa0ff', 'claw'],
    // Memorial Hall, its white steeple over a columned porch, with a bluegrass paddock fence and Big Blue's tall towers.
    town: ['#061334', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f3ead6', r: '#3b4152' };
      return hills([[120, 540], [420, 520], [700, 545], [900, 520]], '#14408a') + hall(40, 210, 500, { ...o, rt: 'gable', rh: 44, fl: 1, win: 'a' }) + R(118, 380, 56, 90, o.t) + tower(126, 40, 350, { c: o.t, d: '#cfc4ac', t: o.t, r: '#f3ead6', clk: 1, bel: 2, top: 'spire', th: 150 }) + portico(92, 108, 510, { c: o.t, d: o.d, cols: 6, h: 30 })
        + [[780, 60, 370], [856, 60, 340]].map(([x, w, y]) => R(x, y, w, 600 - y, '#8894ac') + row(4, x + 7, 13, (a) => R(a, y + 10, 6, 580 - y, '#232c44')) + R(x - 3, y - 6, w + 6, 8, '#cfd6e2')).join('') + line('M260 560H780M260 580H780', '#fff', 4) + row(11, 262, 51, (x) => R(x, 548, 6, 52, '#fff'));
    }, false],
    scene(S) {
      // A wildcat roars over the bluegrass, and the thoroughbreds go by along the rail.
      S.wash('#0033a0', 1.3);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6a5138', '#a58258', '#c9a880'], ear: '#6a5138', br: '#b8966c', sh: '#6a5138', ch: '#f6ecd8', tuft: '#15151a', iris: ['#cfe4ff', '#4f8cff', '#0033a0'], lidc: '#a58258' }), { y: 236, scale: 0.5, x: 240 });
      gallop(S, (k, i) => horse(k, [{ f: '#6a3a20', fd: '#452312', tack: '#6fa0ff' }, { f: '#2a2422', fd: '#15110f', tack: '#fff' }][i % 2]), { w: 230, y: 452, count: 2, gap: 260, dust: '#6fa0ff', t: 0.4 });
      chant(S, ['GO', 'BIG', 'BLUE'], { y: 38, size: 84, colors: ['#fff', '#6fa0ff'], step: 10 });
      S.confetti(['#0033a0', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
