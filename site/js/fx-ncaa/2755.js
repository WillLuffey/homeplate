/* Grambling's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { sousas, trees, cat, hall, portico, arena, loom, chant } = K;
  K.college('2755', {
    glow: '#8a6a00', eyebrow: 'World famed', icon: 'saxophone', neon: ['#ffe08a', 'paw'],
    // Red brick under the piney woods, and the stadium they named for Eddie Robinson.
    town: ['#120e04', '#ffe0a8', (S) => hall(20, 240, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [100, 176] }) + portico(102, 72, 494, { cols: 4, h: 28 }) + arena(700, 260, 490, { c: '#2a2620', t: '#eeb310', name: 'ROBINSON', size: 24, ink: '#ffc72c' }) + trees(S, [[670, 46]], '#12301f'), false],
    scene(S) {
      // Here they come over the hill, bells up, and behind the brass there is a tiger keeping time.
      S.wash('#c9970a', 1); S.spots('#ffe08a', 4);
      loom(S, (a) => cat(a, { iris: ['#fff6c0', '#ffc72c', '#8a5a0a'] }), { scale: 0.44, y: 290 });
      sousas(S, 'FAMED', { y: 520, c: '#eeb310', ink: '#15151a' });
      S.rise('musical-note', 10, 22, 44);
      chant(S, ['GO', 'GRAM!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#eeb310', '#15151a', '#c8102e'], 16);
    },
  });
})(window.HP.fxKit);
