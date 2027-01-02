/* West Georgia's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, portico, pines, loom, wolf, eyesUp, chant } = K;
  K.college('2698', {
    glow: '#0a2a8a', eyebrow: 'The Pack', icon: 'wolf', neon: ['#ff9a9a', 'oak'],
    // The Kennedy Interfaith Chapel, moved to Carrollton brick by brick, and Adamson Hall.
    town: ['#060f2a', '#ffe0a8', () => hall(40, 150, 520, { c: '#f6f2ea', d: '#cfc8b8', t: '#fff', r: '#4a5060', rt: 'gable', rh: 56, win: 'l', fl: 1, n: 4 }) + tower(92, 42, 420, { c: '#f6f2ea', d: '#cfc8b8', t: '#fff', r: '#4a5060', bel: 2, win: 'l', top: 'spire', th: 90 }) + hall(740, 220, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 8, gap: [810, 890] }) + portico(814, 72, 498, { cols: 4, h: 26 }) + pines([[240, 190], [280, 230], [660, 220], [700, 180]], '#12263f'), false],
    scene(S) {
      // One pair of eyes in the pines. Then four. Then you stop counting.
      S.wash('#0a2a8a', 1.3);
      eyesUp(S, '#ff4a4a', [[120, 470, 13], [220, 420, 11], [250, 530, 15], [720, 440, 13], [820, 480, 15], [690, 540, 12], [900, 420, 10]]);
      loom(S, (a) => wolf(a, { f: '#6e7a92', fd: '#3e4860', k: '#1a2030', iris: '#ff4a4a' }), { scale: 0.46 });
      chant(S, ['GO', 'WEST!'], { y: 38, size: 92, colors: ['#ff9a9a', '#fff'], step: 12 });
      S.confetti(['#0a2a8a', '#db1a21', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
