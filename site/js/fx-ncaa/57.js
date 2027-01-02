/* Florida's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, arena, palmRow, water, gator, act, svg, chant } = K;
  K.college('57', {
    glow: '#0021a5', eyebrow: 'In the Swamp', icon: 'crocodile', neon: ['#ff8a4d', 'palm'],
    // Century Tower in its tall brick panels, University Auditorium's gables and the wall of the Swamp.
    town: ['#0a1030', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#e8d3b0', r: '#5a3a30' };
      return R(60, 250, 50, 350, o.c) + R(98, 250, 12, 350, o.d) + row(3, 65, 11, (x) => R(x, 262, 6, 330, '#4a2014')) + row(7, 60, 0, (_, i) => R(58, 276 + i * 46, 54, 5, o.t)) + P('M56 250V236H114V250Z', o.t) + R(70, 214, 30, 24, o.c) + R(66, 210, 38, 6, o.t)
        + hall(130, 150, 500, { ...o, rt: 'gable', rh: 70, win: 'l', fl: 1, n: 5 }) + [126, 268].map((x) => tower(x, 16, 480, { ...o, top: 'pins', th: 30 })).join('') + arena(700, 250, 480, { c: '#26408f', t: '#fa4616', name: 'THE SWAMP', size: 28 })
        + palmRow([[30, 130], [300, 120], [680, 120]], '#123a2c');
    }, false],
    scene(S) {
      // A bull alligator comes up out of the water and chomps twice.
      S.wash('#0021a5', 1.4);
      act(S, svg(gator(S), 520, 260), 560, 280, [[0, -1100, 400], [6, -1100, 400], [18, 150, 372], [60, 220, 372], [84, 300, 380], [97, 300, 700], [100, 300, 700]], { ease: 'ease-out' });
      water(S, '#1d5a4a', 58);
      chant(S, ['CHOMP', 'CHOMP'], { y: 36, size: 86, colors: ['#ff8a4d', '#8fb2ff'], at: 18, step: 20 });
      S.confetti(['#0021a5', '#fa4616', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
