/* Queens University's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, cat, LIT, hall, portico, loom, chant } = K;
  K.college('2511', {
    glow: '#5a1030', eyebrow: 'Crown the Queen City', icon: 'crown', neon: ['#ffd88a', 'rose'],
    // Burwell Hall's white columns on Selwyn Avenue, and the crown-topped bank tower over uptown Charlotte.
    town: ['#14060e', '#ffe0a8', () => hall(20, 260, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 34, fl: 2, n: 9, gap: [96, 196] }) + portico(98, 96, 480, { cols: 6, h: 34 }) + P('M800 600V360H810V320H822V290H868V320H880V360H890V600Z', '#c8a890') + row(6, 806, 14, (x) => R(x, 372, 6, 224, '#5a4038')) + row(7, 822, 7.6, (x, i) => R(n(x), 290 - [14, 24, 34, 42, 34, 24, 14][i], 4, 50, '#ffe8b0')) + [[730, 54, 440], [906, 54, 410]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a2434') + row(3, x + 7, 15, (q) => R(q, y + 14, 7, 590 - y, LIT, 'opacity=".4"'))).join(''), false],
    scene(S) {
      // Named for Queen Charlotte, ruled by a lion. He came for the crown and nobody stood in the way.
      S.wash('#8a1a4a', 1.3);
      loom(S, (a) => cat(a, { st: '', f: ['#9a6a1a', '#dba03a', '#f5cf7a'], ear: '#9a6a1a', br: '#e8b454', sh: '#9a6a1a', ch: '#fff6e2', lidc: '#dba03a', iris: ['#fff6c0', '#ffc23a', '#8a4a0a'], mane: '#7a1a3a', maneD: '#4a0c22' }), { scale: 0.38, y: 380 });
      S.fireworks([[120, 110, '#ffd88a', 0], [840, 120, '#ff9ac0', 0.7]]);
      chant(S, ['GO', 'ROYALS!'], { y: 38, size: 92, colors: ['#ffd88a', '#fff'], step: 12 });
      S.confetti(['#002856', '#b9975b', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
