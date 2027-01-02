/* Northwestern State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, trees, hall, loom, blaze, embers, horned, plant, tridentOf, line, chant, far } = K;
  K.college('2466', {
    glow: '#4a1a7a', eyebrow: 'Fork \'em, Demons', icon: 'smiling-face-with-horns', neon: ['#ffc08a', 'trident'],
    // The Columns of Natchitoches: three white pillars, all that is left of the old mansion on the hill.
    town: ['#0c0620', '#ffe0a8', (S) => P('M-10 600V570Q150 530 320 580V600Z', '#24402e') + [70, 140, 210].map((x) => R(x, 380, 32, 176, '#f4f0e6') + R(x + 22, 380, 10, 176, '#c9c2b0') + P(`M${x - 8} 380L${x - 4} 364H${x + 36}L${x + 40} 380Z`, '#f4f0e6') + R(x - 8, 552, 48, 14, '#e0d8c4') + line(`M${x + 8} 386V550M${x + 16} 386V550`, '#d8d0bc', 2)).join('') + hall(740, 220, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 32, win: 'a', fl: 2, n: 8 }) + trees(S, [[715, 46]], '#1c3a2a'), false],
    scene(S) {
      // Three columns stood on this hill when the house burned down around them. Something in the fire liked it here.
      S.wash('#7a2ac8', 1.2);
      [370, 590].forEach((x) => far(S, blaze(S, x, 190, { cs: ['#5a1aa0', '#a04af0', '#ff8a3a', '#ffe08a'] })));
      loom(S, (a) => horned(a, { horn: 'bull', f: '#4a1a7a', fd: '#2a0a4c', iris: '#ff8a1f', k: '#0c0418' }), { scale: 0.46 });
      [250, 710].forEach((x) => plant(S, tridentOf('#c9ced8', '#8a93a8', '#ff8a1f'), 70, x, { at: 16, h: 250 }));
      embers(S, 480, 590, ['#c07aff', '#ff8a3a', '#fff'], 24, 420);
      chant(S, ['FORK', "'EM!"], { y: 38, size: 100, colors: ['#ffc08a', '#d8b0ff'], step: 12 });
      S.confetti(['#492f91', '#f58025', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
