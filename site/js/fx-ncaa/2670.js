/* VCU's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, loom, horned, strikes, chant, burst } = K;
  K.college('2670', {
    glow: '#2a2206', eyebrow: 'Havoc', icon: 'collision', neon: ['#ffe14d', 'drumkit'],
    // The Egyptian Building's battered walls and lotus columns, over the James River skyline.
    town: ['#0c0b08', '#ffe0a8', () => P('M20 600L44 420H256L280 600Z', '#d8c49a') + P('M34 420H266L260 396H40Z', '#c0a878') + P('M90 600V450H210V600Z', '#3a2e1c') + row(4, 98, 30, (x) => P(`M${x} 600L${x + 3} 470Q${x - 5} 456 ${x - 4} 446H${x + 20}Q${x + 21} 456 ${x + 13} 470L${x + 16} 600Z`, '#e8d8b0')) + P('M130 412Q150 400 170 412Q150 420 130 412Z', '#e8a82a') + [[700, 50, 400], [758, 60, 340], [826, 54, 380], [888, 62, 420]].map(([x, w, y]) => R(x, y, w, 600 - y, '#33353f') + row(3, x + 6, w / 3.3, (q) => R(q, y + 12, 9, 560 - y, LIT, 'opacity=".5"'))).join(''), false],
    scene(S) {
      // Full press, ninety-four feet of it: a ram in a shower of sparks.
      S.wash('#ffb300', 1.1);
      loom(S, (a) => horned(a, { horn: 'ram', f: '#33333d', fd: '#1c1c24', hc: '#ffb300', hd: '#a86f00', iris: '#ffcf3a', k: '#08080c' }), { scale: 0.48 });
      [16, 30, 44, 58, 72].forEach((a, i) => burst(S, i % 2 ? 620 : 340, 470, ['#ffb300', '#fff', '#ffe98a'], a, 12, 260));
      strikes(S, [90, 870], '#ffe14d', { at: 14, every: 28 });
      chant(S, ['HAVOC!', 'HAVOC!'], { y: 38, size: 88, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#ffb300', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
