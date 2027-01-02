/* Jacksonville's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, water, leap, orb, finned, line, chant } = K;
  K.college('294', {
    glow: '#0a5a4a', eyebrow: 'Fins up', icon: 'spouting-whale', neon: ['#ffe08a', 'surf'],
    // Jacksonville's blue Main Street lift bridge, and the Wells Fargo Center on its flared foot by the St. Johns.
    town: ['#041a18', '#ffe0a8', () => P('M40 600L70 540V360H140V540L170 600Z', '#8d98ad') + row(4, 78, 15, (x) => R(x, 372, 7, 166, '#3a4860')) + [[10, 34, 470], [180, 50, 420], [240, 40, 480]].map(([x, w, y]) => R(x, y, w, 600 - y, '#26404a') + row(3, x + 6, w / 3.3, (q) => R(n(q), y + 12, 6, 580 - y, LIT, 'opacity=".4"'))).join('') + [700, 880].map((x) => R(x, 330, 12, 270, '#2a8ae0') + R(x + 28, 330, 12, 270, '#2a8ae0') + row(6, 340, 42, (y) => line(`M${x + 6} ${y}L${x + 34} ${y + 42}M${x + 34} ${y}L${x + 6} ${y + 42}`, '#2a8ae0', 4)) + R(x - 4, 322, 48, 12, '#5ab0ff')).join('') + R(640, 530, 340, 10, '#2a8ae0') + row(8, 640, 42, (x) => line(`M${x} 530L${x + 21} 492L${x + 42} 530M${x + 21} 492H${x + 63}`, '#2a8ae0', 4)), false],
    scene(S) {
      // The St. Johns runs north, which is backwards, and the dolphins run it both ways at full speed.
      S.wash('#0a9a7a', 1.3);
      orb(S, 480, 430, 110, '#fff0c0', { halo: 0.4 });
      leap(S, finned({ f: '#3f7f9c' }), 300, 160, { size: 260, count: 3, c: '#c8fff0', y: 560, reach: 200, hops: 2 });
      water(S, '#0f7a6a', 54);
      chant(S, ['GO', 'PHINS!'], { y: 38, size: 94, colors: ['#ffe08a', '#8fffe0'], step: 12 });
      S.confetti(['#004e42', '#c19d3d', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
