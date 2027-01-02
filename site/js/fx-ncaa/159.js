/* Dartmouth's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, up, blaze, embers, line, dot, chant, far } = K;
  K.college('159', {
    glow: '#00693e', eyebrow: 'Dartmouth Night', icon: 'fire', neon: ['#a0ffd0', 'pine'],
    // Baker Tower's white steeple across the Green, with the New Hampshire hills behind.
    town: ['#041a10', '#ffe0a8', () => hall(20, 260, 510, { c: '#a04a32', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 10 }) + R(118, 420, 64, 180, '#a04a32') + tower(128, 44, 380, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#5f9a8c', clk: 1, bel: 3, top: 'spire', th: 100 }) + hall(720, 240, 510, { c: '#f3ead6', d: '#c9c0a8', t: '#fff', r: '#2f4a3a', rt: 'gable', rh: 50, fl: 2, n: 8 }), false],
    scene(S) {
      // The freshmen build it six storeys high. Then somebody hands them a torch.
      far(S, P('M-20 600V500Q160 420 340 480Q500 410 680 470Q840 420 980 480V600Z', '#143a2c'));
      S.wash('#ff7a1f', 1.2);
      up(S, `${row(8, 0, 1, (_, i) => R(396 + i * 5, 584 - i * 25, 168 - i * 10, 13, i % 2 ? '#8a5a34' : '#6e4426', 'rx="6"') + [0, 0.34, 0.66, 1].map((q) => dot(404 + i * 5 + q * (152 - i * 10), 580 - i * 25 - 7, 8, '#c9925a')).join(''))}${line('M400 600L446 390M560 600L514 390', '#5a3a20', 10)}`, true, 300);
      blaze(S, 480, 400, { y: 560 }); blaze(S, 480, 230, { y: 420 });
      embers(S, 480, 400, ['#ffd23f', '#ff8a1f', '#fff'], 34, 220);
      chant(S, ['GO', 'BIG', 'GREEN!'], { y: 40, size: 82, colors: ['#a0ffd0', '#fff', '#a0ffd0'], step: 9 });
      S.confetti(['#00693e', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
