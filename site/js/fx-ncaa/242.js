/* Rice's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, trees, n, drift, swoop, orb, eyesUp, line, chant } = K;
  K.college('242', {
    glow: '#1f4a9a', eyebrow: 'The owls of Athena', icon: 'owl', neon: ['#bcd0ff', 'atom'],
    // Lovett Hall and its Sallyport, in banded brick and marble.
    town: ['#081230', '#ffe0a8', (S) => {
      const c = '#d8a888', l = '#f0e0c8', r = '#a8482f';
      return R(10, 470, 300, 130, c) + row(5, 0, 1, (_, i) => R(10, 484 + i * 24, 300, 4, l)) + R(4, 462, 312, 10, l) + P('M0 462L20 440H300L320 462Z', r) + R(118, 430, 84, 170, l) + arch(132, 490, 56, 110, '#2a1c2a') + row(4, 122, 20, (x) => arch(x, 442, 14, 28, '#3a5a9a')) + [[30], [70], [214], [254]].map(([x]) => row(1, x, 0, () => arch(x, 500, 26, 54, l) + arch(x + 4, 505, 18, 48, '#ffe0a8'))).join('') + row(12, 14, 25, (x) => (x > 106 && x < 196 ? '' : arch(x, 570, 16, 30, '#3a2a3a'))) + [[700, 40, 400], [746, 50, 340], [802, 44, 300], [852, 46, 370], [904, 50, 330]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2c3c6a') + row(3, x + 6, (w - 6) / 3, (a) => R(n(a), y + 10, 6, 580 - y, '#ffe0a8', 'opacity=".4"'))).join('') + trees(S, [[350, 40], [650, 44]], '#1a3a2c');
    }, false],
    scene(S) {
      // Three silver owls off an old Greek coin, the biggest of them wide awake, in front of a full moon.
      orb(S, 480, 420, 220, '#dfe9ff'); S.wash('#1f4a9a', 1.7);
      swoop(S, { owl: true, hd: '#8d98b4', hdEdge: '#1c2440', bib: '#e6ecf8', iris: '#7fb0ff', c1: '#e6ecf8', c2: '#8d98b4', fe: '#8d98b4', ed: '#1c2440', tip: '#55607e', arm: '#55607e', armHi: '#e6ecf8', tail: '#8d98b4', tailHi: '#e6ecf8', band: '#55607e', chest: '#e6ecf8', side: '#8d98b4', streak: '#55607e' }, { w: 640, y: 268 });
      eyesUp(S, '#9fc0ff', [[270, 470, 15], [690, 470, 15], [230, 560, 11], [730, 560, 11]], false);
      drift(S, line('M12 70V20', '#55607e', 2) + P('M12 2Q24 22 12 56Q0 22 12 2Z', '#c9d4ea'), 24, 72, 16, { lo: 10, hi: 18 });
      chant(S, ['HOO', 'HOO', 'RICE!'], { y: 40, size: 80, colors: ['#bcd0ff', '#bcd0ff', '#fff'], step: 10 });
      S.confetti(['#00205b', '#c1c6c8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
