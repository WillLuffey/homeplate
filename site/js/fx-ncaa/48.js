/* Delaware's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { feather, R, trees, hall, portico, dome, drift, rooster, act, svg, chant, burst } = K;
  K.college('48', {
    glow: '#00539f', eyebrow: 'Blue Hens, attack', icon: 'rooster', neon: ['#ffe14d', 'tricorn'],
    // Memorial Hall's columns at the centre of the Green, with the elms in two long rows.
    town: ['#061a33', '#ffe0a8', (S) => hall(20, 260, 500, { c: '#a04a32', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 10, gap: [98, 202], win: 'a' }) + portico(102, 96, 480, { cols: 6, h: 32 }) + R(128, 432, 44, 20, '#f6f0e2') + dome(150, 432, 20, { c: '#8fb0a8', t: '#f6f0e2', drum: 12 }) + trees(S, [[300, 54], [350, 46], [650, 50], [700, 62]], '#1a4a3a') + hall(740, 210, 510, { c: '#a04a32', t: '#f6f0e2', rt: 'hip', rh: 30, fl: 2, n: 8 }), false],
    scene(S) {
      // The gamest bird of the Revolution: blue from comb to spur, and it never once backed up.
      S.wash('#00539f', 1.5);
      const lunge = [[0, 340, 700], [10, 340, 700], [18, 340, 300], [22, 340, 322], [34, 340, 322], [38, 300, 300, -12], [42, 400, 250, 14], [47, 400, 322, 4], [60, 380, 322], [64, 340, 300, -12], [68, 440, 250, 14], [73, 420, 322, 4], [88, 340, 322], [100, 340, 700]];
      act(S, svg(rooster({ f: '#1f5fb0', fd: '#0a2f66', hack: '#7fb8f0', hi: '#4a90e0', tail: ['#0a1f44', '#00539f', '#3a86d8'], leg: '#ffd200' }), 300, 300), 272, 272, lunge, { origin: '50% 90%' });
      [42, 68].forEach((a) => burst(S, 560, 570, ['#ffd200', '#c9ced8', '#8a7a5a'], a, 14, 200));
      drift(S, feather(15, 2, 0, 46, 9, '#5aa0e8', '#1f5fb0', 0, ''), 30, 52, 16, { lo: 16, hi: 30 });
      chant(S, ['FIGHTIN’', 'BLUE', 'HENS'], { y: 42, size: 68, colors: ['#ffe14d', '#fff', '#fff'], step: 9 });
      S.confetti(['#00539f', '#ffd200', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
