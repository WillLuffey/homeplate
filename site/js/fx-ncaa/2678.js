/* VMI's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, LIT, strikes, guns, chant, far } = K;
  K.college('2678', {
    glow: '#8a0a1a', eyebrow: 'Rah Virginia Mil', icon: 'cloud-with-lightning', neon: ['#ffe08a', 'shield'],
    // The VMI Barracks: tan gothic towers and battlements facing the Parade Ground in Lexington.
    town: ['#14060a', '#ffe0a8', () => {
      const keep = (x, w, y) => R(x, y, w, 600 - y, '#d8c49a') + row(Math.floor(w / 14), x, 14, (q) => R(q, y - 10, 9, 11, '#d8c49a'));
      return keep(20, 290, 470) + keep(126, 34, 400) + keep(184, 34, 400) + keep(150, 44, 430) + P('M152 600V530L172 500L192 530V600Z', '#2a1a14') + row(5, 32, 19, (x) => lancet(x, 490, 10, 30, LIT) + lancet(x, 542, 10, 30, LIT)) + row(4, 226, 20, (x) => lancet(x, 490, 10, 30, LIT) + lancet(x, 542, 10, 30, LIT)) + keep(16, 24, 440) + keep(292, 24, 440) + keep(760, 200, 500) + row(8, 774, 23, (x) => lancet(x, 520, 11, 36, LIT)) + keep(840, 40, 450);
    }, false],
    scene(S) {
      // Four guns named Matthew, Mark, Luke and John. They all speak at once.
      S.wash('#c0202a', 1.2);
      far(S, P('M-20 600V500Q160 420 320 460Q500 390 680 450Q840 420 980 480V600Z', '#3a2038'));
      guns(S, { c: '#c8321f', d: '#7a1a10', w: '#ffd23f', xs: [20, 700, 210, 510] });
      strikes(S, [200, 780], '#ffe08a', { at: 30, every: 26 });
      chant(S, ['GO', 'KEYDETS!'], { y: 38, size: 88, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#ae122a', '#ffd619', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
