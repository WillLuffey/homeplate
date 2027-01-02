/* Elon's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { trees, hall, tower, portico, swoop, blaze, embers, chant } = K;
  K.college('2210', {
    glow: '#7a1020', eyebrow: 'Out of the ashes', icon: 'fire', neon: ['#ffd87a', 'acorn'],
    // Alamance Building's columns behind Fonville Fountain, rebuilt after fire took the campus in 1923.
    town: ['#16060a', '#ffe0a8', (S) => hall(20, 280, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 10, gap: [112, 208] }) + portico(114, 92, 470, { cols: 6, h: 34 }) + tower(142, 36, 400, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 32 }) + hall(740, 220, 510, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 26, fl: 2, n: 8 }) + trees(S, [[700, 60]], '#1c3a2a'), false],
    scene(S) {
      // January 1923: nearly everything burned. By fall they had built it again and named the team accordingly.
      S.wash('#c8202c', 1);
      blaze(S, 480, 560, { front: false }); blaze(S, 150, 170); blaze(S, 810, 170);
      swoop(S, { hd: '#ffe08a', hdEdge: '#ff8a1f', brow: '#fff6c8', c1: '#ffb02e', c2: '#ff6a1f', fe: '#e8420f', ed: '#8a1a08', tip: '#ffd23f', arm: '#c8202c', armHi: '#fff6c8', tail: '#ffd23f', tailHi: '#fff6c8', band: '#ff6a1f', bars: 0, chest: '#ffd87a' }, { w: 640, y: 270 });
      embers(S, 480, 520, ['#ffd23f', '#ff6a1f', '#fff6c8'], 46, 460);
      chant(S, ['RISE', 'UP!'], { y: 38, size: 96, colors: ['#ffd87a', '#fff'], step: 12 });
      S.confetti(['#73000a', '#b59a57', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
