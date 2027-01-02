/* Iona's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, gallop, hound, line, chant, far } = K;
  K.college('314', {
    glow: '#7a1a34', eyebrow: 'Wolves beware', icon: 'dog-face', neon: ['#ffd8a0', 'harp'],
    // McSpedon Hall's brick front and white cupola on North Avenue in New Rochelle.
    town: ['#16060c', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#4a5060' };
      return hall(20, 280, 490, { ...o, rt: 'hip', rh: 32, fl: 3, n: 10, gap: [120, 200] }) + portico(122, 76, 478, { cols: 4, h: 28 }) + tower(144, 32, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 30 }) + hall(740, 220, 510, { ...o, rt: 'gable', rh: 44, win: 'l', fl: 1, n: 7 }) + R(920, 400, 30, 110, '#9a9488') + P('M916 400L935 350L954 400Z', '#4a5060');
    }, false],
    scene(S) {
      // Irish wolfhounds: the tallest dogs there are, bred to chase wolves off an island. The island has no wolves now.
      S.wash('#a02040', 1.2);
      far(S, P('M-20 600V520Q140 470 300 510Q480 450 680 500Q840 470 980 510V600Z', '#1f5a3a') + P('M-20 600V550Q240 510 500 544T980 540V600Z', '#2a7a4a'));
      const shag = (c) => row(9, 96, 20, (x, i) => line(`M${x} ${150 + (i % 2) * 8}l-7 22`, c, 6)) + line('M330 72L322 92M344 78L340 98M300 60L288 74', c, 6);
      gallop(S, (k, i) => { const f = ['#8f94a0', '#b8a890'][i % 2], fd = ['#5c616e', '#85765e'][i % 2]; return hound(k, { f, fd, hi: '#dfe2ea', collar: '#6f2c3e' }) + shag(fd); }, { w: 430, y: 342, count: 2, gap: 420, t: 0.44, dust: '#b8e0b0' });
      chant(S, ['GO', 'GAELS!'], { y: 38, size: 94, colors: ['#ffd8a0', '#fff'], step: 12 });
      S.confetti(['#6f2c3e', '#f0ab00', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
