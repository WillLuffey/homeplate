/* Memphis's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, cat, hall, portico, water, loom, line, chant } = K;
  K.college('235', {
    glow: '#1f5ac0', eyebrow: 'Go Tigers go', icon: 'tiger-face', neon: ['#9fc0ff', 'guitarra'],
    // The steel Pyramid and the M-shaped bridge over the Mississippi, and the campus's Administration Building.
    town: ['#060f26', '#ffe0a8', () => P('M690 600L790 400L890 600Z', '#8fa0c0') + P('M790 400L890 600H810Z', '#5f7096') + line('M716 548H864M740 500H840M764 452H816', '#c9d8f0', 2) + R(560, 560, 400, 8, '#8d98ad') + '<path d="M900 560Q930 440 960 560M560 560Q610 440 660 560M660 560Q700 460 740 560" fill="none" stroke="#ffe0a8" stroke-width="5"/>' + hall(20, 250, 500, { rt: 'hip', rh: 30, fl: 3, n: 10, gap: [90, 190], r: '#3b4152' }) + portico(90, 104, 490, { c: '#ece2ca', d: '#7c371f', cols: 6, h: 34 }), false],
    scene(S) {
      // A Bengal tiger, blue-lit from Beale Street, with a riverboat going by.
      S.wash('#1f5ac0', 1.4); S.spots('#1f5ac0', 3.4);
      loom(S, (a) => cat(a, { iris: ['#e6f2ff', '#5aa0ff', '#0f3a9a'] }), { scale: 0.5 });
      S.rise('musical-note', 10, 24, 46);
      water(S, '#14346e', 44);
      chant(S, ['GO', 'TIGERS', 'GO!'], { y: 40, size: 80, colors: ['#fff', '#9fc0ff', '#fff'], step: 10 });
      S.confetti(['#004991', '#c9ced8', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
