/* Kansas City's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, LIT, hall, tower, line, chant } = K;
  K.college('140', {
    glow: '#004b87', eyebrow: 'City of Fountains', icon: 'kangaroo', neon: ['#ffe08a', 'horn'],
    // Scofield Hall's rough limestone, and Bartle's pylons and the Western Auto sign downtown.
    town: ['#04142a', '#ffe0a8', () => hall(20, 190, 500, { c: '#c9bb9a', d: '#96886a', t: '#e0d4b4', r: '#8a4a3a', rt: 'hip', rh: 40, fl: 2, n: 6 }) + tower(26, 44, 450, { c: '#c9bb9a', d: '#96886a', t: '#e0d4b4', r: '#8a4a3a', bel: 2, top: 'pyr', th: 50 }) + [700, 770, 840, 910].map((x) => R(x, 360, 14, 240, '#c9ced8') + `<path d="M${x - 14} 360Q${x + 7} 330 ${x + 28} 360Z" fill="#e9eef5"/>` + line(`M${x + 7} 340V312`, '#e9eef5', 3)).join('') + R(680, 520, 290, 80, '#3a5a80') + row(9, 690, 31, (x) => R(x, 532, 20, 50, LIT, 'opacity=".6"')), false],
    scene(S) {
      // More fountains than Rome, they say. Every one of them is on, and every one has a kangaroo in it.
      S.wash('#ffc72c', 0.9);
      [280, 480, 680].forEach((x, i) => K.fountain(S, x, '#9fe0ff', i === 1 ? 190 : 150));
      K.cross(S, 'kangaroo', { y: 420, w: 170, count: 3, gap: 14, start: 4, dur: 48, bob: 130, tilt: 14 });
      S.rise('saxophone', 7, 30, 50); S.rise('musical-note', 6, 20, 34);
      chant(S, ['GO', 'ROOS!'], { y: 38, size: 94, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#004b87', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
