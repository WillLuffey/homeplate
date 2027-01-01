/* Air Force's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, peaks, swoop, flyover, chant } = K;
  K.college('2005', {
    glow: '#1f4fa8', eyebrow: 'Falcons, take flight', icon: 'falcon', neon: ['#a8ccff', 'jet'],
    // The Cadet Chapel's seventeen aluminium spires below the Rampart Range.
    town: ['#07122a', '#ffe0a8', () => peaks([[120, 400, 1.3], [700, 380, 1.3], [900, 420]], '#3a4f74', '#283a5a', 0.3) + row(13, 14, 21, (x, i) => P(`M${x} 600L${x + 2} 470L${x + 11} ${360 + (i % 2) * 6}L${x + 20} 470L${x + 22} 600Z`, '#dfe7f2') + P(`M${x + 11} ${360 + (i % 2) * 6}L${x + 20} 470L${x + 22} 600H${x + 11}Z`, '#93a4c0') + P(`M${x + 2} 470L${x + 11} 520L${x + 20} 470L${x + 11} 440Z`, '#5f8ad0', 'opacity=".55"')) + R(0, 590, 300, 10, '#8d98ad') + R(700, 540, 260, 60, '#c9d2de') + row(12, 708, 21, (x) => R(x, 550, 12, 40, '#33507e')), false],
    scene(S) {
      // A white gyrfalcon stoops past the spires as the Thunderbirds' diamond goes over.
      S.wash('#1f4fa8', 1.5);
      flyover(S, { c: '#f4f7fb', d: '#a8b4c8', trail: ['#fff', '#8fb8ff', '#ff7a7a'], count: 4, y: 250, w: 130, at: 50, dur: 32, front: false });
      swoop(S, { fe: '#f6f8fb', ed: '#7a879c', tip: '#4a566c', c1: '#e6ecf4', c2: '#c9d4e2', arm: '#e9eef5', armHi: '#fff', bars: 3, tail: '#f0f4f9', tailHi: '#fff', band: '#7a879c', chest: '#fff', side: '#dfe6f0', streak: '#7a879c', hd: '#f6f8fb', hdEdge: '#55617a', brow: '#c9d4e2', bib: '#fff', beak: '#3a4250' }, { w: 520 });
      flyover(S, { c: '#f4f7fb', d: '#a8b4c8', trail: ['#fff'], count: 2, y: 420, w: 110, at: 4, dur: 22 });
      chant(S, ['GO', 'FALCONS!'], { y: 40, size: 82, colors: ['#a8ccff', '#fff'], step: 12 });
      S.confetti(['#003594', '#fff', '#c9ced8'], 16);
    },
  });
})(window.HP.fxKit);
