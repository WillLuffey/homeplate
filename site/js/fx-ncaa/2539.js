/* San Francisco's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, dome, W, H, line, dot, act, svg, chant, far, text } = K;
  K.college('2539', {
    glow: '#005a36', eyebrow: 'The Hilltop', icon: 'foggy', neon: ['#ffe08a', 'bridge'],
    // St. Ignatius Church's twin towers and dome on Lone Mountain.
    town: ['#051a10', '#ffe0a8', () => {
      const o = { c: '#e6dcc4', d: '#b4a888', t: '#f6f0e2', r: '#8a6a4a' };
      return P('M-20 600V540Q160 500 330 560L380 600Z', '#2a4a34') + `<g transform="translate(0 -50)">${hall(60, 190, 500, { ...o, rt: 'hip', rh: 30, win: 'a', fl: 2, n: 6 })}${tower(64, 44, 370, { ...o, bel: 2, bh: 50, win: 'a', top: 'dome', th: 40 })}${tower(128, 44, 370, { ...o, bel: 2, bh: 50, win: 'a', top: 'dome', th: 40 })}${dome(214, 470, 30, { c: '#8a9a8a', t: '#f6f0e2', drum: 24 })}</g>` + P('M-20 600V570Q160 540 380 600Z', '#3a5e44');
    }, false],
    scene(S) {
      // Bell clanging, grip thrown open, a cable car tops the hill and drops into the fog.
      far(S, K.suspension(300, 960, 300, 500, '#c8452e') + P('M-20 600V560Q300 520 980 540V600Z', '#1f4a5a'));
      S.wash('#fdbb30', 0.9);
      S.svg(P('M330 640L640 420Q760 360 1000 420V640Z', '#3b4152') + line('M352 640L650 430Q764 372 1000 432', '#c9ced8', 5), 0, 0, W, H, '', false);
      const cable = `${P('M10 24Q120 -6 230 24V34H10Z', '#e6d8b8')}${R(24, 34, 192, 52, '#8a1a1a')}${row(6, 32, 30, (x) => R(x, 38, 22, 30, '#ffe9a0'))}${R(12, 84, 216, 30, '#005a36')}${R(12, 84, 216, 5, '#fdbb30')}${text(120, 108, 20, '#fdbb30', 'USF · HILLTOP')}${[50, 190].map((x) => dot(x, 122, 12, '#15151c')).join('')}${dot(120, 8, 9, '#fdbb30')}`;
      act(S, svg(cable, 240, 134), 300, 168, [[0, 1100, 284, 8], [6, 1100, 284, 8], [26, 740, 224, 2], [36, 600, 262, -24], [70, 330, 440, -35], [88, 60, 640, -35], [100, 60, 760, -35]]);
      const fog = S.kf('from{translate:-160px 0}to{translate:160px 0}');
      S.svg(`<g style="animation:${fog} 4s ease-in-out infinite alternate">${row(12, -120, 110, (x, i) => `<ellipse cx="${x}" cy="${590 - (i % 3) * 16}" rx="110" ry="36" fill="#e9eef5" opacity=".5"/>`)}</g>`, 0, 0, W, H, '', true);
      chant(S, ['GO', 'DONS!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#005a36', '#fdbb30', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
