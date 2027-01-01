/* Tulane's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, trees, hall, up, toss, breaker, line, dot, act, svg, chant, text, fill } = K;
  K.college('2655', {
    glow: '#1f7a5a', eyebrow: 'Roll, Wave', icon: 'water-wave', neon: ['#8fe8c0', 'horn'],
    // Gibson Hall's rough grey stone on St. Charles Avenue, and the streetcar line out front.
    town: ['#04181a', '#ffe0a8', (S) => {
      const o = { c: '#a8a498', d: '#7e7a70', t: '#c9c4b6', r: '#5a5a5e' };
      return hall(10, 280, 480, { ...o, rt: 'hip', rh: 60, win: 'a', fl: 3, n: 11, gap: [110, 190] }) + R(106, 440, 88, 160, '#b8b4a6') + P('M100 442L150 390L200 442Z', o.r) + row(3, 116, 25, (x) => arch(x, 540, 18, 60, '#2a2a2e')) + row(3, 118, 24, (x) => arch(x, 460, 14, 50, '#ffe0a8')) + trees(S, [[700, 60], [860, 80], [320, 40]], '#153a2c') + line('M600 430H980', '#5a6a7a', 3);
    }, false],
    scene(S) {
      // A green streetcar runs for it, bell going, with the wave coming up St. Charles behind.
      S.wash('#1f7a5a', 1.4);
      breaker(S, { c: '#0f6b4c', hi: '#7fe0b8' });
      const car = svg(`${line('M190 24L150 -20', '#3a4a44', 5)}${R(10, 20, 380, 130, '#2c5a3c', 'rx="10"')}${P('M0 26Q20 2 60 2H340Q380 2 400 26Z', '#a82a1e')}${R(20, 32, 360, 12, '#e8d8a0')}${row(9, 34, 38, (x) => R(x, 50, 28, 46, '#ffe9a8', 'stroke="#8a2a1e" stroke-width="4"'))}${R(10, 110, 380, 8, '#e8d8a0')}${text(200, 142, 22, '#ffe9a8', 'ST. CHARLES')}${R(40, 150, 320, 14, '#1b1f29')}${[80, 120, 280, 320].map((x) => dot(x, 166, 15, '#3a3f4e') + dot(x, 166, 6, '#8d98ad')).join('')}`, 400, 184);
      act(S, car, 360, 166, [[0, -700, 424], [3, -700, 424], [12, -240, 424], [46, 620, 420], [62, 1300, 424], [100, 1300, 424]]);
      toss(S, `<circle cx="40" cy="40" r="32" fill="none" stroke="#c9a8ff" stroke-width="9" stroke-dasharray="1 13" stroke-linecap="round"/><circle cx="48" cy="46" r="32" fill="none" stroke="#ffd23f" stroke-width="9" stroke-dasharray="1 13" stroke-linecap="round"/>`, 84, 84, 14, { lo: 40, hi: 66, at: 30, every: 4 });
      chant(S, ['ROLL', 'WAVE!'], { y: 38, size: 92, colors: ['#8fe8c0', '#fff'], step: 12 });
      S.confetti(['#006747', '#418fde', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
