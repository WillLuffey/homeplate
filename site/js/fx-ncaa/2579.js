/* South Carolina's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, portico, dome, arena, palmRow, towels, smoke, orb, rooster, act, svg, chant } = K;
  K.college('2579', {
    glow: '#73000a', eyebrow: 'Forever to thee', icon: 'rooster', neon: ['#ff5a5f', 'palm'],
    // The Horseshoe's McKissick Museum with its shallow dome, and Williams-Brice and its floodlights.
    town: ['#1a0406', '#ffe0a8', () => hall(30, 250, 500, { c: '#e0cfae', t: '#f6ecd6', r: '#8d98ad', rt: 'flat', fl: 2, n: 9, gap: [110, 200] }) + portico(106, 98, 480, { c: '#f6ecd6', d: '#b8a47e', cols: 6, h: 26 }) + dome(155, 458, 40, { c: '#8d98ad', t: '#f6ecd6', drum: 20, lan: 0 }) + arena(700, 250, 480, { c: '#1d1d26', t: '#73000a', name: 'WILLIAMS-BRICE', size: 22 }) + palmRow([[20, 120], [300, 130], [690, 110]], '#12301f'), false],
    scene(S) {
      // The 2001 entrance: smoke, a rising sun, a gamecock in full feather and every towel in the place.
      orb(S, 480, 430, 170, '#ff3b2f', { rays: true }); smoke(S, ['#73000a', '#3a0508', '#e9eef5'], 16);
      act(S, svg(rooster(), 300, 300), 250, 250, [[0, 355, 680], [14, 355, 680], [24, 355, 322], [28, 355, 344], [50, 355, 344], [54, 340, 326, -6], [58, 355, 344], [68, 355, 344], [72, 340, 326, -6], [76, 355, 344], [88, 355, 344], [97, 355, 700], [100, 355, 700]], { ease: 'ease-out' });
      towels(S, ['#fff'], 9);
      chant(S, ['GAME', 'COCKS!'], { y: 38, size: 88, colors: ['#fff', '#ff5a5f'], at: 26, step: 14 });
    },
  });
})(window.HP.fxKit);
