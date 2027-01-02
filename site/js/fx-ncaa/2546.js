/* Southeast Missouri State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, portico, dome, water, swoop, embers, line, chant, far } = K;
  K.college('2546', {
    glow: '#9a0a1a', eyebrow: 'Cape\'s red sky', icon: 'hot-pepper', neon: ['#ffc8b0', 'riverboat'],
    // Academic Hall's copper dome over Cape Girardeau, and the golden-lit cables of the Emerson Bridge.
    town: ['#14060a', '#ffe0a8', () => hall(20, 290, 490, { c: '#c9bfa8', d: '#968c76', t: '#f0e8d8', rt: 'flat', win: 'a', fl: 3, n: 11, gap: [110, 220] }) + portico(112, 106, 474, { cols: 6, h: 34 }) + R(122, 420, 86, 50, '#c9bfa8') + dome(165, 430, 46, { c: '#5f9a8c', t: '#f0e8d8', drum: 30 }) + R(600, 556, 380, 8, '#c9ced8') + [720, 880].map((X) => R(X - 5, 350, 10, 250, '#dfe6f2') + row(8, 0, 1, (i) => line(`M${X} ${356 + i * 10}L${X - 80 + i * 9} 556M${X} ${356 + i * 10}L${X + 80 - i * 9} 556`, '#ffe0a8', 1.8))).join(''), false],
    scene(S) {
      // The whole sky over the Mississippi turns red, and then part of it folds its wings and dives.
      S.wash('#d8202a', 1.4);
      far(S, P('M-20 600V540Q240 520 480 536T980 528V600Z', '#2a1a30'));
      swoop(S, { hd: '#8a0a14', hdEdge: '#4a040a', brow: '#ff8a7a', c1: '#f05a4a', c2: '#b81420', fe: '#d0202a', ed: '#5a060c', tip: '#1c0204', arm: '#8a0a14', armHi: '#ffb0a0', tail: '#ff4a3a', tailHi: '#ffb0a0', band: '#4a040a' }, { w: 620, y: 272 });
      embers(S, 480, 590, ['#ff8a5a', '#ffd23f', '#fff'], 20, 520);
      water(S, '#7a2a3a', 36);
      chant(S, ['GO', 'REDHAWKS!'], { y: 40, size: 84, colors: ['#ffc8b0', '#fff'], step: 12 });
      S.confetti(['#c8102e', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
