/* Florida Atlantic's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, palmRow, water, up, swoop, orb, owl, chant } = K;
  K.college('2226', {
    glow: '#cc0000', eyebrow: 'Owls by the ocean', icon: 'owl', neon: ['#8fc0ff', 'surf'],
    // Boca Raton's pink Mediterranean towers and the palms along the beach.
    town: ['#0a1a36', '#ffe0a8', () => {
      const o = { c: '#e8a898', d: '#c07f70', t: '#fbe6d4', r: '#b8583a' };
      return hall(20, 220, 520, { ...o, win: 'a', fl: 2, rt: 'hip' }) + tower(50, 46, 390, { ...o, bel: 2, top: 'pyr', th: 30, slits: 2 }) + hall(760, 200, 480, { c: '#dfe5ee', t: '#fff', r: '#8d98ad', rt: 'flat', fl: 4, n: 8 }) + palmRow([[20, 150], [270, 170], [700, 180], [740, 140], [950, 150]], '#12301f');
    }, false],
    scene(S) {
      // The sun comes up out of the Atlantic with an owl across it.
      orb(S, 480, 470, 190, '#ff9a5a', { rays: true }); S.wash('#cc0000', 1.8);
      swoop(S, { owl: true, fe: '#e6d3b0', ed: '#5a3a24', tip: '#5a3a24', c1: '#b88a5a', c2: '#8a5c34', arm: '#6a4226', armHi: '#a87a4a', tail: '#b88a5a', tailHi: '#e6d3b0', band: '#5a3a24', hd: '#8a5c34', hdEdge: '#4a2c18', bib: '#f4e6cc' }, { w: 540 });
      water(S, '#1f6a9a', 58);
      K.flock(S, '#fff', '#dfe6f0', 5, { y: 60, spread: 120 });
      chant(S, ['HOOT!', 'HOOT!'], { y: 40, size: 90, colors: ['#8fc0ff', '#ff7a6a'], step: 13 });
      S.confetti(['#cc0000', '#003366', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
