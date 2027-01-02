/* McNeese's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { legsOf, R, row, hall, portico, puffs, beast, W, H, line, act, svg, chant } = K;
  K.college('2377', {
    glow: '#0a3a9a', eyebrow: 'Geaux Pokes', icon: 'hot-beverage', neon: ['#ffe08a', 'boot'],
    // Lake Charles: the steep old Calcasieu River Bridge, refinery lights along the water, and Bulber's brick front.
    town: ['#051230', '#ffe0a8', () => hall(20, 250, 500, { c: '#c9a878', d: '#96784c', t: '#f0e4cc', r: '#a8523a', rt: 'hip', rh: 32, win: 'a', fl: 2, n: 9 }) + portico(100, 90, 486, { cols: 4, h: 32 }) + line('M600 600L760 440H860L980 560', '#8a98b0', 9) + row(6, 720, 30, (x, i) => line(`M${x} ${i % 2 ? 404 : 440}L${x + 30} ${i % 2 ? 440 : 404}`, '#8a98b0', 5)) + line('M700 440L730 404H880L910 440', '#8a98b0', 6) + [700, 760, 860, 910].map((x) => R(x - 4, 444, 8, 156, '#6a788e')).join(''), false],
    scene(S) {
      // Eight seconds is the rule. He would like it known that the bull did not agree to the rule.
      S.wash('#1a5ad0', 1.2);
      const buck = S.kf('0%,100%{rotate:0deg;translate:0 0}20%{rotate:-20deg;translate:0 -40px}42%{rotate:3deg;translate:0 0}62%{rotate:22deg;translate:0 -46px}82%{rotate:-3deg;translate:0 0}');
      act(S, `<div style="width:100%;height:100%;transform-origin:50% 80%;animation:${buck} 1.1s ease-in-out infinite">${svg(beast(legsOf(S, 0.55), { f: '#2a2226', fd: '#15100f', hi: '#5a4a50', horn: '#f6ecd0' }), 420, 260)}</div>`, 440, 272, [[0, -500, 330], [5, -500, 330], [26, 190, 330], [46, 300, 330], [66, 220, 330], [88, 1020, 330], [100, 1020, 330]]);
      const whirl = S.kf('0%{rotate:0deg}100%{rotate:360deg}');
      S.svg(`<g style="transform:scaleY(.34);transform-origin:480px 400px"><g style="transform-origin:480px 400px;animation:${whirl} .9s linear infinite"><ellipse cx="480" cy="400" rx="330" ry="330" fill="none" stroke="#ffd23f" stroke-width="13" stroke-dasharray="26 8"/></g></g>`, 0, 0, W, H, '', false);
      S.svg(puffs(S, '#d8c8a0', 760, 110), 110, 490, 760, 110);
      chant(S, ['GEAUX', 'POKES!'], { y: 38, size: 88, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#00529b', '#ffd200', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
