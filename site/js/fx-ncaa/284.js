/* Stonehill's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, portico, swoop, flyover, smoke, chant } = K;
  K.college('284', {
    glow: '#4a1a7a', eyebrow: 'Stone House Hill', icon: 'small-airplane', neon: ['#d8b0ff', 'wings'],
    // Donahue Hall, the Ames family's stone-and-brick mansion with white columns, over its sunken lawn in Easton.
    town: ['#0e0618', '#ffe0a8', (S) => P('M-20 600V550Q160 510 380 580L400 600Z', '#1c3a2a') + hall(30, 280, 480, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 36, fl: 2, n: 9, gap: [112, 212] }) + portico(114, 96, 458, { cols: 4, h: 34 }) + row(4, 60, 66, (x) => R(x, 430, 14, 30, '#8a4230')) + R(24, 474, 292, 6, '#fff') + hall(760, 200, 520, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', rt: 'gable', rh: 40, win: 'a', fl: 1, n: 5 }) + trees(S, [[720, 60]], '#1c3a2a'), false],
    scene(S) {
      // Part raptor, part fighter plane. The purple smoke is his own idea.
      S.wash('#6a2ac0', 1.1);
      flyover(S, { c: '#c9ced8', d: '#7a5ab0', trail: ['#b07aff', '#fff'], count: 4, y: 250, w: 110, at: 40, dur: 34, front: false });
      swoop(S, { c1: '#6a3ab0', c2: '#4a1f8a', fe: '#5a2aa0', ed: '#260a52', tip: '#1a063a', arm: '#3f1a7a', armHi: '#c8a0ff', tail: '#c9ced8', tailHi: '#fff', band: '#4a1f8a', hd: '#fff', hdEdge: '#c9ced8' }, { w: 600, y: 292 });
      smoke(S, ['#8a5ac8', '#5a2aa0'], 14);
      chant(S, ['GO', 'HILL!'], { y: 38, size: 96, colors: ['#d8b0ff', '#fff'], step: 12 });
      S.confetti(['#4f2683', '#8d98ad', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
