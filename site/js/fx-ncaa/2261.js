/* Hampton's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, volley, hall, tower, water, galleon, line, dot, act, svg, chant } = K;
  K.college('2261', {
    glow: '#0a4a9a', eyebrow: 'Home by the sea', icon: 'pirate-ship', neon: ['#8fd0ff', 'wheat'],
    // Memorial Church's tall red tower, Ogden Hall, and the wide crown of the Emancipation Oak.
    town: ['#041430', '#ffe0a8', () => {
      const o = { c: '#a04a36', d: '#743122', t: '#e6dcc4', r: '#4a3a3e' };
      return hall(20, 130, 500, { ...o, rt: 'gable', rh: 54, win: 'a', fl: 1, n: 4 }) + tower(140, 46, 320, { ...o, bel: 2, win: 'a', clk: 1, slits: 2, top: 'pyr', th: 56 }) + hall(200, 120, 500, { ...o, rt: 'hip', rh: 40, win: 'a', fl: 2, n: 4 }) + R(828, 500, 24, 100, '#4a3424') + line('M840 540L760 480M840 530L920 476', '#4a3424', 14) + `<g fill="#1c4a30">${[[700, 470, 44], [760, 446, 56], [840, 430, 64], [920, 448, 56], [975, 476, 40]].map(([x, y, r]) => dot(x, y, r, '#1c4a30')).join('')}</g>`;
    }, false],
    scene(S) {
      // Blue sails, white crossbones, straight up the Hampton River with every gun run out.
      S.wash('#1a6ac0', 1.3);
      const roll = S.kf('0%,100%{rotate:-4deg}50%{rotate:4deg}'), bones = `${line('M128 70L176 104M176 70L128 104', '#fff', 7)}${dot(152, 76, 15, '#fff')}${dot(146, 75, 4, '#0a2a5a')}${dot(158, 75, 4, '#0a2a5a')}`;
      act(S, `<div style="transform-origin:50% 90%;animation:${roll} 2s ease-in-out infinite">${svg(galleon({ sail: '#1f5fb0', stripe: '', flag: '#fff', mark: bones }), 300, 260)}</div>`, 400, 347, [[0, -460, 262], [4, -460, 262], [30, 200, 262], [66, 300, 262], [92, 1080, 262], [100, 1080, 262]]);
      volley(S, 620, 480, [30, 42, 54, 66]);
      water(S, '#1f6ab8', 62);
      chant(S, ['GO', 'PIRATES!'], { y: 38, size: 88, colors: ['#8fd0ff', '#fff'], step: 12 });
      S.confetti(['#0067ac', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
