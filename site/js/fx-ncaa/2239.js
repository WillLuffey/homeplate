/* Cal State Fullerton's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, ground, up, puffs, W, H, dot, act, chant } = K;
  K.college('2239', {
    glow: '#00274c', eyebrow: 'The Elephant Race', icon: 'elephant', neon: ['#ffc08a', 'citrus'],
    // Pollak Library's honeycomb front, and the orange groves the campus was cut from.
    town: ['#07122a', '#ffe0a8', () => R(20, 400, 190, 200, '#e6e0d0') + row(8, 30, 22, (x) => row(6, 414, 30, (y) => P(`M${x} ${y + 6}L${x + 9} ${y}L${x + 18} ${y + 6}V${y + 20}L${x + 9} ${y + 26}L${x} ${y + 20}Z`, LIT))) + hall(220, 90, 520, { c: '#c9bfa8', rt: 'flat', fl: 2, n: 3 }) + [[700, 50], [780, 60], [860, 54], [930, 60]].map(([x, r]) => R(x - 5, 560, 10, 40, '#5a3a20') + `<g fill="#1f5a2c">${dot(x, 590 - r, r, '#1f5a2c')}${dot(x - r * 0.6, 594 - r * 0.7, r * 0.7, '#1f5a2c')}${dot(x + r * 0.6, 594 - r * 0.7, r * 0.7, '#1f5a2c')}</g>` + row(5, 0, 1, (_, i) => dot(x - r * 0.6 + ((i * 37) % (r * 1.2)), 560 - r + ((i * 23) % 40), 7, '#ff8a1f'))).join(''), false],
    scene(S) {
      // In 1962 this school held an elephant race and ten thousand people came. Consider it reinstated.
      S.wash('#ff7900', 1.1);
      up(S, ground(580, '#a87444', '#e8c898'), false);
      [[0, 240, 380], [1, 200, 420], [2, 170, 446]].forEach(([i, w, y]) => act(S, `<div style="scale:-1 1;animation:${S.kf('0%,100%{translate:0 0;rotate:-4deg}50%{translate:0 -16px;rotate:5deg}')} ${0.5 - i * 0.05}s ease-in-out infinite"><img src="${S.src('elephant')}" width="${w}" height="${w}" alt=""></div>`, w, w, [[0, -320 - i * 120, y], [5, -320 - i * 120, y], [30 + i * 3, 300 - i * 60, y], [52, 420 + i * 90, y], [78 + i * 4, 1200, y], [100, 1200, y]]));
      puffs(S, '#e0b890', 80, 530, 14);
      const wv = S.kf('0%,100%{rotate:-26deg}50%{rotate:26deg}');
      [90, 870].forEach((x, q) => S.svg(`<g style="transform-origin:${x}px 560px;animation:${wv} .6s ease-in-out -${q * 0.3}s infinite">${R(x - 4, 380, 8, 190, '#c9ced8')}${row(4, 0, 1, (_, r) => row(5, 0, 1, (_2, c) => R(x + 4 + c * 20, 380 + r * 20, 20, 20, (r + c) % 2 ? '#fff' : '#15151c')))}</g>`, 0, 0, W, H, '', true));
      S.rise('tangerine', 10, 26, 44);
      chant(S, ['GO', 'TITANS!'], { y: 38, size: 90, colors: ['#ffc08a', '#fff'], step: 12 });
      S.confetti(['#00274c', '#ff7900', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
