/* UIC's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, blaze, embers, line, chant } = K;
  K.college('82', {
    glow: '#001e62', eyebrow: 'City on fire', icon: 'fire', neon: ['#ff9a8a', 'drumkit'],
    // University Hall, wider at the top than the bottom, with the Loop's black towers behind.
    town: ['#050a1e', '#ffe0a8', () => P('M50 600L62 480H58V400H54V300H176V400H172V480H168L180 600Z', '#a8a294') + P('M154 300H176V400H172V480H168L180 600H160Z', '#77715f') + row(7, 62, 15, (x) => R(x, 310, 7, 270, '#2a3040')) + [[700, 50, 400], [758, 64, 260], [830, 46, 360], [884, 70, 320]].map(([x, w, y]) => R(x, y, w, 600 - y, '#1a2444') + row(4, x + 6, w / 4.3, (q) => R(q, y + 12, 7, 560 - y, LIT, 'opacity=".4"'))).join('') + line('M776 260V200M806 260V200', '#1a2444', 6), false],
    scene(S) {
      // Chicago burned once and came back bigger. They named the team after it.
      S.wash('#d50032', 1.3);
      [60, 220, 380, 580, 740, 900].forEach((x, i) => blaze(S, x, [190, 230, 260, 260, 230, 190][i], { cs: i % 2 ? ['#0a2a9a', '#2f6aff', '#8fc0ff', '#f0f8ff'] : undefined }));
      embers(S, 480, 520, ['#ffd23f', '#ff6a1f', '#8fc0ff'], 34, 460);
      S.fireworks([[480, 90, '#ff6a5a', 0], [130, 120, '#8fc0ff', 0.8], [840, 120, '#fff', 1.4]]);
      chant(S, ['FIRE', 'UP,', 'FLAMES!'], { y: 40, size: 76, colors: ['#ff9a8a', '#fff', '#8fc0ff'], step: 9 });
      S.confetti(['#001e62', '#d50032', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
