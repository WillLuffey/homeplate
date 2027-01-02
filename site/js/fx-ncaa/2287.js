/* Illinois State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, up, swoop, line, chant } = K;
  K.college('2287', {
    glow: '#ce1126', eyebrow: 'Back the birds', icon: 'cardinal', neon: ['#ffe08a', 'corn'],
    // Cook Hall, the red stone castle on the Quad, and Watterson Towers, twenty-eight floors each.
    town: ['#17060a', '#ffe0a8', () => {
      const o = { c: '#b0523e', d: '#84362a', t: '#d8a890', r: '#5a3a3a' };
      return hall(20, 190, 500, { ...o, rt: 'battle', win: 'a', fl: 2, n: 7 }) + tower(24, 50, 420, { ...o, bel: 2, top: 'crown', win: 'a', slits: 1 }) + tower(154, 50, 390, { ...o, bel: 2, top: 'crown', win: 'a', slits: 1 }) + [[780, 260], [866, 270]].map(([x, y]) => R(x, y, 66, 600 - y, '#c9bfa8') + R(x + 50, y, 16, 600 - y, '#968c74') + row(5, y + 14, 66, (q) => R(x - 6, q + 50, 78, 9, '#e6dfcc')) + row(3, x + 6, 16, (q) => R(q, y + 10, 9, 590 - y, '#3a3a4a'))).join('');
    }, false],
    scene(S) {
      // The Redbird comes in low over the corn with the rest of the flock on its wing.
      S.wash('#ce1126', 1.4);
      K.flock(S, '#c8102e', '#ff4a5a', 12, { y: 60, spread: 400 });
      swoop(S, { fe: '#e0303f', ed: '#7a0a14', tip: '#4a060c', c1: '#c8102e', c2: '#9a0c20', arm: '#7a0a14', armHi: '#ff5a6a', bars: 2, tail: '#c8102e', tailHi: '#ff6a7a', band: '#7a0a14', chest: '#d82030', side: '#a80c20', streak: '#8a0a1a', hd: '#e0202f', hdEdge: '#7a0a14', brow: '#15101c', bib: '#15101c', iris: '#15100c', cere: '#ffb02e', crest: '#e0202f' }, { w: 520 });
      up(S, row(30, -10, 34, (x, i) => line(`M${x} 620V${556 - (i % 3) * 10}`, '#4a8a2a', 5) + P(`M${x} 590Q${x - 20} 572 ${x - 24} 590M${x} 582Q${x + 20} 562 ${x + 24} 582`, '#5a9a34') + P(`M${x - 4} ${560 - (i % 3) * 10}Q${x + 2} ${534 - (i % 3) * 10} ${x + 8} ${560 - (i % 3) * 10}L${x + 2} ${580 - (i % 3) * 10}Z`, '#ffd23f')), true, 120);
      chant(S, ['GO', 'YOU', 'REDBIRDS!'], { y: 42, size: 72, colors: ['#ffe08a', '#fff', '#ffe08a'], step: 9 });
      S.confetti(['#ce1126', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
