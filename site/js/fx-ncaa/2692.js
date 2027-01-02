/* Weber State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, peaks, pines, loom, W, H, LOOP, dot, chant, far } = K;
  K.college('2692', {
    glow: '#492365', eyebrow: 'Great, great, great', icon: 'mountain', neon: ['#d8b8ff', 'bell'],
    // The Stewart Bell Tower, a hundred feet of slim white piers, under Ben Lomond.
    town: ['#0c0618', '#ffe0a8', () => [90, 130].map((x) => R(x, 300, 16, 300, '#e6e0f0') + R(x + 10, 300, 6, 300, '#b0a8c0')).join('') + R(82, 290, 72, 14, '#f6f2ff') + P('M106 304Q118 330 130 304V348H106Z', '#d8a83a') + row(4, 360, 56, (y) => R(98, y, 40, 6, '#b0a8c0')) + dot(118, 340, 14, '#fff6d6') + hall(180, 120, 520, { c: '#a8604a', rt: 'flat', fl: 2, n: 4 }) + hall(760, 200, 510, { c: '#a8604a', rt: 'flat', fl: 2, n: 7 }) + pines([[700, 150], [730, 180]], '#1a2a3a'), false],
    scene(S) {
      // Fresh powder on the Wasatch. Something purple-eyed and sure-footed is coming down the fall line.
      far(S, peaks([[200, 370, 1.3], [480, 320, 1.1], [780, 350, 1.4]], '#5a5a8a', '#3e3e6a', 0.65));
      S.wash('#6a3a9a', 1.4);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#5a5068', '#8a80a0', '#b8b0cc'], ear: '#5a5068', br: '#9a90b0', sh: '#5a5068', ch: '#f6f2ff', tuft: '#15151c', lidc: '#8a80a0', iris: ['#fff', '#c08aff', '#5a1f9a'] }), { scale: 0.48 });
      const slide = S.kf('0%,40%{translate:0 -520px;opacity:0}44%{opacity:1}70%{translate:0 60px;opacity:1}86%,100%{translate:0 300px;opacity:0}');
      S.svg(row(16, -40, 68, (x, i) => dot(x, 420 + (i % 3) * 26, 50 + (i % 4) * 8, i % 2 ? '#f6f8ff' : '#dfe4f6') + dot(x + 30, 480 + (i % 2) * 30, 44, '#fff')), 0, 0, W, H, `${slide} ${LOOP}s ease-in infinite`, true);
      S.fall('snowflake', 24, 12, 30);
      chant(S, ['WEBER', 'STATE!'], { y: 38, size: 86, colors: ['#d8b8ff', '#fff'], step: 12 });
      S.confetti(['#492365', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
