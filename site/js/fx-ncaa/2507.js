/* Providence's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, LIT, hall, dome, gallop, hound, line, dot, chant } = K;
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
      const spots = [[96, 110], [130, 130], [160, 104], [196, 126], [228, 100], [254, 140], [116, 154], [280, 110], [214, 156], [320, 62], [300, 80]].map(([x, y], i) => dot(x, y, 6 + (i % 3) * 2.5, '#15171d')).join('');
      gallop(S, (k, i) => hound(k, { f: '#f6f6f8', fd: '#d0d3da', hi: '#fff', ear: '#15171d', collar: '#111' }) + spots + (i === 0 ? line('M392 82L440 50', '#a86f3c', 9) + P('M440 56Q424 30 440 4Q446 18 454 14Q456 -6 470 -14Q474 10 466 34Q458 56 440 56Z', '#ff8a1f') + P('M444 50Q436 34 448 20Q460 34 456 48Z', '#ffe14d') : ''), { w: 350, y: 388, count: 3, gap: 290, t: 0.36, dust: '#c9ced8' });
      chant(S, ['GO', 'FRIARS!'], { y: 38, size: 92, colors: ['#c9ced8', '#fff'], step: 12 });
      S.confetti(['#111', '#fff', '#8d98ad'], 16);
    },
  });
})(window.HP.fxKit);
