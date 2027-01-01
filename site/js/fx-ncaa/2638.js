/* UTEP's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, glow, n, forge, W, H, LOOP, dot, chant } = K;
  K.college('2638', {
    glow: '#ff8200', eyebrow: 'Picks up', icon: 'gem-stone', neon: ['#ffb060', 'picks'],
    // Old Main and its neighbours, built like the dzongs of Bhutan, and the star on the Franklin Mountains.
    town: ['#0a1630', '#ffe0a8', () => P('M540 600L620 500L700 420L760 440L830 380L900 430L980 480V600Z', '#6a4a44') + P('M830 380L900 430L980 480V600H860Z', '#4e3632') + P('M30 600L40 480H280L290 600Z', '#f0e6d2') + R(38, 486, 244, 16, '#a8342a') + row(14, 44, 17, (x) => R(x, 489, 8, 9, '#ffe9a0')) + row(8, 52, 28, (x) => R(x, 516, 13, 28, '#4a3a2a') + R(x, 558, 13, 28, '#ffe0a8')) + P('M14 482Q40 476 62 452H258Q280 476 306 482Z', '#8a4a2a') + P('M100 452L106 410H214L220 452Z', '#f0e6d2') + R(106, 414, 108, 12, '#a8342a') + P('M84 412Q104 406 120 384H200Q216 406 236 412Z', '#8a4a2a'), false],
    scene(S) {
      // The star comes on over the pass, and the pick finds what it was looking for.
      S.wash('#ff8200', 1.3);
      const on = S.kf('0%,8%{opacity:0}12%{opacity:1}13%{opacity:.3}15%,90%{opacity:1}98%,100%{opacity:0}');
      S.svg(`${glow(770, 480, 100, 90, '#ffe9b0', 0.7)}${row(5, 0, 1, (_, i) => { const p = (j) => { const q = (j * Math.PI) / 5, r = j % 2 ? 22 : 54; return [770 + r * Math.sin(q), 480 - r * Math.cos(q)]; }; return [2 * i, 2 * i + 1].map((j) => { const [a, b] = p(j), [c, d] = p(j + 1); return [0, 0.33, 0.66].map((u) => dot(n(a + (c - a) * u), n(b + (d - b) * u), 4.5, '#fffbe0')).join(''); }).join(''); })}`, 0, 0, W, H, `${on} ${LOOP}s linear infinite`);
      const rock = `${P('M330 600L346 510L400 452L476 432L560 452L612 512L632 600Z', '#5a4a4a')}${P('M560 452L612 512L632 600H540L524 510Z', '#3a2e30')}${[[410, 530, '#5fd0ff'], [490, 490, '#ff9a3c'], [560, 560, '#5fd0ff'], [460, 570, '#ff9a3c']].map(([x, y, c]) => P(`M${x} ${y - 20}l16 12l-5 22h-22l-5 -22Z`, c) + P(`M${x} ${y - 20}l16 12l-16 6Z`, '#fff', 'opacity=".5"')).join('')}`;
      forge(S, { base: rock, cs: ['#ff9a3c', '#5fd0ff', '#fff'], tool: `${P('M100 60H120V300H100Z', '#a86f3c')}${P('M-20 84Q50 20 110 24Q170 20 240 84Q170 62 110 66Q50 62 -20 84Z', '#ff8200')}${P('M110 24Q170 20 240 84Q170 62 110 66Z', '#b85a00')}${R(92, 30, 36, 44, '#1f3a6a')}` });
      chant(S, ['MINERS!', 'PICKS', 'UP!'], { y: 42, size: 72, colors: ['#ffb060', '#fff', '#fff'], step: 10 });
      S.confetti(['#ff8200', '#041e42', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
