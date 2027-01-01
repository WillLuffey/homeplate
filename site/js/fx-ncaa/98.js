/* Western Kentucky's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, puffs, towels, dot, act, svg, chant } = K;
  K.college('98', {
    glow: '#b01e24', eyebrow: 'Red towels up', icon: 'racing-car', neon: ['#ffb0b8', 'lantern'],
    // Cherry Hall at the very top of the Hill, its white cupola over everything.
    town: ['#1f060a', '#ffe0a8', () => P('M-20 600V560Q70 430 190 420Q310 430 400 600Z', '#2a4a34') + `<g transform="translate(0 -176)">${hall(90, 200, 530, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 24, fl: 2, n: 8, gap: [150, 230] })}${portico(154, 72, 518, { cols: 4, h: 24 })}${tower(176, 28, 460, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#f6f0e2', bel: 2, top: 'spire', th: 44 })}</g>` + P('M-20 600V590Q80 480 190 424Q300 470 400 600Z', '#3a6a44') + P('M730 600Q740 430 850 420Q950 430 970 600Z', '#f5c542') + P('M850 420L900 360V426Z', '#d82a2a') + R(896, 340, 8, 90, '#d82a2a'), false],
    scene(S) {
      // A wall of red towels going round, and the town's own two-seater lighting its tyres underneath.
      S.wash('#b01e24', 1.3);
      towels(S, ['#e0222a', '#fff'], 9);
      const spin = S.kf('to{rotate:360deg}'), tyre = (x) => `<g style="transform-origin:${x}px 108px;animation:${spin} .35s linear infinite">${dot(x, 108, 30, '#15171d')}${dot(x, 108, 20, '#c9ced8')}${row(5, 0, 72, (a) => R(x - 3, 90, 6, 18, '#5c667c', `transform="rotate(${a} ${x} 108)"`))}</g>`;
      const car = `${P('M4 92Q0 62 40 56Q96 50 130 26Q190 6 240 30L286 54Q380 58 410 88Q416 106 396 112H20Q4 110 4 92Z', '#d81e28')}${P('M138 52Q160 24 196 24Q222 24 262 54Z', '#1a2434')}${P('M4 92Q0 110 20 112H396Q416 106 410 88Q300 104 4 92Z', '#8a0e16')}${P('M150 78H224L210 96H160Z', '#5a0a10')}${P('M372 72Q398 78 404 86L372 84Z', '#fff6c8')}${R(2, 78, 18, 12, '#ff6a6a')}${tyre(84)}${tyre(330)}`;
      act(S, svg(car, 416, 140), 440, 148, [[0, -600, 450], [6, -600, 450], [22, 260, 450], [26, 300, 452, -2], [54, 300, 452, -2], [62, 340, 448, -5], [72, 1500, 452], [100, 1500, 452]], { ease: 'ease-in' });
      puffs(S, '#e9e4e4', 90, 500, 12);
      chant(S, ['GO', 'BIG', 'RED!'], { y: 38, size: 92, colors: ['#fff', '#ffb0b8', '#fff'], step: 9 });
      S.confetti(['#b01e24', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
