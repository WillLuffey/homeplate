/* Charleston Southern's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, volley, hall, tower, portico, palmRow, water, galleon, orb, dot, act, svg, chant } = K;
  K.college('2127', {
    glow: '#0a2a6a', eyebrow: 'Lowcountry broadside', icon: 'pirate-flag', neon: ['#ffe08a', 'sabres'],
    // St. Michael's tall white steeple and the palms of Charleston, down the road from campus.
    town: ['#051028', '#ffe0a8', () => [[20, '#e8b8a0', 480], [80, '#a8d0c0', 500], [140, '#f0d890', 486]].map(([x, c, y]) => R(x, y, 56, 600 - y, c) + R(x - 2, y - 6, 60, 8, '#fff') + row(2, x + 10, 24, (q) => R(q, y + 18, 12, 24, '#2a3a4a') + R(q, y + 62, 12, 24, '#2a3a4a'))).join('') + hall(760, 150, 500, { c: '#f4f4f0', d: '#c9ced8', t: '#fff', r: '#5a6070', rt: 'gable', rh: 60, win: 'a', fl: 1, n: 5 }) + portico(762, 90, 500, { cols: 4, h: 30 }) + tower(776, 62, 420, { c: '#f4f4f0', d: '#c9ced8', t: '#fff', clk: 1, top: 'flat' }) + tower(786, 42, 340, { c: '#f4f4f0', d: '#c9ced8', t: '#fff', r: '#e6e0d0', bel: 2, win: 'a', top: 'spire', th: 90 }) + palmRow([[720, 150], [930, 190]]), false],
    scene(S) {
      // She rounds the harbor at night with every gun run out. The steeple keeps very still.
      S.wash('#1a4ab0', 1.3);
      orb(S, 480, 420, 110, '#fff0c8', { halo: 0.4 });
      const rock = S.kf('0%,100%{rotate:-3deg;translate:0 0}50%{rotate:3deg;translate:0 -10px}');
      act(S, `<div style="width:100%;height:100%;animation:${rock} 2.6s ease-in-out infinite">${svg(galleon({ sail: '#15203a', stripe: '#a89968', flag: '#15151a', mark: `${dot(150, 92, 20, '#fff')}${R(140, 104, 20, 14, '#fff')}${dot(143, 92, 5, '#15203a')}${dot(157, 92, 5, '#15203a')}` }), 300, 260)}</div>`, 370, 322, [[0, 1100, 288], [4, 1100, 288], [34, 330, 288], [66, 270, 288], [95, -700, 288], [100, -700, 288]]);
      water(S, '#12406a', 50);
      volley(S, 420, 480, [36, 46, 56]); volley(S, 540, 480, [41, 51, 61]);
      chant(S, ['GO', 'BUCS!'], { y: 38, size: 98, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#002855', '#a89968', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
