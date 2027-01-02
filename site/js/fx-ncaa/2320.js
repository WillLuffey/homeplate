/* Lamar's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, swoop, LOOP, line, chant, far } = K;
  K.college('2320', {
    glow: '#8a0a1a', eyebrow: 'Spindletop blows', icon: 'oil-drum', neon: ['#ffb0a8', 'drill'],
    // Beaumont's Spindletop-Gladys City: a street of wooden storefronts under a field of derricks.
    town: ['#14080a', '#ffe0a8', () => [[20, '#8a6a4a', 510], [82, '#a8805a', 496], [220, '#7a5a40', 506], [282, '#96704c', 516]].map(([x, c, y]) => R(x, y, 58, 600 - y, c) + R(x - 2, y - 8, 62, 10, '#d8c0a0') + R(x - 2, 556, 62, 5, '#5a4030') + row(2, x + 9, 26, (q) => R(q, y + 14, 14, 20, LIT)) + R(x + 22, 564, 14, 36, '#2a1a14')).join('') + [[700, 360], [800, 320], [900, 370]].map(([x, y]) => line(`M${x - 34} 600L${x - 8} ${y}H${x + 8}L${x + 34} 600`, '#9a7a54', 6) + row(5, 1, 1, (i) => { const q = y + (600 - y) * (i / 5.4), w = 8 + 26 * (i / 5.4), q2 = y + (600 - y) * ((i - 1) / 5.4), w2 = 8 + 26 * ((i - 1) / 5.4); return line(`M${n(x - w)} ${n(q)}H${n(x + w)}L${n(x - w2)} ${n(q2)}M${n(x - w)} ${n(q)}L${n(x + w2)} ${n(q2)}`, '#7a5c3c', 3.5); })).join(''), false],
    scene(S) {
      // January 10, 1901: a hundred and fifty feet of oil straight up for nine days. This one comes with a cardinal.
      S.wash('#c0202a', 1.2);
      const gush = S.kf('0%,10%{scale:1 0}18%,88%{scale:1 1}97%,100%{scale:1 0}'), run = S.kf('to{stroke-dashoffset:-160}'), drip = S.kf('0%{translate:0 0;opacity:1}100%{translate:0 300px;opacity:.6}');
      far(S, `<g style="transform-origin:480px 600px;animation:${gush} ${LOOP}s ease-out infinite">${P('M456 600Q470 400 440 250Q380 190 330 260Q300 300 290 380Q300 220 380 170Q440 130 480 180Q520 130 580 170Q660 220 670 380Q660 300 630 260Q580 190 520 250Q490 400 504 600Z', '#15100e')}${row(5, 462, 9, (x, i) => `<path d="M${x} 600Q${x + 4} 400 ${x - 6} 220" stroke="${i % 2 ? '#4a3a30' : '#2a201a'}" stroke-width="5" stroke-dasharray="60 20" fill="none" style="animation:${run} ${n(0.5 + i * 0.06)}s linear infinite"/>`)}</g>${row(14, 290, 29, (x, i) => `<ellipse cx="${x}" cy="300" rx="5" ry="10" fill="#15100e" style="animation:${drip} ${n(0.9 + (i % 4) * 0.2)}s ease-in -${n(i * 0.31)}s infinite"/>`)}`);
      swoop(S, { hd: '#e0202a', hdEdge: '#8a0a12', brow: '#ff6a5a', c1: '#ff4a4a', c2: '#c8141e', fe: '#e0202a', ed: '#6a060c', tip: '#fff', arm: '#a80e18', armHi: '#fff', tail: '#e0202a', tailHi: '#ff8a7a', band: '#fff', chest: '#f05040', side: '#a80e18', streak: '#8a0a12', bib: '#15100f' }, { w: 580, y: 286 });
      chant(S, ['GO', 'CARDINALS!'], { y: 42, size: 80, colors: ['#ffb0a8', '#fff'], step: 12 });
      S.confetti(['#c8102e', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
