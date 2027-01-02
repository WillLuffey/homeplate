/* Pepperdine's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, palmRow, water, leap, orb, breaker, finned, line, act, svg, chant } = K;
  K.college('2492', {
    glow: '#00205c', eyebrow: 'Above the breakers', icon: 'dolphin', neon: ['#9fe0ff', 'sunrise'],
    // The Phillips Theme Tower's tall white blade on the Malibu hillside.
    town: ['#06162e', '#ffe0a8', () => P('M-20 600V500Q160 430 320 500Q400 540 460 600Z', '#3a5a3a') + P('M118 470L128 240H158L168 470Z', '#f6f6f2') + P('M143 240H158L168 470H150Z', '#c9ccd0') + R(139, 262, 8, 120, '#2a4a7a') + R(122, 290, 42, 8, '#2a4a7a') + `<g transform="translate(0 -70)">${hall(190, 130, 560, { c: '#f3ead6', d: '#cfc4a8', t: '#fff', r: '#c0603a', rt: 'hip', rh: 20, fl: 1, n: 6, win: 'a' })}</g>` + palmRow([[40, 160], [360, 150]]) + P('M760 600Q880 470 980 460V600Z', '#3a5a3a'), false],
    scene(S) {
      // A set comes in off Zuma with the sun behind it and a pod running inside the barrel.
      orb(S, 600, 470, 130, '#ffb05a', { rays: true }); S.wash('#ee7624', 1.1);
      breaker(S, { c: '#0f5a9a', hi: '#8fe0ff' });
      leap(S, finned({ f: '#4a7aa8' }), 300, 160, { size: 200, count: 4, c: '#9fd8ff', y: 560, reach: 190, hops: 3 });
      [['#ee7624', 0], ['#fff', 12]].forEach(([c, d]) => act(S, svg(P('M0 20Q100 -8 200 20Q100 48 0 20Z', c) + line('M6 20H194', '#00205c', 4) + P('M26 28L14 52L44 32Z', '#00205c'), 200, 54), 190, 51, [[0, 1100, 380, 20], [10 + d, 1100, 380, 20], [30 + d, 600, 430, -14], [50 + d, 260, 520, 8], [64 + d, -300, 540, 0], [100, -300, 540, 0]]));
      water(S, '#0f5a9a', 44);
      chant(S, ['WAVES', 'UP!'], { y: 38, size: 92, colors: ['#9fe0ff', '#fff'], step: 12 });
      S.confetti(['#00205c', '#ee7624', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
