/* James Madison's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, portico, drift, loom, bulldog, toss, streamer, chant } = K;
  K.college('256', {
    glow: '#450084', eyebrow: 'Streamers out', icon: 'dog-face', neon: ['#d8b0ff', 'crown'],
    // Wilson Hall's bluestone, red roof and white cupola at the head of the Quad.
    town: ['#120522', '#ffe0a8', () => {
      const o = { c: '#a8a8b0', d: '#77777f', t: '#f3ead6', r: '#b0482c' };
      return hall(20, 280, 500, { ...o, rt: 'hip', rh: 34, fl: 2, n: 11, gap: [110, 210] }) + portico(114, 92, 486, { cols: 6, d: '#8a8a94', h: 32 }) + tower(142, 36, 410, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#b0482c', clk: 1, bel: 2, top: 'dome', th: 28 }) + hall(730, 230, 520, { ...o, rt: 'hip', rh: 32, fl: 2, n: 8 });
    }, false],
    scene(S) {
      // Every hand in the place lets go at once: purple and gold paper from end to end, and a bulldog beneath it.
      S.wash('#450084', 1.5);
      loom(S, (a) => bulldog(a, { collar: '#450084', stud: '#cbb677', f: '#e9e4ea', fd: '#b8adc0' }), { scale: 0.46, hinge: 480 });
      ['#8a3fd0', '#e8c95a', '#fff'].forEach((c) => toss(S, streamer(c), 24, 210, 12, { lo: 22, hi: 34, every: 2, peak: 40 }));
      ['#8a3fd0', '#e8c95a'].forEach((c) => drift(S, streamer(c), 24, 210, 9, { lo: 14, hi: 24, tilt: 26 }));
      chant(S, ['J-M-U', 'DUKES!'], { y: 40, size: 86, colors: ['#e8c95a', '#fff'], step: 12 });
      S.confetti(['#450084', '#cbb677', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
