/* Omaha's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, hall, tower, portico, up, gallop, beast, smoke, chant, burst } = K;
  K.college('2437', {
    glow: '#a8101f', eyebrow: 'Maverick', icon: 'ox', neon: ['#ffb0b0', 'bridle'],
    // The Henningson Campanile, and the Arts and Sciences cupola on Dodge Street.
    town: ['#16060a', '#ffe0a8', () => tower(50, 44, 300, { c: '#a8523a', d: '#7c3826', t: '#e6d8b8', r: '#4a5060', bel: 2, bh: 80, win: 'a', clk: 1, slits: 3, top: 'pyr', th: 40 }) + hall(110, 200, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 7, gap: [176, 244] }) + portico(178, 64, 500, { cols: 4, h: 24 }) + tower(194, 32, 440, { c: '#f6f0e2', d: '#cfc8b4', bel: 2, top: 'dome', th: 22 }) + hall(760, 200, 510, { c: '#a8523a', rt: 'flat', fl: 2, n: 7 }), false],
    scene(S) {
      // A maverick is a steer with no brand on it. Nobody has got close enough to try.
      S.wash('#d71920', 1.3);
      up(S, `${[300, 430, 560, 690].map((x) => R(x - 7, 430, 14, 170, '#8a5632')).join('')}${[450, 500, 550].map((y) => R(280, y, 430, 14, '#a86f3c')).join('')}`, false, 220);
      gallop(S, (k) => beast(k, { kind: 'bull', f: '#15151c', fd: '#08080c', hi: '#4a4a58', eye: '#ff3a3a' }), { w: 430, y: 350, dust: '#e8b0a0', t: 0.38 });
      [22, 70].forEach((a) => burst(S, 480, 480, ['#a86f3c', '#8a5632', '#e3bd86'], a, 22, 320));
      smoke(S, ['#f0d0c8'], 8);
      chant(S, ['GO', 'MAVS!'], { y: 38, size: 94, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#d71920', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
