/* Mercyhurst's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, volley, hall, tower, water, galleon, beacon, act, svg, chant } = K;
  K.college('2385', {
    glow: '#0a4a3a', eyebrow: 'Don’t give up the ship', icon: 'sailboat', neon: ['#8fe0d0', 'gate'],
    // Old Main's copper-topped Gothic tower behind the iron gates, and the Presque Isle light on Lake Erie.
    town: ['#041612', '#ffe0a8', () => {
      const o = { c: '#a8684a', d: '#7c4a30', t: '#d8d0bc', r: '#5f9a8c' };
      return hall(20, 290, 500, { ...o, rt: 'gable', rh: 40, win: 'l', fl: 2, n: 11, gap: [126, 198] }) + tower(132, 60, 380, { ...o, bel: 2, win: 'l', clk: 1, top: 'pins', th: 40, slits: 1 }) + P('M146 380L162 300L178 380Z', o.r) + R(820, 440, 46, 160, '#f4f6fa') + R(854, 440, 12, 160, '#c9ced8') + R(812, 430, 62, 12, '#2a2420') + R(828, 404, 30, 26, '#ffe98a') + P('M820 404L843 380L866 404Z', '#c8202c') + hall(870, 90, 540, { c: '#a8523a', rt: 'gable', rh: 30, fl: 1, n: 3 });
    }, false],
    scene(S) {
      // Perry built his fleet in this harbour and sailed out to meet theirs. The Niagara still does it every summer.
      S.wash('#0c7a64', 1.3);
      beacon(S, 843, 416, '#fff3b0', { wide: 80 });
      const roll = S.kf('0%,100%{rotate:-4deg}50%{rotate:4deg}');
      act(S, `<div style="transform-origin:50% 90%;animation:${roll} 2.2s ease-in-out infinite">${svg(galleon({ sail: '#f4f0e2', hull: '#15151a', d: '#3a2a1a', flag: '#1a3a7a' }), 300, 260)}</div>`, 380, 330, [[0, -440, 284], [4, -440, 284], [28, 220, 284], [66, 330, 284], [92, 1060, 284], [100, 1060, 284]]);
      volley(S, 610, 500, [30, 42, 54, 66]);
      water(S, '#1a6a7a', 62);
      chant(S, ['GO', 'LAKERS!'], { y: 38, size: 92, colors: ['#8fe0d0', '#fff'], step: 12 });
      S.confetti(['#006a5a', '#0a2a4a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
