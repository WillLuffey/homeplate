/* Green Bay's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, pines, up, swoop, blaze, embers, line, chant } = K;
  K.college('2739', {
    glow: '#0a4a2a', eyebrow: 'Rise of the Phoenix', icon: 'cheese-wedge', neon: ['#ffd0a0', 'flame'],
    // The Cofrin Library block over the arboretum, and the green steel of the Leo Frigo Bridge on the bay.
    town: ['#04160c', '#ffe0a8', () => R(40, 400, 150, 200, '#9a9a94') + row(7, 412, 26, (y) => R(50, y, 130, 12, '#3a4a44')) + R(20, 520, 260, 80, '#b0aea4') + row(8, 32, 31, (x) => R(x, 540, 18, 40, LIT)) + pines([[240, 200], [280, 170]], '#12302a') + P('M640 560Q810 320 980 560L980 546Q810 300 640 546Z', '#a8b4b0') + row(8, 680, 36, (x) => line(`M${x} ${n(546 - 122 * (1 - ((x - 810) / 170) ** 2))}V560`, '#a8b4b0', 2.5)) + R(600, 556, 380, 10, '#8a9690'), false],
    scene(S) {
      // It was ash a minute ago. Green Bay winters have that effect. Watch what it does about it.
      S.wash('#0a8a44', 1.3);
      [300, 660].forEach((x) => up(S, blaze(S, x, 130, { cs: ['#0a7a3c', '#3ad870', '#b8ffb0', '#fff'] })));
      swoop(S, { hd: '#ffd23f', hdEdge: '#c9781a', brow: '#fff0b0', c1: '#ff9a2a', c2: '#d8481a', fe: '#f0701a', ed: '#8a1e08', tip: '#ffe08a', arm: '#c8321f', armHi: '#ffe08a', tail: '#ffb02e', tailHi: '#fff0a0', band: '#d8481a', bib: '#ffd88a' }, { w: 620, y: 270 });
      embers(S, 480, 590, ['#8aff9a', '#ffd23f', '#fff'], 30, 560);
      chant(S, ['RISE', 'PHOENIX!'], { y: 40, size: 84, colors: ['#ffd0a0', '#8affb0'], step: 12 });
      S.confetti(['#006f51', '#fff', '#ff9a2a'], 12);
    },
  });
})(window.HP.fxKit);
