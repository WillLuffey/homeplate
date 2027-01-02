/* Stony Brook's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, LIT, hall, water, loom, wolf, breaker, chant, burst } = K;
  K.college('2619', {
    glow: '#8a0a14', eyebrow: 'What’s a Seawolf?', icon: 'water-wave', neon: ['#ff9aa0', 'trident'],
    // The steel-topped Hospital towers over Long Island, and the Staller steps down to the fountain.
    town: ['#140608', '#ffe0a8', () => [60, 150].map((x) => R(x, 360, 74, 240, '#5a6476') + row(5, x + 6, 14, (q) => R(q, 374, 8, 214, LIT, 'opacity=".5"')) + R(x - 4, 346, 82, 16, '#8d98ad')).join('') + R(118, 420, 52, 180, '#434c5c') + row(6, 690, 0, (_, i) => R(690 + i * 20, 580 - i * 16, 290 - i * 20, 18, i % 2 ? '#a8a294' : '#c9c3b6')) + hall(830, 150, 440, { c: '#a8523a', rt: 'flat', fl: 2, n: 5 }), false],
    scene(S) {
      // What's a seawolf? It comes up out of the Sound, shakes off the salt, and waits for you to ask again.
      S.wash('#a81020', 1.2);
      breaker(S, { c: '#a01422', hi: '#ff9aa0' });
      loom(S, (a) => wolf(a, { f: '#8a93a6', fd: '#5a6378', m: '#f4f6fa', k: '#2a1a20', iris: '#ff4a4a' }), { scale: 0.44, x: 300 });
      water(S, '#7a0f1c', 60); [26, 52].forEach((a) => burst(S, 510, 560, ['#fff', '#ffc0c4'], a, 20, 260));
      chant(S, ['I’M', 'A', 'SEAWOLF!'], { y: 40, size: 80, colors: ['#ff9aa0', '#fff'], step: 10 });
      S.confetti(['#990000', '#1a2a5a', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
