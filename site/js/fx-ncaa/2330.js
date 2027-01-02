/* Le Moyne's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, hall, tower, water, leap, breaker, finned, chant } = K;
  K.college('2330', {
    glow: '#0a5a30', eyebrow: 'Up on the Heights', icon: 'dolphin', neon: ['#8fe0b0', 'lantern'],
    // Grewen Hall's brick clock tower and cross on the Syracuse heights.
    town: ['#04160c', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#4a5060' };
      return P('M-20 600V556Q170 500 380 580L400 600Z', '#16402a') + hall(20, 290, 490, { ...o, rt: 'flat', fl: 3, n: 11, gap: [132, 196] }) + tower(136, 56, 360, { ...o, clk: 1, bel: 2, win: 'a', top: 'pyr', th: 50, slits: 2 }) + hall(750, 210, 510, { ...o, rt: 'hip', rh: 26, fl: 2, n: 7 }) + trees(S, [[710, 56]], '#16402a');
    }, false],
    scene(S) {
      // No ocean for two hundred and fifty miles. The dolphins have decided this is a detail.
      S.wash('#0f8a4c', 1.2);
      breaker(S, { c: '#0a6a40', hi: '#8fffc8' });
      leap(S, finned({ f: '#2f8a6a', belly: '#f4fff8' }), 300, 160, { size: 230, count: 3, c: '#bfffe0', y: 570, reach: 200, hops: 2 });
      water(S, '#0c5a3a', 60); S.fall('snowflake', 10, 10, 22);
      chant(S, ['GO', '’PHINS!'], { y: 38, size: 92, colors: ['#8fe0b0', '#ffe08a'], step: 12 });
      S.confetti(['#00523e', '#f5b81e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
