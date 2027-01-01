/* Wake Forest's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, glow, n, hall, tower, portico, up, drift, toss, streamer, rollOf, line, dot, chant, fill } = K;
  K.college('154', {
    glow: '#9e7e38', eyebrow: 'Roll the Quad', icon: 'top-hat', neon: ['#ffe0a0', 'candle'],
    // Wait Chapel's steeple at the head of Hearn Plaza, with the ash trees that get rolled.
    town: ['#14110a', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f6f0e2', r: '#3b4152' };
      return hall(20, 250, 510, { ...o, rt: 'gable', rh: 60, fl: 1, win: 'a', n: 8, gap: [92, 196] }) + R(110, 400, 70, 200, o.c) + tower(120, 50, 330, { c: o.t, d: '#cfc8b4', t: o.t, r: '#5f9a8c', clk: 1, bel: 2, top: 'spire', th: 170 }) + portico(92, 106, 510, { c: o.t, d: o.d, cols: 4, h: 34 }) + hall(700, 250, 510, { ...o, rt: 'hip', fl: 2, n: 10 }) + [660, 300].map((x) => line(`M${x} 600V500M${x} 540L${x - 40} 480M${x} 520L${x + 40} 470M${x} 500L${x - 14} 440`, '#4a3a2a', 9) + `<g fill="#2a4a34" opacity=".9">${dot(x - 40, 470, 30)}${dot(x + 38, 462, 32)}${dot(x - 6, 436, 36)}</g>`.replace(/fill="undefined"/g, '')).join('');
    }, false],
    scene(S) {
      // Every roll in Winston-Salem goes up into the trees; candles are lit all along the wall.
      S.wash('#9e7e38', 1.5);
      toss(S, rollOf('#fff', '#9e7e38'), 60, 220, 26, { lo: 36, hi: 62, every: 2.6 });
      drift(S, streamer('#fffaf0'), 24, 210, 20, { lo: 14, hi: 24, tilt: 24 });
      const f = S.kf('from{scale:1 .8}to{scale:.86 1.2}');
      up(S, row(13, 260, 36.5, (x, i) => { const h = 44 + (i % 3) * 12; return `${R(n(x), 600 - h, 14, h, '#fffaf0')}${R(n(x + 9), 600 - h, 5, h, '#d8ccb0')}<g style="transform-origin:${n(x + 7)}px ${600 - h}px;animation:${f} ${n(0.2 + (i % 4) * 0.05)}s ease-in-out infinite alternate">${glow(n(x + 7), 588 - h, 20, 20, '#ffb02e', 0.7)}${P(`M${n(x + 7)} ${568 - h}Q${n(x + 17)} ${590 - h} ${n(x + 7)} ${598 - h}Q${n(x - 3)} ${590 - h} ${n(x + 7)} ${568 - h}Z`, '#ffd23f')}</g>`; }));
      chant(S, ['GO', 'DEACS!'], { y: 38, size: 88, colors: ['#ffe0a0', '#fff'], step: 12 });
    },
  });
})(window.HP.fxKit);
