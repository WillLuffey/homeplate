/* Stanford's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, hills, hall, tower, palmRow, up, drift, line, chant } = K;
  K.college('24', {
    glow: '#8c1515', eyebrow: 'Fear the Tree', icon: 'evergreen-tree', neon: ['#ff7a7a', 'axe'],
    // Hoover Tower's red-tiled dome and the Romanesque arcades of the Main Quad before the foothills.
    town: ['#1f0606', '#ffe0a8', () => {
      const o = { c: '#d6b888', d: '#a88a5e', t: '#ecd6ac', r: '#a8482f' };
      return hills([[60, 520], [300, 500], [600, 515], [880, 495]], '#3a4a2a') + tower(70, 74, 250, { ...o, bel: 3, bh: 60, top: 'dome', th: 40, slits: 4 }) + R(60, 560, 94, 40, o.c) + hall(640, 320, 530, { ...o, rt: 'gable', rh: 20, fl: 1, n: 14, win: 'a' }) + P('M750 530V470L800 430L850 470V530Z', o.c) + arch(782, 484, 36, 46, '#4a2a1c') + P('M744 472L800 424L856 472Z', o.r) + palmRow([[200, 150], [250, 130], [650, 120]], '#1f4a2c');
    }, false],
    scene(S) {
      // The Tree: a redwood that comes up through the stage and cannot keep still.
      S.wash('#8c1515', 1.3);
      const shimmy = S.kf('0%,100%{transform:skewX(-9deg) translateX(-10px)}25%{transform:skewX(5deg) scaleY(1.05)}50%{transform:skewX(9deg) translateX(10px)}75%{transform:skewX(-5deg) scaleY(.96)}');
      const tier = (y, w, h, c) => P(`M480 ${y - h}Q${480 + w * 0.3} ${y - h * 0.3} ${480 + w} ${y}L${480 + w * 0.72} ${y - 6}L${480 + w * 0.6} ${y + 12}L${480 + w * 0.3} ${y - 2}L480 ${y + 16}L${480 - w * 0.3} ${y - 2}L${480 - w * 0.6} ${y + 12}L${480 - w * 0.72} ${y - 6}L${480 - w} ${y}Q${480 - w * 0.3} ${y - h * 0.3} 480 ${y - h}Z`, c);
      up(S, `<g style="transform-origin:480px 600px;animation:${shimmy} .9s ease-in-out infinite">${P('M454 600L466 520H494L506 600Z', '#8a4a2a')}${line('M476 530V596M486 530V596', '#5a2c16', 3)}${tier(566, 128, 90, '#1c6b3a')}${tier(524, 108, 84, '#238347')}${tier(482, 86, 76, '#2c9a54')}${tier(442, 64, 68, '#38b366')}${tier(404, 42, 54, '#4cc97a')}</g>`, true, 300);
      drift(S, line('M4 30L16 4M16 4L20 30', '#2c9a54', 3), 24, 34, 18, { lo: 12, hi: 22 });
      chant(S, ['GO', 'CARDINAL'], { y: 40, size: 76, colors: ['#fff', '#ff7a7a'], step: 12 });
      S.confetti(['#8c1515', '#fff', '#2c9a54'], 20);
    },
  });
})(window.HP.fxKit);
