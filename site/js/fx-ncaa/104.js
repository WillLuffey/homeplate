/* Boston University's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, water, up, loom, bulldog, line, chant } = K;
  K.college('104', {
    glow: '#a00a14', eyebrow: 'Rhett’s town', icon: 'dog-face', neon: ['#ffb0b0', 'oars'],
    // Marsh Chapel's Gothic front on Commonwealth Avenue, and the red triangle sign over Kenmore Square.
    town: ['#140608', '#ffe0a8', () => {
      const o = { c: '#c9bfa8', d: '#968c76', t: '#e6dcc4', r: '#5c6676' };
      return hall(20, 90, 490, { ...o, rt: 'flat', win: 'l', fl: 2, n: 3 }) + hall(110, 90, 470, { ...o, rt: 'gable', rh: 54, win: 'l', fl: 1, n: 3 }) + P('M130 560V500Q155 462 180 500V560Z', '#8a3a5a') + tower(134, 42, 400, { ...o, bel: 2, win: 'l', top: 'pins', th: 30 }) + hall(200, 90, 490, { ...o, rt: 'flat', win: 'l', fl: 2, n: 3 }) + hall(720, 240, 510, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', fl: 3, n: 8 }) + R(790, 380, 110, 120, '#f6f2ea') + P('M845 396L886 470H804Z', '#e0202c') + line('M800 510V500M890 510V500', '#8d98ad', 6);
    }, false],
    scene(S) {
      // Black coat, white blaze, ears like radar dishes. Boston's own terrier, one size larger than Boston.
      S.wash('#cc0000', 1.2);
      loom(S, (a) => bulldog(a, { f: '#26262e', fd: '#101016', p: '#26262e', k: '#08080c', iris: '#a86a2a', collar: '#cc0000', stud: '#fff' }), { scale: 0.44, hinge: 480 });
      up(S, P('M468 340H492L508 448Q480 462 452 448Z', '#fff', 'opacity=".95"'), true, 330);
      S.fall('snowflake', 12, 12, 24);
      water(S, '#2a3a6a', 40);
      chant(S, ['GO', 'B-U!'], { y: 38, size: 96, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#cc0000', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
