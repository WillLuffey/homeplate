/* Illinois's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, arch, row, columns, lights, hall, tower, cardStunt, chant } = K;
  K.college('356', {
    glow: '#ff5f05', eyebrow: 'I-L-L ... I-N-I', icon: 'ear-of-corn', neon: ['#ff9a4d', 'bulb'],
    // Altgeld Hall's Romanesque bell tower, and Memorial Stadium's colonnade.
    town: ['#0a1326', '#ffe0a8', () => {
      const o = { c: '#c9b690', d: '#a08c66', t: '#e6d8b8', r: '#7a3a2a' };
      return hall(20, 230, 500, { ...o, rt: 'gable', rh: 54, win: 'a', fl: 1, n: 6 }) + tower(64, 64, 320, { ...o, bel: 3, bh: 52, top: 'pyr', th: 84, slits: 2 }) + arch(116, 530, 44, 70, '#3a2a1c')
        + R(680, 440, 280, 160, '#a04a32') + R(672, 430, 290, 14, '#e6d8b8') + columns(16, 690, 452, 17, 60, 8, '#e6d8b8') + row(8, 690, 34, (x) => arch(x, 536, 22, 64, '#2a1410')) + lights(720, 370) + lights(920, 370);
    }, false],
    scene(S) {
      // Block I, the oldest card section there is, answers the other side of the ground.
      S.wash('#ff5f05', 1.4);
      cardStunt(S, 'ILLINI', '#13294b', '#ff5f05', { cs: ['#ff5f05', '#13294b', '#fff'] });
      chant(S, ['I', 'L', 'L'], { y: 34, size: 96, colors: ['#ff5f05'], at: 4, step: 5, gap: 34 });
      S.fireworks([[120, 130, '#ff5f05', 0], [840, 130, '#8fb2ff', 0.8]]);
      S.confetti(['#ff5f05', '#13294b', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
