/* Howard's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, bison, hall, tower, portico, gallop, chant } = K;
  K.college('47', {
    glow: '#0a3a70', eyebrow: 'The Mecca', icon: 'bison', neon: ['#ff9aa8', 'sundial'],
    // Founders Library and its white clock tower on the hill, and the Monument down in the city.
    town: ['#06142a', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#4a5060' };
      return hall(20, 280, 500, { ...o, rt: 'hip', rh: 28, fl: 2, n: 11, gap: [118, 202] }) + portico(120, 80, 488, { cols: 4, h: 28 }) + tower(136, 48, 370, { ...o, clk: 1, bel: 2, top: 'pyr', th: 16 }) + tower(146, 28, 320, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#fff', bel: 1, top: 'spire', th: 70 }) + P('M840 600L846 300L856 276L866 300L872 600Z', '#eef1f6') + P('M856 276L866 300L872 600H858Z', '#b8c0d0') + trees(S, [[720, 60], [920, 50]], '#16302a');
    }, false],
    scene(S) {
      // The Yard shakes, the clock strikes, and the whole herd comes over the Hilltop in red, white and blue.
      S.wash('#1a4a9a', 1.2);
      gallop(S, (k) => bison(k), { w: 380, y: 362, count: 2, gap: 420, t: 0.5, dust: '#c8d4ec' });
      S.fireworks([[120, 120, '#ff5a6a', 0], [840, 110, '#7fb0ff', 0.6], [300, 60, '#fff', 1.1], [660, 60, '#ff5a6a', 1.6]]);
      chant(S, ['H-U!', 'YOU', 'KNOW!'], { y: 38, size: 86, colors: ['#ff9aa8', '#fff', '#8fb8ff'], step: 12 });
      S.confetti(['#003a63', '#e51937', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
