/* Sacramento State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hall, portico, dome, hornet, line, act, svg, chant } = K;
  K.college('16', {
    glow: '#00573c', eyebrow: 'Stingers up', icon: 'honeybee', neon: ['#ffe08a', 'bridge'],
    // The Capitol dome and the gold Tower Bridge over the Sacramento.
    town: ['#04180f', '#ffe0a8', () => hall(20, 260, 520, { c: '#ece6d6', t: '#fff', r: '#c9ced8', rt: 'flat', fl: 2, n: 12, gap: [100, 200] }) + portico(104, 92, 510, { c: '#fff', d: '#d8d2c2', cols: 6, h: 28 }) + dome(150, 484, 52, { c: '#e9eef2', t: '#fff', drum: 40, pin: '#e8b838' }) + [[700], [880]].map(([x]) => R(x, 300, 34, 300, '#d8a82a') + R(x + 24, 300, 10, 300, '#a87c14') + R(x + 8, 320, 12, 180, '#7a5a10')).join('') + R(640, 540, 330, 14, '#d8a82a') + R(734, 440, 146, 12, '#d8a82a') + line('M700 320Q650 500 600 540M914 320Q940 480 980 530', '#d8a82a', 6) + row(5, 752, 28, (x) => line(`M${x} 452V540`, '#d8a82a', 4)), false],
    scene(S) {
      // The nest empties: one very large hornet, and everybody she knows.
      S.wash('#00573c', 1.3);
      const big = svg(hornet(S, { f: '#e8c85a' }), 300, 260), hov = S.kf('0%,100%{translate:0 0;rotate:-5deg}50%{translate:0 -18px;rotate:5deg}');
      act(S, `<div style="width:100%;height:100%;animation:${hov} .7s ease-in-out infinite">${big}</div>`, 270, 234, [[0, 345, -700, 180, 0.4], [6, 345, -700, 180, 0.4], [20, 345, 372, 0, 1.1], [24, 345, 352], [50, 250, 356, -8], [70, 440, 356, 8], [82, 345, 352], [95, 345, -700, -10, 0.5], [100, 345, -700, -10, 0.5]], { ease: 'ease-in-out', front: false });
      for (let i = 0; i < 14; i++) { const w = Math.round(S.R(44, 76)), y = S.R(30, 500), a = S.R(2, 34), d = i % 2 ? 1 : -1; act(S, svg(hornet(S, { f: '#e8c85a' }), 300, 260), w, w * 0.87, [[0, d > 0 ? -200 : 1100, y, 90 * d], [a, d > 0 ? -200 : 1100, y, 90 * d], [a + 18, 480 - d * 200, y - 70, 70 * d], [a + 30, 480 + d * 100, y + 50, 110 * d], [a + 50, d > 0 ? 1200 : -300, y - 50, 80 * d], [100, d > 0 ? 1200 : -300, y - 50, 80 * d]]); }
      chant(S, ['STINGERS', 'UP!'], { y: 40, size: 86, colors: ['#ffe08a', '#fff'], step: 13 });
      S.confetti(['#00573c', '#c4b581', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
