/* Lindenwood's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, trees, cat, hall, tower, loom, chant } = K;
  K.college('2815', {
    glow: '#6a5210', eyebrow: 'Under the lindens', icon: 'herb', neon: ['#ffe08a', 'crown'],
    // Sibley Hall's white-columned porch in St. Charles, and the linden trees the campus is named for.
    town: ['#100c04', '#ffe0a8', (S) => hall(20, 290, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'mansard', rh: 36, fl: 3, n: 11, gap: [110, 222] }) + R(106, 500, 120, 100, '#7c3826') + row(5, 112, 24, (x) => R(x, 470, 10, 130, '#fff')) + R(100, 460, 132, 12, '#fff') + R(100, 530, 132, 7, '#fff') + tower(146, 40, 410, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, top: 'dome', th: 30 }) + trees(S, [[730, 66], [830, 76], [930, 66]], '#2a4a24'), false],
    scene(S) {
      // Lewis and Clark left from this town to see what was out there. The lion stayed. It was already here.
      S.wash('#b8901a', 1.2);
      loom(S, (a) => cat(a, { st: '', f: ['#9a6a1a', '#dba03a', '#f5cf7a'], ear: '#9a6a1a', br: '#e8b454', sh: '#9a6a1a', ch: '#fff6e2', lidc: '#dba03a', iris: ['#fff6c0', '#ffc23a', '#7a4a0a'], mane: '#1a1a20', maneD: '#3a3420' }), { scale: 0.39, y: 382 });
      S.fall('leaf-fluttering-in-wind', 16, 18, 36);
      chant(S, ['GO', 'LIONS!'], { y: 38, size: 96, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#b5a36a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
