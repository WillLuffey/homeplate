/* Utah Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, bison, palmRow, gallop, embers, W, H, LOOP, chant, far } = K;
  K.college('3101', {
    glow: '#8a1420', eyebrow: 'Blaze the trail', icon: 'bison', neon: ['#ffb090', 'sunrise'],
    // The red cliffs over St. George, and the science building's sharp glass corner.
    town: ['#16060a', '#ffe0a8', () => P('M-20 600V440H40L60 480H130L150 530H260L300 600Z', '#b84a2c') + P('M-20 490H60L72 510H140L150 530H-20Z', '#d8704a') + P('M740 600V440L900 400V600Z', '#e6e0d4') + P('M900 400L960 430V600H900Z', '#b8b0a0') + row(5, 752, 29, (x) => R(x, 456, 20, 130, '#6a90a8')) + palmRow([[690, 170]]), false],
    scene(S) {
      // One bison, full tilt across the redrock, and the ground behind it stays on fire.
      S.wash('#d03a1a', 1.2);
      far(S, P('M300 600L330 480H400L420 440H560L590 490H660L700 600Z', '#a03a24'));
      const tr = S.kf('0%,6%{translate:-1000px 0}44%{translate:0 0;opacity:1}56%{opacity:1}72%,100%{translate:0 0;opacity:0}');
      S.svg(row(11, 0, 88, (x, i) => P(`M${x} 600Q${x - 26} 560 ${x + 14} ${520 - (i % 3) * 16}Q${x + 20} 548 ${x + 36} 544Q${x + 64} 580 ${x + 54} 600Z`, '#ff6a1f') + P(`M${x + 12} 600Q${x} 574 ${x + 22} 552Q${x + 44} 580 ${x + 38} 600Z`, '#ffd23f')), 0, 0, W, H, `${tr} ${LOOP}s linear infinite`, true);
      gallop(S, (k) => bison(k), { w: 420, y: 342, dust: '#ffb080', t: 0.42 });
      embers(S, 480, 560, ['#ffd23f', '#ff6a1f'], 24, 440);
      chant(S, ['GO', 'BLAZERS!'], { y: 40, size: 84, colors: ['#ffb090', '#fff'], step: 12 });
      S.confetti(['#8a1420', '#003058', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
