/* Tennessee State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { sousas, R, P, row, cat, LIT, hall, portico, loom, chant } = K;
  K.college('2634', {
    glow: '#1a2a8a', eyebrow: 'Aristocrat of Bands', icon: 'trophy', neon: ['#ffb0c0', 'horn'],
    // Tennessee State's stone-columned administration hall in Nashville, and the two-eared tower downtown.
    town: ['#060a24', '#ffe0a8', () => hall(20, 260, 490, { c: '#c9bfa8', d: '#968c76', t: '#f0e8d8', rt: 'flat', fl: 3, n: 9, gap: [98, 202] }) + portico(100, 100, 480, { cols: 6, h: 32 }) + P('M800 600V360L806 300L820 350H876L890 300L896 360V600Z', '#3a4878') + row(5, 810, 17, (x) => R(x, 376, 7, 220, LIT, 'opacity=".5"')) + [[730, 56, 460], [910, 50, 430]].map(([x, w, y]) => R(x, y, w, 600 - y, '#26284a')).join(''), false],
    scene(S) {
      // A college marching band went and won a Grammy. The tiger behind them takes the credit.
      S.wash('#2a3ad0', 1.2);
      loom(S, (a) => cat(a, { iris: ['#eaf4ff', '#4a90ff', '#0a2a9a'] }), { scale: 0.36, y: 372 });
      sousas(S, 'TSU', { c: '#ffffff', d: '#b0bcd8', face: '#00539f', ink: '#ffffff', y: 470 });
      S.rise('musical-notes', 12, 22, 40);
      chant(S, ['GO', 'BIG', 'BLUE!'], { y: 42, size: 84, colors: ['#ffb0c0', '#a8c4ff', '#fff'], step: 10 });
      S.confetti(['#00539f', '#e4002b', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
