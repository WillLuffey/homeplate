/* Northern Iowa's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, tower, loom, beacon, rake, chant } = K;
  K.college('2460', {
    glow: '#4b116f', eyebrow: 'Interlude', icon: 'black-cat', neon: ['#ffe14d', 'corn'],
    // The Campanile, a hundred feet of brick and bells, and the UNI-Dome's pillow roof.
    town: ['#0c0418', '#ffe0a8', () => tower(70, 56, 290, { c: '#a8523a', d: '#7c3826', t: '#e6d8b8', r: '#4a5060', clk: 1, bel: 3, bh: 80, win: 'a', slits: 3, top: 'crown' }) + hall(140, 160, 510, { c: '#a8523a', rt: 'hip', fl: 2, n: 6 }) + P('M640 600V540Q650 452 810 448Q970 452 980 540V600Z', '#e9eef5') + row(6, 670, 48, (x) => `<path d="M${x} 600V530Q${x + 20} 470 ${x + 24} 456" fill="none" stroke="#aab4c8" stroke-width="3"/>`) + R(640, 560, 340, 40, '#a8523a'), false],
    scene(S) {
      // Lights out under the dome. Then two of them come back on, and they are yellow.
      S.wash('#4b116f', 1.5);
      loom(S, (a) => cat(a, { st: '', f: ['#120a1c', '#24163a', '#34224e'], ear: '#120a1c', ch: '#3a2858', br: '#2c1c46', sh: '#0c0614', lidc: '#24163a', iris: ['#fffbd0', '#ffcc00', '#a87a00'], nose: '#4a3a64', mz: '#46336a', chin: '#46336a' }), { scale: 0.5 });
      beacon(S, 98, 330, '#ffe14d', { wide: 60 });
      rake(S, '#ffcc00', '#fff');
      chant(S, ['GO', 'PANTHERS!'], { y: 40, size: 84, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#4b116f', '#ffcc00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
