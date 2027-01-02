/* Coppin State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, n, LIT, hall, tower, swoop, chant } = K;
  K.college('2154', {
    glow: '#1a2a8a', eyebrow: 'Eagle country', icon: 'eagle', neon: ['#ffe08a', 'lighthouse'],
    // The Bromo Seltzer tower's crown and clock, and the West Baltimore skyline.
    town: ['#070c26', '#ffe0a8', () => tower(70, 60, 290, { c: '#d8c8a8', d: '#a8987a', t: '#f3ead6', clk: 1, top: 'crown', slits: 3, win: 'r' }) + hall(150, 120, 510, { c: '#a8523a', rt: 'flat', fl: 2, n: 5 }) + [[700, 60, 400], [768, 50, 340], [826, 64, 420], [898, 50, 370]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3560') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 12, 8, 570 - y, LIT, 'opacity=".45"'))).join(''), false],
    scene(S) {
      // It circles the tower once to see who is watching. Then it lands on the whole city.
      S.wash('#2a3ab0', 1.2); S.spots('#ffe08a', 3);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', fe: '#2a3aa0', ed: '#141c5a', tip: '#0c1240', c1: '#3a4ac0', c2: '#232f88', arm: '#1a2570', armHi: '#6a7ae8', tail: '#ffd204', tailHi: '#ffe98a', band: '#1a2570' }, { w: 560, y: 320 });
      S.fall('feather', 8, 16, 30);
      chant(S, ['GO', 'EAGLES!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#2e3192', '#ffd204', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
