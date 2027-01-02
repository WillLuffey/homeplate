/* East Tennessee State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, volley, hall, tower, portico, galleon, orb, W, H, dot, act, svg, chant, far } = K;
  K.college('2193', {
    glow: '#0a2a6a', eyebrow: 'Four hundred miles from the sea', icon: 'parrot', neon: ['#ffd88a', 'banjo'],
    // Gilbreath Hall's columns in Johnson City, the campus carillon, and Buffalo Mountain.
    town: ['#051028', '#ffe0a8', () => hall(20, 260, 490, { c: '#c9a878', d: '#96784c', t: '#fff', r: '#4a5060', rt: 'flat', fl: 3, n: 9, gap: [98, 202] }) + portico(100, 100, 480, { cols: 6, h: 32 }) + tower(780, 50, 360, { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#5f9a8c', clk: 1, bel: 2, win: 'a', top: 'pyr', th: 60 }) + hall(840, 130, 510, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 5 }), false],
    scene(S) {
      // The nearest ocean is most of a day's drive. The ship came over the mountain anyway, on the fog.
      S.wash('#1a4ab0', 1.3);
      orb(S, 480, 400, 120, '#ffd88a', { halo: 0.5 });
      far(S, P('M-20 600V500Q120 440 260 470Q420 400 560 450Q720 400 980 480V600Z', '#26427a'));
      const tip = S.kf('0%,100%{rotate:-4deg;translate:0 0}50%{rotate:5deg;translate:0 -14px}');
      act(S, `<div style="width:100%;height:100%;animation:${tip} 2.6s ease-in-out infinite">${svg(galleon({ sail: '#0a1f4a', stripe: '#ffc72c', flag: '#ffc72c', mark: `${dot(150, 78, 18, '#fff')}${R(141, 90, 18, 12, '#fff')}${dot(143, 78, 5, '#0a1f4a')}${dot(157, 78, 5, '#0a1f4a')}` }), 300, 260)}</div>`, 400, 346, [[0, -700, 330], [4, -700, 330], [22, 120, 262], [44, 270, 262], [70, 350, 262], [94, 1100, 340], [100, 1100, 340]]);
      const fogK = S.kf('from{translate:0 0}to{translate:-240px 0}');
      S.svg([['#8fb0e8', 530, 9, 0.5], ['#c8d8f4', 556, 6, 0.75], ['#eef4ff', 582, 4, 0.9]].map(([c, y, d, o], j) => `<g opacity="${o}" style="animation:${fogK} ${d}s linear infinite">${row(16, -60, 80, (x, i) => `<ellipse cx="${x}" cy="${y + 20}" rx="${62 + ((i + j) % 3) * 8}" ry="${[30, 40, 26][i % 3]}" fill="${c}"/>`)}</g>`).join(''), 0, 0, W, H, '', true);
      volley(S, 500, 470, [38, 48, 58]);
      chant(S, ['GO', 'BUCS!'], { y: 38, size: 98, colors: ['#ffd88a', '#a8c8ff'], step: 12 });
      S.confetti(['#041e42', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
