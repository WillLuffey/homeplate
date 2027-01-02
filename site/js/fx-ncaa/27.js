/* UC Riverside's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, loom, bear, W, H, dot, chant, far, text } = K;
  K.college('27', {
    glow: '#14234f', eyebrow: 'Highland', icon: 'musical-note', neon: ['#ffe08a', 'bagpipes'],
    // The Carillon's forty-eight bells in fluted concrete, and the giant C on the Box Springs.
    town: ['#071028', '#ffe0a8', () => P('M80 600V290L100 270H150L170 290V600Z', '#e6e0d0') + row(5, 86, 17, (x) => P(`M${x} 600V300L${x + 5} 288L${x + 10} 300V600Z`, '#b8b2a0')) + row(4, 94, 16, (x) => R(x, 306, 8, 54, '#2a2420')) + hall(180, 120, 520, { c: '#c9a080', rt: 'flat', fl: 2, n: 4 }) + [[700, 50], [780, 56], [870, 50], [940, 54]].map(([x, r]) => dot(x, 594 - r, r, '#1f5a2c') + row(5, 0, 1, (_, i) => dot(x - r * 0.6 + ((i * 31) % (r * 1.2)), 566 - r + ((i * 19) % 50), 6, '#ff8a1f'))).join(''), false],
    scene(S) {
      // Drones up, tartan out, and a bear in no mood for the lowlands.
      far(S, P('M-20 600V480L140 420L300 460L460 390L640 440L800 370L980 430V600Z', '#8a6a4a') + text(800, 470, 84, '#ffd24d', 'C'));
      S.wash('#ffb81c', 0.9);
      loom(S, (a) => bear(a, { f: '#5a4030', fd: '#3a281e', m: '#d0a880', hi: '#7a5a42', iris: '#5ab0ff' }), { scale: 0.44 });
      const fl = S.kf('from{translate:0 0}to{translate:-120px 0}');
      S.svg(`<g style="animation:${fl} 3s linear infinite">${row(10, -20, 120, (x) => `<g transform="translate(${x} 556)">${R(0, 0, 120, 60, '#14234f')}${R(20, 0, 26, 60, '#1f5a3a')}${R(74, 0, 26, 60, '#1f5a3a')}${R(0, 20, 120, 18, '#1f5a3a', 'opacity=".8"')}${R(58, 0, 5, 60, '#ffd24d')}${R(0, 27, 120, 4, '#ffd24d')}${R(8, 0, 3, 60, '#e8f0ff')}${R(108, 0, 3, 60, '#e8f0ff')}</g>`)}</g>`, 0, 0, W, H, '', true);
      S.rise('musical-note', 10, 22, 40);
      chant(S, ['GO', 'HIGHLANDERS!'], { y: 42, size: 70, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#14234f', '#ffb81c', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
