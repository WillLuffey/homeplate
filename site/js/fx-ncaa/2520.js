/* Rider's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { legsOf, R, row, hall, tower, portico, puffs, horse, line, act, svg, chant, text } = K;
  K.college('2520', {
    glow: '#7a0a24', eyebrow: 'Trenton makes, the world takes', icon: 'horse', neon: ['#ffb0c0', 'drill'],
    // The Trenton Makes bridge and its red neon letters, a few miles from the Lawrenceville lawn.
    town: ['#14060a', '#ffe0a8', () => hall(20, 240, 510, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 9, gap: [100, 180] }) + portico(102, 76, 494, { cols: 4, h: 28 }) + tower(124, 32, 420, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 28 }) + R(580, 552, 400, 8, '#4a5468') + row(5, 580, 84, (x) => line(`M${x} 552L${x + 22} 476H${x + 62}L${x + 84} 552M${x + 22} 476L${x + 42} 552L${x + 62} 476`, '#5f9a8c', 6)) + text(770, 468, 34, '#ff4a4a', 'TRENTON MAKES') + [664, 832].map((x) => R(x - 7, 560, 14, 40, '#8a7a64')).join(''), false],
    scene(S) {
      // They named the team for something nobody has managed to saddle. It would like to show you why.
      S.wash('#a80532', 1.2);
      const buck = S.kf('0%,100%{rotate:0deg;translate:0 0}18%{rotate:-24deg;translate:0 -50px}38%{rotate:4deg;translate:0 0}58%{rotate:26deg;translate:0 -56px}80%{rotate:-4deg;translate:0 0}');
      act(S, `<div style="width:100%;height:100%;transform-origin:50% 80%;animation:${buck} 1.15s ease-in-out infinite">${svg(horse(legsOf(S, 0.57), { f: '#6a3a22', fd: '#40200f', hi: '#a8643c', mane: '#15100c', blaze: '#fff', sock: '#fff' }), 420, 270)}</div>`, 430, 276, [[0, -500, 326], [5, -500, 326], [26, 200, 326], [46, 300, 326], [66, 240, 326], [88, 1020, 326], [100, 1020, 326]]);
      S.svg(puffs(S, '#d8b0a0', 700, 120), 130, 480, 700, 120);
      chant(S, ['RIDE', 'THE', 'BRONC!'], { y: 42, size: 80, colors: ['#ffb0c0', '#fff'], step: 10 });
      S.confetti(['#a80532', '#c9ced8', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
