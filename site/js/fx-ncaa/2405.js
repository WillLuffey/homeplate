/* Monmouth's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, water, swoop, chant } = K;
  K.college('2405', {
    glow: '#0a1f5a', eyebrow: 'Shadow over the Shore', icon: 'hawk', neon: ['#9fc0ff', 'gull'],
    // Wilson Hall, the limestone mansion with 130 rooms that played Daddy Warbucks' house, a mile from the beach.
    town: ['#040c24', '#ffe0a8', () => {
      const o = { c: '#e6dcc4', d: '#b4a888', t: '#fff', r: '#5c6676' };
      return hall(20, 300, 490, { ...o, rt: 'flat', win: 'a', fl: 2, n: 11, gap: [120, 220] }) + R(118, 460, 104, 140, '#f3ead6') + row(4, 128, 24, (x) => R(x, 474, 9, 126, '#fff') + R(x + 9, 474, 3, 126, o.d)) + R(112, 452, 116, 12, '#fff') + row(20, 24, 15, (x) => R(x, 478, 7, 12, '#fff')) + R(20, 476, 300, 4, '#fff') + P('M700 600L720 566H980V600Z', '#8a7448') + row(5, 740, 52, (x) => R(x, 540, 30, 28, '#e9eef5') + P(`M${x - 4} 540L${x + 15} 522L${x + 34} 540Z`, '#3a6ab0'));
    }, false],
    scene(S) {
      // The gulls on the boardwalk all leave at once. Smart gulls.
      S.wash('#1a3a9a', 1.3);
      K.flock(S, '#fff', '#c9d2de', 12, { y: 250, spread: 220 });
      swoop(S, { c1: '#2a3a6a', c2: '#16224a', fe: '#1f2f5c', ed: '#0a1230', tip: '#060c22', arm: '#16224a', armHi: '#7f98d8', tail: '#c9ced8', tailHi: '#fff', band: '#0a1f5a' }, { w: 600, y: 292 });
      water(S, '#1a3a7a', 50);
      chant(S, ['FLY', 'HAWKS!'], { y: 38, size: 92, colors: ['#9fc0ff', '#fff'], step: 12 });
      S.confetti(['#051844', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
