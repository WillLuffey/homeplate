/* Cornell's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, glow, hall, tower, LOOP, line, act, svg, chant, burst } = K;
  K.college('172', {
    glow: '#b31b1b', eyebrow: 'Far above Cayuga', icon: 'jack-o-lantern', neon: ['#ffc08a', 'bell'],
    // McGraw Tower over Uris Library, and the footbridge slung across Fall Creek gorge.
    town: ['#1a0708', '#ffe0a8', () => {
      const o = { c: '#b8ac90', d: '#857a62', t: '#d8ccb0', r: '#4a5a5a' };
      return hall(20, 190, 520, { ...o, rt: 'hip', rh: 34, win: 'a', fl: 1, n: 6 }) + tower(60, 54, 290, { ...o, clk: 1, bel: 3, bh: 50, win: 'a', top: 'pyr', th: 84, slits: 3 }) + P('M640 600V470L690 440L720 600Z', '#4a5a4a') + P('M980 600V440L920 420L890 600Z', '#3a4a3e') + K.suspension(690, 930, 410, 470, '#c9ced8') + row(4, 740, 34, (x) => line(`M${x} 600V510`, '#9fd0e8', 8));
    }, false],
    scene(S) {
      // One autumn a pumpkin appeared on the very tip of the clock tower. Nobody has ever owned up.
      S.wash('#b31b1b', 1.3);
      const face = S.kf('0%,40%{opacity:0}44%{opacity:1}47%{opacity:.3}50%,100%{opacity:1}');
      const gourd = `${P('M128 30Q120 4 146 -10L156 0Q146 10 148 32Z', '#3f6a2c')}${[[70, '#c9560e'], [190, '#c9560e'], [100, '#e06a14'], [160, '#e06a14'], [130, '#f5821f']].map(([x, c]) => `<ellipse cx="${x}" cy="120" rx="58" ry="94" fill="${c}"/>`).join('')}<g style="animation:${face} ${LOOP}s linear infinite">${glow(130, 120, 90, 60, '#ffd23f', 0.5)}${P('M70 100L96 66L116 106ZM190 100L164 66L144 106ZM130 110L118 134H142Z', '#ffe14d')}${P('M58 142Q130 176 202 142Q188 192 130 196Q72 192 58 142ZM90 158l8 16 12 -12zM150 164l10 12 10 -18z', '#ffe14d', 'fill-rule="evenodd"')}</g>`;
      act(S, svg(gourd, 260, 220), 260, 220, [[0, 350, -400], [8, 350, -400], [20, 350, 384, 0, 1], [23, 350, 360, 0, 1], [27, 350, 380], [60, 350, 380], [63, 350, 376, -6], [66, 350, 376, 6], [69, 350, 380], [88, 350, 380], [97, 350, 700], [100, 350, 700]], { ease: 'ease-in' });
      burst(S, 480, 590, ['#b8ac90', '#ffb04a', '#fff'], 20, 18, 260);
      S.rise('musical-note', 10, 20, 36);
      chant(S, ['LET’S', 'GO', 'RED!'], { y: 40, size: 86, colors: ['#fff', '#ffc08a', '#ff7a7a'], step: 9 });
      S.confetti(['#b31b1b', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
