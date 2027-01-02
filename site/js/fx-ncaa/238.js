/* Vanderbilt's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, tower, water, dot, act, svg, chant, burst } = K;
  K.college('238', {
    glow: '#cfae70', eyebrow: 'Anchor down', icon: 'ship', neon: ['#ffe0a0', 'compass'],
    // Kirkland Hall's clock tower under its slate spire, magnolias on the lawn and Nashville's twin-spired skyscraper.
    town: ['#0c0c10', '#ffe0a8', (S) => {
      const o = { c: '#9c4a34', d: '#74321f', t: '#d8c8a8', r: '#3b4152' };
      return hall(20, 260, 500, { ...o, win: 'a', fl: 2, rh: 32, dorm: 4 }) + tower(120, 56, 310, { ...o, clk: 1, bel: 2, top: 'spire', th: 100, slits: 2 }) + trees(S, [[300, 30], [670, 30]], '#1c3a2c')
        + P('M800 600V330Q800 300 816 290V230H824V290H872V230H880V290Q896 300 896 330V600Z', '#3a4560') + row(5, 808, 17, (x) => R(x, 320, 9, 270, '#8fa4cc', 'opacity=".5"')) + R(720, 450, 60, 150, '#4a4f60') + row(3, 728, 17, (x) => R(x, 462, 9, 130, '#ffe0a8', 'opacity=".6"')) + R(908, 470, 52, 130, '#565c70') + row(3, 914, 15, (x) => R(x, 480, 8, 110, '#ffe0a8', 'opacity=".55"'));
    }, false],
    scene(S) {
      // A great gold anchor comes down on its chain, hits, and the river leaps.
      S.wash('#cfae70', 1.6);
      const chain = row(12, 0, 1, (_, i) => `<ellipse cx="130" cy="${-i * 46 - 14}" rx="${i % 2 ? 7 : 14}" ry="27" fill="none" stroke="#b8985a" stroke-width="8"/>`);
      const anchor = `${chain}<circle cx="130" cy="34" r="24" fill="none" stroke="#e8cf98" stroke-width="13"/>${P('M116 56H144V300H116Z', '#e8cf98')}${P('M132 56H144V300H132Z', '#a8884e')}${P('M54 84H206V106H54Z', '#cfae70')}${dot(54, 95, 15, '#e8cf98')}${dot(206, 95, 15, '#e8cf98')}${P('M-10 196L44 190L30 218Q62 270 130 276Q198 270 230 218L216 190L270 196Q262 306 130 334Q-2 306 -10 196Z', '#e8cf98')}${P('M130 334Q262 306 270 196L244 194Q226 290 130 306Z', '#a8884e')}`;
      act(S, svg(anchor, 260, 340), 184, 240, [[0, 388, -720], [10, 388, -720], [20, 388, 366], [23, 388, 352], [26, 388, 362], [84, 388, 362], [96, 388, -740], [100, 388, -740]], { ease: 'ease-in' });
      burst(S, 480, 590, ['#9fd8ff', '#fff'], 20, 22, 260);
      water(S, '#2a3a5a', 46);
      chant(S, ['ANCHOR', 'DOWN'], { y: 40, size: 84, colors: ['#ffe0a0', '#fff'], at: 20, step: 12 });
      S.confetti(['#cfae70', '#fff', '#111'], 18);
    },
  });
})(window.HP.fxKit);
