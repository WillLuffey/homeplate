/* Bethune-Cookman's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, portico, palmRow, pass, loom, beacon, W, H, chant } = K;
  K.college('2065', {
    glow: '#6b1428', eyebrow: 'Down on the beach', icon: 'racing-car', neon: ['#ffc87a', 'lighthouse'],
    // White Hall's columns, and the red lighthouse at Ponce Inlet, tallest in Florida.
    town: ['#16060c', '#ffe0a8', () => hall(20, 230, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 8, gap: [90, 180] }) + portico(92, 86, 480, { cols: 4, h: 32 }) + P('M842 600L854 290H886L898 600Z', '#b0402e') + P('M874 290H886L898 600H880Z', '#7c2a1e') + R(846, 280, 48, 10, '#2a2420') + R(856, 252, 28, 28, '#ffe98a') + P('M850 252L870 226L890 252Z', '#2a2420') + palmRow([[290, 160], [760, 170], [940, 130]]), false],
    scene(S) {
      // They raced on this sand before there was a speedway. The wildcat still has the fastest lap.
      S.wash('#9a1a38', 1.2);
      beacon(S, 870, 266, '#ffe98a', { wide: 70 });
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6a3a22', '#b0703a', '#dca870'], ear: '#6a3a22', br: '#c08048', sh: '#6a3a22', ch: '#fff2de', tuft: '#15151c', lidc: '#b0703a', iris: ['#fff6c0', '#ffb81c', '#8a4a0a'] }), { scale: 0.44 });
      S.svg(R(-20, 574, 1000, 40, '#d8b888') + row(8, 0, 130, (x) => R(x, 584, 60, 5, '#b4905e')), 0, 0, W, H, '', true);
      pass(S, `<div style="scale:-1 1">${K.pic(S, 'racing-car')}</div>`, 150, 150, 484, { from: 8, to: 28 }); pass(S, K.pic(S, 'racing-car', true), 150, 150, 484, { from: 40, to: 60, right: false });
      chant(S, ['HAIL', 'WILDCATS!'], { y: 40, size: 80, colors: ['#ffc87a', '#fff'], step: 12 });
      S.confetti(['#6b1428', '#ffb81c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
