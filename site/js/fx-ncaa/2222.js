/* Ferris State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, portico, pines, loom, bulldog, chant } = K;
  K.college('2222', {
    glow: '#8a0a1a', eyebrow: 'Dawgs of Big Rapids', icon: 'cut-of-meat', neon: ['#ffe08a', 'bone'],
    // Ferris's Alumni Building and its white cupola, and the Muskegon River pines.
    town: ['#14060a', '#ffe0a8', () => hall(20, 260, 490, { c: '#a8523a', t: '#f0e8d8', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 9, gap: [106, 194] }) + portico(108, 84, 480, { cols: 4, h: 32 }) + tower(132, 36, 404, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 30 }) + pines([[720, 220], [770, 260], [840, 230], [910, 270]], '#12302a'), false],
    scene(S) {
      // He has eaten. He would eat again. Somebody should have put the rest of it away.
      S.wash('#c81a2a', 1.2);
      loom(S, (a) => bulldog(a, { f: '#c8925a', fd: '#8f6234', p: '#fff6e8', iris: '#8a4a1a', collar: '#ba0c2f', stud: '#ffd043' }), { scale: 0.47, hinge: 480 });
      S.fall('snowflake', 20, 16, 32);
      S.fireworks([[130, 110, '#ffd043', 0.1], [840, 110, '#ff5a5a', 0.9]]);
      chant(S, ['GO', 'DAWGS!'], { y: 38, size: 96, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#ba0c2f', '#ffd043', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
