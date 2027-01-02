/* Murray State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, portico, up, gallop, horse, line, dot, chant, text } = K;
  K.college('93', {
    glow: '#002144', eyebrow: 'Racer One', icon: 'horse', neon: ['#ffd24d', 'bridle'],
    // Lovett Auditorium and the twelve-storey Waterfield corner of the Quad, under the Shoe Tree.
    town: ['#04101e', '#ffe0a8', () => hall(20, 250, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 9, gap: [98, 192] }) + portico(102, 86, 486, { cols: 6, h: 30 }) + P('M780 600L792 440L760 400L770 394L796 424L800 360H812L816 420L846 390L854 398L822 444L834 600Z', '#5a3a22') + [[770, 380, 40], [812, 344, 46], [856, 376, 42]].map(([x, y, r]) => dot(x, y, r, '#1f4a34')).join('') + [[784, 480], [796, 520], [810, 470], [806, 550], [820, 510]].map(([x, y]) => P(`M${x} ${y}h10v8h10v7h-20Z`, '#ffd24d')).join(''), false],
    scene(S) {
      // After every score a live thoroughbred runs a lap of the track. She has never been caught.
      S.wash('#ecac00', 1);
      up(S, P('M-500 600V576H1460V640H-500Z', '#a8583a') + row(5, 0, 1, (_, i) => line(`M-500 ${582 + i * 5}H1460`, '#fff', 1)), false, 100);
      gallop(S, (k) => horse(k, { f: '#7a4526', fd: '#532c17', hi: '#b87848', mane: '#15100c', tack: '#ecac00' }) + P('M126 82Q170 74 210 82L206 118Q166 126 130 116Z', '#002144') + text(168, 110, 26, '#ecac00', '1'), { w: 450, y: 334, t: 0.32, dust: '#e8b090' });
      chant(S, ['GO', 'RACERS!'], { y: 38, size: 90, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#002144', '#ecac00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
