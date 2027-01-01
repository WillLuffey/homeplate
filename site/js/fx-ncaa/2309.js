/* Kent State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, portico, strikes, dot, act, svg, chant } = K;
  K.college('2309', {
    glow: '#002664', eyebrow: 'Flashes!', icon: 'high-voltage', neon: ['#ffd24d', 'acorn'],
    // Hilltop Drive's brick fronts and the library tower, twelve floors over campus.
    town: ['#061026', '#ffe0a8', (S) => R(60, 250, 84, 350, '#c9c0aa') + R(126, 250, 18, 350, '#9a917a') + row(5, 68, 12, (x) => R(x, 264, 6, 330, '#3a4a6a')) + R(54, 240, 96, 12, '#e6e0d0') + hall(150, 120, 510, { c: '#c98a5a', rt: 'hip', fl: 2, r: '#3b4152' }) + hall(700, 250, 500, { c: '#c98a5a', rt: 'flat', fl: 2, n: 10, gap: [790, 866] }) + portico(786, 84, 496, { c: '#ece0c8', d: '#a06a40', cols: 4, h: 28 }) + trees(S, [[290, 46], [660, 54]], '#16324a'), false],
    scene(S) {
      // Golden bolts all along the hill, and the black squirrels who were here first.
      S.wash('#eaab00', 0.9);
      strikes(S, [190, 770, 480, 330, 640], '#ffd23f', { at: 6, every: 13 });
      const sq = svg(`${P('M20 120Q-20 60 24 26Q60 0 76 40Q56 40 52 66Q50 96 76 110Z', '#1b1b24')}${P('M30 112Q-2 60 32 36Q50 24 62 40Q44 48 42 72Q42 98 64 110Z', '#3a3a4a')}${P('M52 120Q48 76 90 70Q100 46 128 48L134 32L142 50Q166 60 164 74Q150 86 130 84Q132 108 120 124H60Z', '#22222c')}${dot(144, 64, 4.5, '#ffe14d')}${P('M118 90L142 92L138 100L116 102Z', '#1b1b24')}${P('M140 84Q158 82 158 96Q150 110 140 98Z', '#c98a3a')}${P('M138 86Q150 76 160 86Z', '#7a4a1e')}`, 170, 130);
      const run = S.kf('0%,100%{rotate:-8deg;translate:0 0}50%{rotate:10deg;translate:0 -30px}');
      [[0, 0], [1, 9], [2, 18]].forEach(([i, a]) => act(S, `<div style="width:100%;height:100%;animation:${run} .4s ease-in-out infinite">${sq}</div>`, 170, 130, [[0, -300, 470 - i * 8], [4 + a, -300, 470 - i * 8], [26 + a, 420, 470 - i * 8], [34 + a, 440, 470 - i * 8], [58 + a, 1300, 470 - i * 8], [100, 1300, 470 - i * 8]]));
      chant(S, ['GO', 'FLASHES!'], { y: 40, size: 84, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#002664', '#eaab00', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
