/* Texas A&M-Corpus Christi's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, palmRow, orb, breaker, terrapin, line, act, svg, chant, text } = K;
  K.college('357', {
    glow: '#0a4a7a', eyebrow: 'Shakas up', icon: 'desert-island', neon: ['#a8fff0', 'turtle'],
    // Corpus Christi Bay: the tall new Harbor Bridge, the carrier Lexington at her berth, and palms on the Island.
    town: ['#051a2c', '#ffe0a8', () => P('M20 600L36 552H290L310 536L304 600Z', '#4a5668') + R(150, 500, 60, 52, '#5a6678') + R(164, 470, 34, 32, '#6a7688') + line('M180 470V430M166 446H194', '#8a96a8', 4) + text(70, 586, 26, '#dfe6f2', '16') + line('M36 552H290', '#8a96a8', 4) + R(600, 530, 380, 8, '#c9ced8') + [730, 890].map((X) => P(`M${X - 9} 600L${X - 3} 300H${X + 3}L${X + 9} 600Z`, '#dfe6f2') + row(9, 0, 1, (i) => line(`M${X} ${306 + i * 11}L${X - 80 + i * 8} 530M${X} ${306 + i * 11}L${X + 80 - i * 8} 530`, '#8fd0ff', 1.6))).join('') + palmRow([[320, 130]]), false],
    scene(S) {
      // Every summer the smallest sea turtles in the world get a beach, a crowd and a countdown. This is how one comes back.
      S.wash('#0a7ab0', 1.3);
      orb(S, 480, 400, 90, '#dffcff', { halo: 0.5 });
      const paddle = S.kf('0%,100%{rotate:-4deg;translate:0 0}50%{rotate:4deg;translate:0 -14px}');
      act(S, `<div style="width:100%;height:100%;animation:${paddle} 1.8s ease-in-out infinite">${svg(terrapin(S, { shell: '#4a6a5a', mark: '#a8d8b0', skin: '#8aa88a', edge: '#0a8a6a' }), 320, 190)}</div>`, 400, 238, [[0, -600, 400], [5, -600, 400], [20, 90, 330], [40, 260, 352], [66, 330, 330], [90, 1050, 400], [100, 1050, 400]]);
      breaker(S, { c: '#1a8ab0', hi: '#a8fff0' });
      chant(S, ['GO', 'ISLANDERS!'], { y: 42, size: 80, colors: ['#a8fff0', '#fff'], step: 12 });
      S.confetti(['#0067c5', '#007f3e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
