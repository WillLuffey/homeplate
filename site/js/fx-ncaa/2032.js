/* Arkansas State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, gallop, orb, eyesUp, hound, stride, line, chant, text } = K;
  K.college('2032', {
    glow: '#cc092f', eyebrow: 'Wolves up', icon: 'wolf', neon: ['#ff8a9a', 'wheat'],
    // The Dean B. Ellis Library tower, ten storeys over rice country, and the brick arch out front.
    town: ['#1f060c', '#ffe0a8', () => hall(20, 250, 540, { c: '#b88a6a', rt: 'flat', fl: 1, n: 10 }) + R(100, 300, 90, 300, '#c9a080') + R(172, 300, 18, 300, '#9a7454') + row(5, 108, 13, (x) => R(x, 314, 7, 220, '#3a2a30')) + R(94, 290, 102, 12, '#e6d8b8') + R(140, 270, 6, 20, '#8d98ad') + P('M740 600V500H770V600ZM860 600V500H890V600Z', '#a04a32') + P('M730 500Q815 400 900 500H876Q815 436 754 500Z', '#c98a5a') + text(815, 490, 20, '#ffe0a8', 'A-STATE') + row(30, 660, 10, (x) => line(`M${x} 600Q${x + 3} 580 ${x + 6} 574`, '#d8b04a', 3)), false],
    scene(S) {
      // Blood moon over the rice fields, and the whole pack is running.
      orb(S, 480, 400, 180, '#ff5a4a'); S.wash('#cc092f', 1.1);
      const pelts = [{ f: '#a8452a', fd: '#6e2816', hi: '#5a2012' }, { f: '#8a3a24', fd: '#571f10', hi: '#451a0e' }, { f: '#c05a36', fd: '#80341c', hi: '#6e2c18' }];
      gallop(S, (k, i) => hound(k, 'wolf', { ...pelts[i % 3], ear: '#4a1a0e', mask: '#f6e2cc', chest: '#f6e2cc', sock: '#e8c4a4', tip: '#2a100a', eye: '#ffd23f' }), { w: 250, y: 430, count: 4, gap: 230, t: 0.34, gait: stride, dust: '#e0a080' });
      eyesUp(S, '#ffd23f', [[250, 400, 14], [690, 410, 15], [360, 386, 10], [590, 384, 11]]);
      chant(S, ['WOLVES', 'UP!'], { y: 38, size: 90, colors: ['#ff8a9a', '#fff'], step: 12 });
      S.confetti(['#cc092f', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
