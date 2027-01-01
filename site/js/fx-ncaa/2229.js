/* Florida International's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, LIT, hall, palmRow, up, loom, H, line, chant } = K;
  K.college('2229', {
    glow: '#081e3f', eyebrow: 'Paws up', icon: 'flamingo', neon: ['#ffb0e0', 'palm'],
    // The Green Library over the lake, palms, and a strip of South Beach deco a few miles east.
    town: ['#071426', '#ffe0a8', () => hall(20, 190, 470, { c: '#dcd6c8', d: '#a8a294', rt: 'flat', fl: 4, n: 8, t: '#fff' }) + R(60, 380, 110, 90, '#c9c2b0') + row(5, 70, 20, (x) => R(x, 392, 11, 70, LIT)) + palmRow([[230, 200], [290, 150], [670, 190]]) + [[700, 80, 420, '#ff9ac9'], [784, 70, 380, '#8ff0e0'], [858, 90, 440, '#ffe08a']].map(([x, w, y, c]) => R(x, y, w, 600 - y, c) + P(`M${x + w / 2 - 12} ${y}V${y - 40}H${x + w / 2 + 12}V${y}Z`, '#fff') + row(4, y + 20, 36, (q) => R(x + 8, q, w - 16, 12, '#3a4a6a') + R(x, q + 18, w, 4, '#fff'))).join(''), false],
    scene(S) {
      // Gold eyes in the sawgrass, a low cough, then the last big cat in the East walks out under a pink sky.
      S.wash('#ff5aa8', 1.3);
      loom(S, (a) => cat(a, { st: '', f: ['#8a5f38', '#c9945a', '#e6bd88'], ear: '#8a5f38', br: '#d0a068', sh: '#8a5f38', ch: '#fff3e0', lidc: '#c9945a', iris: ['#fff6c0', '#ffc72c', '#a86a00'] }), { scale: 0.48 });
      up(S, row(64, -10, 16, (x, i) => line(`M${x} 610Q${x + (i % 2 ? 10 : -12)} ${560 - (i * 37) % 60} ${x + (i % 3 ? 22 : -24)} ${520 - (i * 53) % 90}`, ['#1f5a3a', '#2f7a4a', '#4a9a5a'][i % 3], 6)), true);
      K.cross(S, 'flamingo', { y: 30, w: 80, count: 5, gap: 7, start: 6, dur: 46, bob: 24 });
      chant(S, ['F-I-U', 'PAWS UP!'], { y: 42, size: 78, colors: ['#ffd24d', '#fff'], step: 13 });
      S.confetti(['#1f4fa8', '#b6862c', '#ffb0e0'], 14);
    },
  });
})(window.HP.fxKit);
