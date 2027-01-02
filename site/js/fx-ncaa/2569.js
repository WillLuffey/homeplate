/* South Carolina State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { sousas, row, hall, tower, pines, loom, bulldog, dot, chant } = K;
  K.college('2569', {
    glow: '#7a1422', eyebrow: 'Marching 101', icon: 'dog-face', neon: ['#8fb8ff', 'drumkit'],
    // Brick halls in Orangeburg, and the rose beds and cypress swamp of Edisto Gardens.
    town: ['#140608', '#ffe0a8', () => hall(20, 250, 490, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'mansard', rh: 38, win: 'a', fl: 3, n: 9 }) + tower(118, 50, 390, { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#4a5060', clk: 1, bel: 2, top: 'pyr', th: 44 }) + pines([[700, 220], [750, 260], [810, 240], [870, 270], [930, 230]], '#16352a') + row(8, 690, 34, (x, i) => dot(x, 590 - (i % 2) * 12, 9, i % 2 ? '#ff5a7a' : '#ffb0c0')), false],
    scene(S) {
      // One hundred and one in step, and the bulldog in front of them will not be passed.
      S.wash('#1a4a9a', 1.1); S.spots('#ff9aa8', 3);
      loom(S, (a) => bulldog(a, { f: '#f6efe4', p: '#7a1422', collar: '#104897', stud: '#fff' }), { scale: 0.44, y: 292, hinge: 480 });
      sousas(S, 'SCSU', { y: 536, c: '#c9ced8', d: '#7a849a', face: '#7a1422', ink: '#fff' });
      chant(S, ['GO', 'DOGS!'], { y: 38, size: 92, colors: ['#ffb0b8', '#8fb8ff'], step: 12 });
      S.confetti(['#7d1315', '#104897', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
