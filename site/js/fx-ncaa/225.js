/* Brown's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, loom, bear, W, H, LOOP, dot, chant } = K;
  K.college('225', {
    glow: '#4e3629', eyebrow: 'Ever true', icon: 'bear', neon: ['#ffb0a0', 'sunrise'],
    // University Hall at the top of College Hill, and the Carrie Tower's green-topped clock.
    town: ['#140c08', '#ffe0a8', () => hall(20, 210, 500, { c: '#8a5a44', t: '#e6d8b8', r: '#3b4152', rt: 'hip', rh: 30, fl: 3, n: 8 }) + tower(112, 28, 440, { c: '#f3ead6', d: '#cfc4a8', t: '#f3ead6', r: '#3b4152', bel: 2, top: 'dome', th: 20 }) + tower(880, 46, 330, { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#5f9a8c', clk: 1, bel: 2, top: 'pyr', th: 50, slits: 2 }), false],
    scene(S) {
      // The Van Wickle Gates open twice a year. Tonight is a third time, and something is waiting behind them.
      S.wash('#c00404', 1.1);
      loom(S, (a) => bear(a, { f: '#7a4a2c', fd: '#4f2e1a', m: '#d8a878', hi: '#9a643e', iris: '#ffb02e' }), { scale: 0.46 });
      const bars = row(7, 300, 27, (x) => R(x, 400, 6, 200, '#2a2e3a') + P(`M${x - 4} 402L${x + 3} 382L${x + 10} 402Z`, '#e8b838')) + R(296, 430, 176, 7, '#2a2e3a') + R(296, 540, 176, 7, '#2a2e3a') + `<circle cx="384" cy="488" r="34" fill="none" stroke="#e8b838" stroke-width="6"/>` + row(6, 306, 27, (x) => `<circle cx="${x + 11}" cy="556" r="8" fill="none" stroke="#e8b838" stroke-width="3"/>`);
      const leaf = (d) => `<g style="transform-origin:${d > 0 ? 296 : 664}px 500px;animation:${S.kf('0%,14%{scale:1 1}30%,88%{scale:.16 1}98%,100%{scale:1 1}')} ${LOOP}s ease-in-out infinite">${d > 0 ? bars : `<g transform="translate(960 0) scale(-1 1)">${bars}</g>`}</g>`;
      S.svg(leaf(1) + leaf(-1) + [252, 664].map((x) => R(x, 376, 44, 224, '#a04a32') + R(x - 6, 366, 56, 14, '#e6d8b8') + dot(x + 22, 346, 18, '#e6d8b8')).join(''), 0, 0, W, H, '', true);
      chant(S, ['GO', 'BRUNO!'], { y: 38, size: 92, colors: ['#ffb0a0', '#fff'], step: 12 });
      S.confetti(['#4e3629', '#c00404', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
