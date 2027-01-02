/* Mount St. Mary's's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, hall, tower, peaks, pines, smoke, line, dot, act, svg, chant, far } = K;
  K.college('116', {
    glow: '#0a3a7a', eyebrow: 'Up the mountain', icon: 'mountain', neon: ['#9fc8ff', 'lantern'],
    // The Pangborn Campanile, its gold statue standing ninety-five feet over Emmitsburg, and Bradley Hall's stone.
    town: ['#051430', '#ffe0a8', () => hall(20, 200, 500, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a5060', rt: 'hip', rh: 34, win: 'a', fl: 3, n: 7 }) + tower(104, 30, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#5f9a8c', bel: 2, top: 'dome', th: 28 }) + R(824, 340, 56, 260, '#c9bfa8') + R(866, 340, 14, 260, '#968c76') + R(816, 330, 72, 12, '#e6e0d0') + arch(836, 360, 22, 60, '#2a2c38') + P('M838 330Q838 280 852 262Q866 280 866 330Z', '#ffd23f') + dot(852, 254, 9, '#ffd23f') + pines([[740, 180], [780, 210], [920, 200]], '#12302a'), false],
    scene(S) {
      // The mountain lets go of something. It picks up speed, and friends, all the way down into Maryland.
      S.wash('#1a5ab0', 1.3);
      far(S, peaks([[150, 400, 1.3], [480, 300, 1.5], [800, 390, 1.3]], '#2a4a7a', '#1a3258', 0.5));
      const roll = S.kf('to{rotate:720deg}'), rock = `<g style="transform-origin:60px 60px;animation:${roll} 1.3s linear infinite">${P('M60 2L104 20L118 64L94 108L50 118L10 92L2 46L24 14Z', '#7a8498')}${P('M60 2L104 20L118 64L74 56Z', '#aab4c8')}${P('M10 92L2 46L40 60L50 118Z', '#4a5468')}${line('M40 60L74 56L94 108', '#4a5468', 4)}</g>`;
      [[110, 2, 230], [170, 10, 130], [90, 16, 60], [140, 24, 300], [200, 32, 180]].forEach(([w, at, x0]) => act(S, svg(rock, 120, 120), w, w, [[0, x0, -260], [at, x0, -260], [at + 9, x0 + 140, 420 - w / 2], [at + 14, x0 + 230, 340 - w / 2], [at + 20, x0 + 340, 590 - w], [at + 26, x0 + 470, 500 - w], [at + 33, x0 + 620, 590 - w], [at + 46, 1100, 590 - w], [100, 1100, 590 - w]]));
      smoke(S, ['#c9d6ec'], 12);
      chant(S, ['GO', 'MOUNT!'], { y: 38, size: 94, colors: ['#9fc8ff', '#fff'], step: 12 });
      S.confetti(['#005596', '#a89968', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
