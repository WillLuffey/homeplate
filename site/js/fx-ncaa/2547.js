/* Seattle U's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, swoop, line, chant, far } = K;
  K.college('2547', {
    glow: '#aa0000', eyebrow: 'Seven bottles of light', icon: 'umbrella-with-rain-drops', neon: ['#ff9a9a', 'note'],
    // The Chapel of St. Ignatius, its seven coloured light wells, and the Needle over Capitol Hill.
    town: ['#14060a', '#ffe0a8', () => R(20, 510, 250, 90, '#c98a4a') + row(7, 26, 34, (x, i) => P(`M${x} 510Q${x + 4} ${[440, 460, 430, 470, 446, 456, 436][i]} ${x + 30} ${[450, 440, 444, 452, 430, 462, 448][i]}V510Z`, '#8d98ad') + P(`M${x + 20} 506V${[458, 450, 452, 462, 440, 470, 456][i]}L${x + 29} ${[456, 448, 450, 460, 438, 468, 454][i]}V506Z`, ['#ff5a5a', '#ffb02e', '#ffe14d', '#5dffa0', '#5ab8ff', '#9a7aff', '#ff8ae0'][i])) + R(290, 400, 16, 200, '#c98a4a') + `<g transform="translate(0 0)">${P('M806 600L826 330H834L854 600H842L830 400L818 600Z', '#e9eef5')}<ellipse cx="830" cy="326" rx="62" ry="13" fill="#e9eef5"/>${P('M786 322Q830 290 874 322Z', '#c9ced8')}${line('M830 306V250', '#e9eef5', 5)}</g>` + [[700, 46, 420], [890, 60, 400]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a3044') + row(3, x + 6, w / 3.3, (q) => R(q, y + 12, 8, 560 - y, LIT, 'opacity=".45"'))).join(''), false],
    scene(S) {
      // It is raining, of course, and a red hawk comes down through seven colours of light.
      S.wash('#aa0000', 1.1);
      const glowk = S.kf('0%,100%{opacity:.25}50%{opacity:.6}');
      far(S, row(7, 0, 1, (_, i) => P(`M${30 + i * 34} 500L${200 + i * 90} -40H${280 + i * 90}L${46 + i * 34} 500Z`, ['#ff5a5a', '#ffb02e', '#ffe14d', '#5dffa0', '#5ab8ff', '#9a7aff', '#ff8ae0'][i], `style="animation:${glowk} 2s ease-in-out -${n(i * 0.3)}s infinite"`)));
      S.fall('droplet', 30, 8, 14, [0.4, 0.7], 0);
      swoop(S, { c1: '#c8402a', c2: '#8a1f14', arm: '#7a1810', armHi: '#d8603a', tail: '#d82a1a', tailHi: '#ff7a5a', hd: '#a82a1a', hdEdge: '#5a100a', brow: '#d8503a' }, { w: 540, from: -1 });
      chant(S, ['SEATTLE', 'U!'], { y: 38, size: 92, colors: ['#ff9a9a', '#fff'], step: 12 });
      S.confetti(['#aa0000', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
