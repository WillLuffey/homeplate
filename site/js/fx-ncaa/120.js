/* Maryland's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, terrapin, line, act, svg, chant } = K;
  K.college('120', {
    glow: '#ce1126', eyebrow: 'Fear the turtle', icon: 'turtle', neon: ['#ffd24d', 'M300 60a44 44 0 1 0 1 0M300 148V250H200M540 300a44 44 0 1 0 1 0M452 345H350V250H300M300 540a44 44 0 1 1 1 0M300 452V350H400M60 300a44 44 0 1 1 1 0M148 300H250V350H300M250 130V200M350 130V250M200 250H130'],
    // McKeldin Library's portico and the Memorial Chapel's white steeple.
    town: ['#1a0608', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f6f0e2', r: '#4a4550' };
      return hall(20, 190, 520, { ...o, rt: 'gable', rh: 40, fl: 1, win: 'a' }) + R(84, 430, 62, 100, o.c) + tower(92, 46, 380, { c: o.t, d: '#cfc8b4', t: o.t, r: '#5f9a8c', clk: 1, bel: 2, top: 'spire', th: 150 }) + portico(66, 98, 520, { c: o.t, d: o.d, cols: 4, h: 28 }) + hall(690, 260, 480, { ...o, rt: 'hip', rh: 30, fl: 3, n: 10, gap: [770, 870] }) + portico(764, 112, 476, { c: o.t, d: o.d, cols: 6, h: 34 });
    }, false],
    scene(S) {
      // A diamondback tramps across under the state flag's black and gold, red and white.
      S.wash('#ce1126', 1.5);
      const turtle = svg(terrapin(S), 320, 190), rock = S.kf('0%,100%{rotate:-3deg;translate:0 0}50%{rotate:3deg;translate:0 -8px}');
      act(S, `<div style="width:100%;height:100%;animation:${rock} .6s ease-in-out infinite">${turtle}</div>`, 400, 238, [[0, -900, 366], [4, -900, 366], [34, 270, 366], [62, 330, 366], [96, 1500, 366], [100, 1500, 366]]);
      const quarter = (x) => act(S, svg(`${row(6, 0, 23, (a, i) => R(a, 0, 23.500, 90, i % 2 ? '#15151a' : '#ffd24d'))}${P('M0 90L138 0V34L52 90Z', '#15151a')}${P('M0 56L86 0H34L0 22Z', '#ffd24d')}${R(138, 0, 138, 90, '#fff')}${P('M138 0H207V45H138ZM207 45H276V90H207Z', '#ce1126')}${[[172, 22, '#fff'], [242, 22, '#ce1126'], [172, 68, '#ce1126'], [242, 68, '#fff']].map(([a, b, c]) => line(`M${a - 20} ${b}H${a + 20}M${a} ${b - 15}V${b + 15}`, c, 9)).join('')}<path d="M0 0H276V90H0Z" fill="none" stroke="#fff" stroke-width="5"/>`, 276, 90), 260, 86, [[0, x, -700, 8], [8, x, -700, 8], [20, x, 30, -4], [26, x, 30, 3], [40, x, 30, -3], [54, x, 30, 3], [68, x, 30, -3], [84, x, 30, 2], [96, x, -700, 0], [100, x, -700, 0]], { front: false, high: true });
      quarter(-150); quarter(850);
      chant(S, ['FEAR', 'THE', 'TURTLE'], { y: 40, size: 74, colors: ['#ffd24d', '#fff', '#ff6a72'], step: 10 });
      S.confetti(['#ce1126', '#ffd24d', '#111', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
