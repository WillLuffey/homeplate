/* SE Louisiana's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, cat, hall, portico, loom, line, dot, chant } = K;
  K.college('2545', {
    glow: '#0a5a34', eyebrow: 'Strawberry country', icon: 'strawberry', neon: ['#ffe08a', 'crown'],
    // Hammond's Friendship Oak, limbs down to the ground, and McGehee Hall's white columns.
    town: ['#04160e', '#ffe0a8', () => hall(20, 240, 490, { c: '#a8523a', t: '#fff', r: '#5f9a8c', rt: 'hip', rh: 34, fl: 2, n: 8, gap: [90, 190] }) + portico(92, 96, 478, { cols: 6, h: 36 }) + P('M800 600Q830 540 826 480L760 450L828 468L850 430L866 470L940 440L872 490Q870 550 900 600Z', '#4a3424') + [[740, 440, 62], [800, 400, 70], [880, 396, 72], [940, 436, 60]].map(([x, y, r]) => dot(x, y, r, '#24503a')).join('') + row(12, 700, 24, (x, i) => line(`M${x} ${470 + (i % 3) * 10}v${26 + (i % 4) * 8}`, '#8aa890', 4)), false],
    scene(S) {
      // Hammond shipped strawberries to the whole country by the trainload. The lion takes his with the stems on.
      S.wash('#0a8a4a', 1.2);
      loom(S, (a) => cat(a, { st: '', f: ['#9a6a1a', '#dba03a', '#f5cf7a'], ear: '#9a6a1a', br: '#e8b454', sh: '#9a6a1a', ch: '#fff6e2', lidc: '#dba03a', iris: ['#f0ffd8', '#8ad04a', '#1a5a1a'], mane: '#0a6a3c', maneD: '#043a20' }), { scale: 0.39, y: 382 });
      S.fall('strawberry', 20, 20, 40);
      chant(S, ['LION', 'UP!'], { y: 38, size: 100, colors: ['#ffe08a', '#a8ffc8'], step: 12 });
      S.confetti(['#046a38', '#ffc72c', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
