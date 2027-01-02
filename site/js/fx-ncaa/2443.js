/* LSU New Orleans's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, volley, LIT, hall, tower, water, galleon, toss, orb, act, svg, chant } = K;
  K.college('2443', {
    glow: '#0a2a8a', eyebrow: 'Privateers, all hands', icon: 'performing-arts', neon: ['#a8d0ff', 'sabres'],
    // St. Louis Cathedral's three spires over Jackson Square, a few miles from UNO's lakefront levee.
    town: ['#051230', '#ffe0a8', () => hall(20, 250, 510, { c: '#e6dcc8', d: '#b8ac94', t: '#fff', rt: 'flat', win: 'a', fl: 1, n: 9 }) + P('M92 600V440L145 400L198 440V600Z', '#f0e8d8') + arch(128, 540, 34, 60, '#3a2a20') + row(3, 108, 30, (x) => arch(x, 470, 16, 40, LIT)) + [[72, 410, 90], [186, 410, 90]].map(([x, y, h]) => tower(x, 34, y, { c: '#f0e8d8', d: '#c4b89c', t: '#fff', r: '#4a5468', win: 'a', top: 'spire', th: h })).join('') + tower(128, 34, 370, { c: '#f0e8d8', d: '#c4b89c', t: '#fff', r: '#4a5468', clk: 1, top: 'spire', th: 100 }) + R(640, 560, 340, 7, '#c9ced8') + row(12, 650, 28, (x) => R(x, 567, 6, 33, '#98a0ae')), false],
    scene(S) {
      // Lafitte's people had a letter that said this was all perfectly legal. Nobody ever asked to read it twice.
      S.wash('#1a4ac8', 1.2);
      orb(S, 560, 410, 100, '#eaf2ff', { halo: 0.45 });
      const sw = S.kf('0%,100%{rotate:-3deg;translate:0 0}50%{rotate:4deg;translate:0 -12px}');
      act(S, `<div style="width:100%;height:100%;animation:${sw} 2.4s ease-in-out infinite">${svg(galleon({ sail: '#f4f8ff', stripe: '#1a4ac0', flag: '#c9ced8' }), 300, 260)}</div>`, 400, 346, [[0, 1100, 262], [4, 1100, 262], [34, 320, 262], [70, 260, 262], [94, -700, 262], [100, -700, 262]]);
      water(S, '#14408a', 50);
      volley(S, 430, 470, [38, 50]); volley(S, 560, 470, [43, 56]);
      toss(S, '<g fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 12"><path d="M30 4A26 26 0 1 1 29 4" stroke="#8a4ae0"/><path d="M30 12A18 18 0 1 1 29 12" stroke="#ffd23f"/></g>', 60, 60, 12, { lo: 18, hi: 40, at: 20, every: 4 });
      chant(S, ['GO', 'PRIVATEERS!'], { y: 42, size: 76, colors: ['#a8d0ff', '#fff'], step: 12 });
      S.confetti(['#005ca6', '#c9ced8', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
