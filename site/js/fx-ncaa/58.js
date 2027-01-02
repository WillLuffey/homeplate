/* South Florida's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, n, palmRow, gallop, beast, line, chant } = K;
  K.college('58', {
    glow: '#006747', eyebrow: 'Horns up', icon: 'ox', neon: ['#8fe0b0', 'sunrise'],
    // Tampa's towers, the silver minarets by the Hillsborough, and bulls in the MLK Plaza fountain.
    town: ['#04180f', '#ffe0a8', () => [[710, 50, 380], [766, 46, 310], [818, 56, 270], [880, 46, 350]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2c5a5a') + row(3, x + 7, (w - 6) / 3, (a) => R(n(a), y + 10, 7, 580 - y, '#ffe0a8', 'opacity=".45"'))).join('') + R(20, 540, 250, 60, '#a04a32') + row(4, 50, 60, (x) => R(x, 440, 16, 100, '#a04a32') + P(`M${x - 8} 440Q${x - 16} 410 ${x + 8} 384Q${x + 32} 410 ${x + 24} 440Z`, '#dfe5ee') + line(`M${x + 8} 384V362M${x + 2} 366a7 7 0 1 0 12 0`, '#c9ced8', 3)) + row(9, 30, 27, (x) => arch(x, 556, 15, 44, '#ffe0a8')) + palmRow([[290, 140], [670, 150], [940, 120]], '#12301f'), false],
    scene(S) {
      // The herd comes straight through town, horns down, green and gold on the wind.
      S.wash('#006747', 1.2);
      gallop(S, (k, i) => beast(k, { f: ['#3a2a22', '#5a3a28'][i % 2], horn: '#e8d8a8' }), { w: 330, y: 386, count: 3, gap: 290, t: 0.42, dust: '#d8d0a0' });
      S.stripes('#006747', '#cfc493', 22);
      chant(S, ['HORNS', 'UP!'], { y: 42, size: 90, colors: ['#8fe0b0', '#fff'], step: 12 });
      S.confetti(['#006747', '#cfc493', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
