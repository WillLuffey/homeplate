/* Idaho's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, hall, tower, clash, dot, act, svg, chant, far } = K;
  K.college('70', {
    glow: '#2a2206', eyebrow: 'Go, Vandals, go', icon: 'axe', neon: ['#ffe14d', 'shield'],
    // The Administration Building's Gothic tower, and the Kibbie Dome's great wooden barrel.
    town: ['#0e0c06', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#4a5060' };
      return hall(20, 250, 500, { ...o, rt: 'gable', rh: 30, win: 'l', fl: 3, n: 10, gap: [106, 186] }) + tower(108, 76, 370, { ...o, clk: 1, bel: 3, bh: 50, win: 'l', top: 'crown', slits: 1 }) + lancet(130, 540, 32, 60, '#2a2420') + P('M640 600V540Q650 430 810 424Q970 430 980 540V600Z', '#b08a5a') + P('M664 600V546Q676 458 810 452Q944 458 956 546V600Z', '#3a4a6a') + row(9, 684, 31, (x) => R(x, 470, 4, 130, '#b08a5a'));
    }, false],
    scene(S) {
      // A wall of shields goes up across the Palouse. Then come the axes.
      far(S, P('M-20 600V500Q120 440 260 490Q420 420 580 484Q740 430 980 490V600Z', '#6a6a2a') + P('M-20 600V540Q200 480 420 534Q640 480 980 540V600Z', '#8a8a34'));
      S.wash('#f1b300', 1.1);
      const sh = (c, c2) => `${dot(80, 80, 78, '#8d98ad')}${dot(80, 80, 70, c)}${P('M80 10A70 70 0 0 1 150 80H80ZM80 150A70 70 0 0 1 10 80H80Z', c2)}${row(8, 0, 45, (a) => `<circle cx="80" cy="6" r="4" fill="#5c667c" transform="rotate(${a} 80 80)"/>`)}${dot(80, 80, 20, '#c9ced8')}${dot(76, 76, 11, '#eef2f8')}`;
      row(6, 0, 1, (_, i) => { const x = 110 + i * 128; act(S, svg(sh(i % 2 ? '#f1b300' : '#15151c', i % 2 ? '#15151c' : '#f1b300'), 160, 160), 150, 150, [[0, x, 700], [6 + i * 2, x, 700], [12 + i * 2, x, 440], [14 + i * 2, x, 456], [34, x, 456], [36, x, 440, (i % 2 ? 6 : -6)], [38, x, 456], [52, x, 456], [54, x, 440, (i % 2 ? 6 : -6)], [56, x, 456], [88, x, 456], [97, x, 700], [100, x, 700]]); return ''; });
      const ax = `${R(54, 60, 12, 290, '#a86f3c')}${P('M54 40H66V130H54Z', '#5c667c')}${P('M66 56Q120 30 128 0Q160 80 128 170Q118 130 66 112Z', '#dfe5ee')}${P('M128 0Q160 80 128 170Q138 84 128 0Z', '#fff')}${P('M54 60L20 84L54 108Z', '#8d98ad')}`;
      clash(S, svg(ax, 160, 350), 130, { h: 285, y: 300, sparks: ['#fff', '#ffe14d'], front: true });
      chant(S, ['GO,', 'VANDALS,', 'GO!'], { y: 42, size: 72, colors: ['#ffe14d', '#fff', '#ffe14d'], step: 9 });
      S.confetti(['#f1b300', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
