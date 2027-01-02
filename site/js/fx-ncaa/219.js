/* Pennsylvania's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, arena, up, drift, toss, svg, chant, text } = K;
  K.college('219', {
    glow: '#011f5b', eyebrow: 'A toast to dear old Penn', icon: 'bread', neon: ['#ff9aa8', 'key'],
    // College Hall's green serpentine stone, and Franklin Field's arches along the river.
    town: ['#050e26', '#ffe0a8', () => {
      const o = { c: '#7d9a80', d: '#566e5a', t: '#c9d2b8', r: '#3b4152' };
      return hall(20, 250, 500, { ...o, rt: 'mansard', rh: 50, win: 'l', fl: 2, n: 9, dorm: 4 }) + tower(110, 60, 400, { ...o, bel: 2, win: 'l', top: 'pyr', th: 60 }) + arena(700, 260, 470, { c: '#a04a32', name: 'FRANKLIN FIELD', size: 20, a: 9 });
    }, false],
    scene(S) {
      // Third quarter, last line of the song, and the whole stand throws its breakfast.
      S.wash('#990000', 1.3);
      const slice = `${P('M10 36Q0 8 34 6Q60 -4 86 6Q120 8 110 36V104Q108 112 100 112H20Q12 112 10 104Z', '#a8622a')}${P('M18 38Q10 16 38 14Q60 6 82 14Q110 16 102 38V98Q102 104 96 104H24Q18 104 18 98Z', '#e8b06a')}${P('M30 44Q44 30 70 34Q94 40 90 62Q92 86 64 86Q34 88 30 66Z', '#f8d890')}`;
      toss(S, svg(slice, 120, 116), 110, 106, 30, { lo: 52, hi: 104, every: 2, peak: 40 });
      drift(S, svg(slice, 120, 116), 110, 106, 12, { lo: 36, hi: 70, tilt: 180 });
      up(S, `${P('M330 470H630Q650 470 650 490V600H310V490Q310 470 330 470Z', '#c9ced8')}${P('M590 470H630Q650 470 650 490V600H610V500Q610 480 590 470Z', '#8d98ad')}${R(360, 462, 100, 12, '#15171d')}${R(500, 462, 100, 12, '#15171d')}${text(480, 560, 58, '#011f5b', 'PENN')}${R(654, 500, 18, 40, '#15171d')}`, true, 200);
      chant(S, ['GO', 'QUAKERS!'], { y: 40, size: 82, colors: ['#ff9aa8', '#fff'], step: 12 });
      S.confetti(['#011f5b', '#990000', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
