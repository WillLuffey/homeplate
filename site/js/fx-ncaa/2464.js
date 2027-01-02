/* Northern Arizona's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, peaks, pines, chop, chant, far } = K;
  K.college('2464', {
    glow: '#003466', eyebrow: 'Axe \'em, Jacks', icon: 'axe', neon: ['#ffd24d', 'pine'],
    // Old Main's red Moencopi sandstone turrets, and the ponderosas all round.
    town: ['#05122a', '#ffe0a8', () => {
      const o = { c: '#a85a44', d: '#7a3c2c', t: '#d09a80', r: '#5a4440' };
      return hall(20, 260, 500, { ...o, rt: 'hip', rh: 44, win: 'a', fl: 2, n: 9 }) + tower(40, 54, 430, { ...o, bel: 2, win: 'a', top: 'pyr', th: 54 }) + tower(196, 46, 450, { ...o, bel: 2, win: 'a', top: 'pyr', th: 44 }) + pines([[690, 220], [730, 260], [780, 230], [830, 280], [880, 240], [920, 260]], '#123322');
    }, false],
    scene(S) {
      // Seven thousand feet up in the biggest ponderosa forest on earth, and someone has left an axe out.
      far(S, peaks([[300, 400, 1.4], [540, 320, 1.2], [700, 380, 1.2]], '#4a5f86', '#34466a', 0.5));
      S.wash('#ffd200', 0.9);
      chop(S, { blade: '#c9ced8', edge: '#fff', helve: '#a86f3c', band: '#003466' });
      S.fall('snowflake', 14, 12, 26);
      chant(S, ['AXE ’EM', 'JACKS!'], { y: 40, size: 84, colors: ['#ffd24d', '#fff'], step: 13 });
      S.confetti(['#003466', '#ffd200', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
