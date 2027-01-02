/* South Alabama's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, cat, tower, water, loom, W, H, LOOP, line, dot, chant, far } = K;
  K.college('6', {
    glow: '#00205b', eyebrow: 'Jungle on the bay', icon: 'leopard', neon: ['#9fc0ff', 'anchor'],
    // Moulton Tower's open brick bell tower, and the battleship moored across Mobile Bay.
    town: ['#061028', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#3b4152' };
      return tower(70, 76, 260, { ...o, bel: 3, bh: 90, win: 'a', top: 'pyr', th: 60, slits: 2, clk: 1 }) + R(50, 560, 116, 40, o.t) + trees(S, [[30, 44], [200, 56], [260, 44]], '#173a2c') + [[196, 556], [250, 566], [30, 566]].map(([x, y]) => row(5, x - 24, 12, (q, i) => dot(q, y + (i % 2) * 12, 7, '#f06aa8'))).join('') + P('M620 560H970L940 600H650Z', '#6a7890') + P('M700 560V520H740V480H770V430H786V480H810V520H870V560Z', '#8593aa') + line('M690 540H640M690 530H640M890 540H946M890 530H946', '#8593aa', 5);
    }, false],
    scene(S) {
      // The jaguar slides in with the evening tide.
      S.wash('#bf0d3e', 1.1);
      far(S, P('M-20 470Q480 430 980 470V600H-20Z', '#14305a'));
      loom(S, (a) => cat(a, { st: 'spots', f: ['#8a5a1e', '#d89a3e', '#f0c474'], ear: '#a8702a', br: '#e0a850', sh: '#8a5a1e', lidc: '#d89a3e', iris: ['#e6ffd0', '#8ad04a', '#2a6a10'] }), { scale: 0.48 });
      water(S, '#1a3f7a', 34);
      [[-1, 0], [1, 0]].forEach(([d]) => S.svg(`<g transform="translate(${d > 0 ? 960 : 0} 0) scale(${-d} 1)">${[0, 1, 2, 3].map((i) => P(`M-20 ${380 + i * 40}Q${110 + i * 12} ${330 + i * 50} ${210 - i * 20} ${420 + i * 46}Q${90} ${390 + i * 50} -20 ${410 + i * 44}Z`, ['#0f3a24', '#1a5a34', '#124a2c', '#1f6a3c'][i])).join('')}</g>`, 0, 0, W, H, `${S.kf(`0%{translate:${d * 340}px 0}14%,90%{translate:0 0}100%{translate:${d * 340}px 0}`)} ${LOOP}s ease-out infinite`, true));
      chant(S, ['GO', 'JAGS!'], { y: 38, size: 92, colors: ['#9fc0ff', '#fff'], step: 12 });
      S.confetti(['#00205b', '#bf0d3e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
