/* Loyola Chicago's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, water, up, loom, wolf, orb, line, chant } = K;
  K.college('2350', {
    glow: '#8a1538', eyebrow: 'Lakeside howl', icon: 'wolf', neon: ['#ffd28a', 'candle'],
    // Madonna della Strada's curved white chapel on Lake Michigan, and Mundelein's stepped tower.
    town: ['#1a0810', '#ffe0a8', () => hall(20, 170, 490, { c: '#e6e0d0', d: '#b8b2a0', t: '#fff', rt: 'flat', fl: 1, n: 6, win: 'r' }) + P('M170 600V490Q230 490 236 600Z', '#dcd6c8') + R(44, 340, 34, 260, '#e6e0d0') + R(66, 340, 12, 260, '#b8b2a0') + line('M61 340V306M50 318H72', '#e6e0d0', 5) + R(760, 360, 120, 240, '#d0c8b4') + R(784, 310, 72, 52, '#d0c8b4') + R(740, 440, 160, 160, '#c0b8a4') + row(7, 750, 21, (x) => R(x, 372 + (x < 764 || x > 878 ? 76 : 0), 8, 220, LIT, 'opacity=".7"')), false],
    scene(S) {
      // A grey wolf in a maroon and gold scarf, out on the breakwater, singing at the ice.
      S.wash('#ffb81c', 0.9);
      orb(S, 480, 380, 130, '#ffe9b8');
      loom(S, (a) => wolf(a, { f: '#a8a29a', fd: '#6e6862', m: '#fbf6ec', k: '#2e2826', iris: '#ffb81c' }), { scale: 0.44 });
      up(S, `${P('M330 560Q480 520 630 560L640 620H320Z', '#8a1538')}${row(6, 344, 52, (x) => P(`M${x} 556Q${x + 10} 540 ${x + 22} 546L${x + 26} 620H${x + 2}Z`, '#ffb81c'))}${P('M590 560L640 556L668 640H610Z', '#8a1538')}`, true, 200);
      water(S, '#3a6a8a', 26);
      S.fall('snowflake', 14, 12, 26);
      chant(S, ['A-WOOO!', 'RAMBLERS'], { y: 42, size: 74, colors: ['#ffd28a', '#fff'], step: 13 });
      S.confetti(['#8a1538', '#ffb81c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
