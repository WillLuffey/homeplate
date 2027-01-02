/* Lafayette's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, cat, hall, portico, dome, water, loom, galleon, act, svg, chant } = K;
  K.college('322', {
    glow: '#7a0a1e', eyebrow: 'The Marquis’ own', icon: 'leopard', neon: ['#ffb0b8', 'ship'],
    // Colton Chapel's columns and dome on College Hill, above the two rivers at Easton.
    town: ['#140608', '#ffe0a8', () => P('M-20 600V550Q150 500 340 576L360 600Z', '#1c3a2a') + hall(40, 220, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'flat', win: 'a', fl: 1, n: 7, gap: [104, 196] }) + R(106, 480, 90, 120, '#a8523a') + portico(104, 92, 490, { cols: 6, h: 30 }) + dome(150, 462, 46, { c: '#5f9a8c', t: '#fff', drum: 28 }) + K.suspension(690, 980, 420, 540, '#8d98ad'), false],
    scene(S) {
      // A nineteen-year-old crossed an ocean to join somebody else’s revolution. The leopard came along for the fight.
      S.wash('#98012e', 1.3);
      const roll = S.kf('0%,100%{rotate:-3deg}50%{rotate:3deg}');
      act(S, `<div style="transform-origin:50% 90%;animation:${roll} 2.2s ease-in-out infinite">${svg(galleon({ stripe: '#98012e', flag: '#fff' }), 300, 260)}</div>`, 250, 217, [[0, -300, 376], [4, -300, 376], [60, 1040, 376], [100, 1040, 376]], { front: false });
      loom(S, (a) => cat(a, { st: 'spots', f: ['#a8701c', '#e8b85a', '#fbe0a0'], ear: '#a8701c', br: '#f0c878', sh: '#a8701c', lidc: '#e8b85a', iris: ['#f6ffd0', '#8fc04a', '#3a6a1a'] }), { scale: 0.44 });
      water(S, '#2a3a6a', 40);
      chant(S, ['ROLL', '’PARDS!'], { y: 38, size: 88, colors: ['#ffb0b8', '#fff'], step: 12 });
      S.confetti(['#98012e', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
