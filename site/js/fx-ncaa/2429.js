/* Charlotte's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, tower, toss, forge, line, chant } = K;
  K.college('2429', {
    glow: '#046a38', eyebrow: 'Strike gold', icon: 'pick', neon: ['#ffd24d', 'crown'],
    // Uptown Charlotte: the crown-topped tower and its neighbours, over the campus belfry.
    town: ['#06180f', '#ffe0a8', () => [[690, 50, 420], [746, 44, 370], [796, 62, 260], [866, 46, 340], [918, 42, 400]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#2c4a5a', '#3a5a6a', '#8a7a60', '#31505e', '#274250'][i]) + row(4, x + 5, (w - 6) / 4, (a) => R(n(a), y + 12, 6, 580 - y, '#ffe0a8', 'opacity=".5"'))).join('') + row(7, 796, 9, (x, i) => R(x, 260 - [10, 22, 34, 44, 34, 22, 10][i], 6, 50, '#d8c8a0')) + hall(20, 220, 510, { rt: 'flat', fl: 2, r: '#3b4152' }) + tower(60, 46, 360, { bel: 1, top: 'pyr', r: '#1f6b45', slits: 3 }), false],
    scene(S) {
      // A miner's pick goes into the seam and nuggets fly out of it.
      S.wash('#046a38', 1.4);
      const rock = `${P('M320 600L336 500L390 440L470 426L560 442L620 500L648 600Z', '#4a4e5a')}${P('M560 442L620 500L648 600H540L520 510Z', '#33363f')}${line('M360 560L420 500L470 510L530 460M430 590L480 540L560 560L600 520', '#ffcf3a', 11)}${[[400, 540], [500, 490], [580, 580], [450, 470]].map(([x, y]) => P(`M${x} ${y - 14}l12 8l-3 14h-18l-4 -12Z`, '#ffe07a')).join('')}`;
      forge(S, { base: rock, cs: ['#ffd23f', '#ffe98a', '#f0a81e'], tool: `${P('M100 60H120V300H100Z', '#a86f3c')}${P('M-20 84Q50 20 110 24Q170 20 240 84Q170 62 110 66Q50 62 -20 84Z', '#c9ced8')}${P('M110 24Q170 20 240 84Q170 62 110 66Z', '#8d98ad')}${R(92, 30, 36, 44, '#5c667c')}` });
      toss(S, P('M30 2L54 14L50 46L22 56L4 30Z', '#ffcf3a') + P('M30 2L54 14L34 24Z', '#fff0a8'), 58, 58, 18, { lo: 18, hi: 38, at: 18, every: 3 });
      chant(S, ['NINER', 'NATION'], { y: 40, size: 82, colors: ['#ffd24d', '#fff'], step: 13 });
      S.confetti(['#046a38', '#ffd24d'], 14);
    },
  });
})(window.HP.fxKit);
