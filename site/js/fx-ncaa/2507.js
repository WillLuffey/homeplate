/* Providence's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, LIT, hall, dome, gallop, hound, stride, line, dot, chant } = K;
  K.college('2507', {
    glow: '#2a2a30', eyebrow: 'Gone to the dogs', icon: 'church', neon: ['#e0e4ec', 'torch'],
    // Harkins Hall's Gothic front on Smith Hill, and the marble dome of the State House.
    town: ['#0c0c12', '#ffe0a8', () => {
      const o = { c: '#a8604a', d: '#7a4232', t: '#e6dcc4', r: '#4a5060' };
      return hall(20, 260, 490, { ...o, rt: 'battle', win: 'l', fl: 3, n: 10, gap: [108, 192] }) + R(110, 440, 80, 160, o.t) + P('M104 442L150 390L196 442Z', o.t) + row(3, 120, 22, (x) => lancet(x, 462, 15, 60, LIT)) + lancet(132, 540, 36, 60, '#2a2420') + line('M150 390V352M138 366H162', o.t, 5) + hall(720, 240, 530, { c: '#e9e6de', t: '#fff', rt: 'flat', fl: 2, n: 10 }) + dome(840, 490, 40, { c: '#f3f1ea', t: '#fff', drum: 34 });
    }, false],
    scene(S) {
      // The order's old badge was a spotted hound running with a torch. Here comes the whole kennel.
      S.wash('#c9ced8', 0.8);
      const spots = [[78, 104], [104, 124], [128, 98], [150, 120], [172, 96], [188, 130], [212, 106], [232, 140], [236, 96], [262, 118], [266, 152], [284, 94], [292, 128], [296, 62], [122, 142], [214, 158]].map(([x, y], i) => dot(x, y, 4.5 + (i % 3) * 2, '#15171d')).join('');
      gallop(S, (k, i) => hound(k, 'dalmatian', { f: '#f6f6f8', fd: '#bfc4ce', hi: '#fff', ear: '#15171d', collar: '#c8a03a', marks: spots, carry: i === 0 ? line('M34 34L88 18', '#a86f3c', 9) + P('M84 26Q72 2 88 -26Q94 -12 102 -16Q104 -36 118 -44Q122 -20 114 4Q106 26 84 26Z', '#ff8a1f') + P('M90 20Q84 4 96 -10Q108 4 104 18Z', '#ffe14d') : '' }), { w: 350, y: 388, count: 3, gap: 290, t: 0.36, gait: stride, dust: '#c9ced8' });
      chant(S, ['GO', 'FRIARS!'], { y: 38, size: 92, colors: ['#c9ced8', '#fff'], step: 12 });
      S.confetti(['#111', '#fff', '#8d98ad'], 16);
    },
  });
})(window.HP.fxKit);
