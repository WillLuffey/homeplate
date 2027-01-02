/* UNC Asheville's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, portico, loom, bulldog, orb, line, chant, far } = K;
  K.college('2427', {
    glow: '#0a3a7a', eyebrow: 'Blue Ridge, blue dog', icon: 'mountain', neon: ['#a8d0ff', 'banjo'],
    // Asheville's City Hall: pink art deco brick stepping up to an eight-sided red-tiled crown.
    town: ['#051430', '#ffe0a8', (S) => P('M90 600V440H110V400H220V440H240V600Z', '#d8a890') + P('M124 400V366L136 352H194L206 366V400Z', '#c88a78') + P('M130 352L142 318H188L200 352Z', '#b8442e') + P('M144 318L165 278L186 318Z', '#d8603e') + line('M165 278V256', '#ffd23f', 4) + row(5, 108, 24, (x) => R(x, 452, 10, 140, '#4a3440')) + row(4, 138, 15, (x) => R(x, 410, 8, 36, '#4a3440')) + hall(740, 230, 510, { c: '#c9b8a0', d: '#96856c', t: '#f0e8d8', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 8, gap: [820, 890] }) + portico(820, 70, 494, { cols: 4, h: 28 }) + trees(S, [[700, 48]], '#1c3a2a'), false],
    scene(S) {
      // Ridge behind ridge behind ridge, each one bluer, and the last one has ears.
      S.wash('#1a6ac0', 1.3);
      orb(S, 620, 410, 70, '#fff0d0', { halo: 0.5 });
      far(S, P('M-20 600V430Q120 370 260 420Q400 360 520 410Q680 350 980 420V600Z', '#4a78b0') + P('M-20 600V480Q160 420 340 470Q520 420 700 470T980 460V600Z', '#33609a') + P('M-20 600V540Q240 480 480 530T980 520V600Z', '#234a80'));
      loom(S, (a) => bulldog(a, { f: '#d8e2f2', fd: '#8a9cc0', p: '#3a5a9a', iris: '#2a7ae0', collar: '#003da5', stud: '#fff' }), { scale: 0.46, hinge: 480 });
      chant(S, ['GO', 'BULLDOGS!'], { y: 40, size: 84, colors: ['#a8d0ff', '#fff'], step: 12 });
      S.confetti(['#003da5', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
