/* Portland's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, tower, peaks, water, puffs, W, H, act, svg, chant, far } = K;
  K.college('2501', {
    glow: '#33007b', eyebrow: 'River pilots', icon: 'ship', neon: ['#d8b8ff', 'compass'],
    // Waldschmidt Hall on the bluff, and the St. Johns Bridge's green Gothic towers over the Willamette.
    town: ['#0e0520', '#ffe0a8', () => P('M-20 600V520H250L320 600Z', '#2a3a34') + `<g transform="translate(0 -80)">${hall(30, 190, 510, { c: '#a04a32', t: '#e6d8b8', r: '#4a5060', rt: 'hip', rh: 40, win: 'a', fl: 3, n: 8 })}${tower(104, 40, 420, { c: '#a04a32', d: '#76331f', bel: 2, win: 'a', top: 'pyr', th: 40 })}</g>` + P('M-20 600V520H250L320 600Z', '#33463e'), false],
    scene(S) {
      // A sternwheeler comes down through the fog, whistle open, with the mountain over her shoulder.
      far(S, peaks([[640, 300, 1.7]], '#5a5a8a', '#3a3a66', 0.6));
      S.wash('#6a3ac0', 1.3);
      S.svg(K.suspension(560, 980, 330, 500, '#5fa88a') + [560, 980].map(() => '').join('') + P('M644 330L652 290L660 330ZM880 330L888 290L896 330Z', '#5fa88a'), 0, 0, W, H, '', false);
      const paddle = S.kf('to{rotate:-360deg}'), steam = `${P('M30 150H400L430 176L400 200H40Z', '#f6f2ff')}${R(60, 100, 300, 50, '#fff')}${R(84, 56, 236, 44, '#f6f2ff')}${R(230, 22, 70, 36, '#fff')}${[52, 92, 146].map((y) => R(y === 52 ? 78 : 54, y, y === 52 ? 250 : 312, 7, '#33007b')).join('')}${row(10, 72, 29, (x) => R(x, 110, 16, 26, LIT))}${row(7, 98, 32, (x) => R(x, 66, 16, 24, LIT))}${R(238, 30, 54, 16, LIT)}${[140, 180].map((x) => R(x, -10, 18, 66, '#15151c') + P(`M${x - 6} -10L${x - 2} -24L${x + 4} -12L${x + 9} -26L${x + 14} -12L${x + 20} -24L${x + 24} -10Z`, '#e8b838')).join('')}<g style="transform-origin:20px 160px;animation:${paddle} 1.6s linear infinite">${row(8, 0, 45, (a) => R(12, 112, 16, 48, '#c8302e', `transform="rotate(${a} 20 160)"`))}<circle cx="20" cy="160" r="40" fill="none" stroke="#8a1a1a" stroke-width="5"/></g>`;
      act(S, svg(steam, 430, 200), 470, 219, [[0, -640, 384], [4, -640, 384], [40, 190, 384], [64, 290, 384], [96, 1200, 384], [100, 1200, 384]], { ease: 'ease-in-out' });
      puffs(S, '#e9e4f6', 60, 330, 10);
      water(S, '#3a2a7a', 40);
      chant(S, ['GO', 'PILOTS!'], { y: 38, size: 90, colors: ['#d8b8ff', '#fff'], step: 12 });
      S.confetti(['#33007b', '#8a8d8f', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
