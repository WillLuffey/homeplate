/* Creighton's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { row, hall, tower, swoop, line, chant } = K;
  K.college('156', {
    glow: '#005ca9', eyebrow: 'Jays fly', icon: 'bird', neon: ['#9fd4ff', 'wheat'],
    // St. John's spires on the hill, and the bridge that wanders over the Missouri.
    town: ['#061a30', '#ffe0a8', () => {
      const o = { c: '#c0b8a4', d: '#8a8370', t: '#dcd4c0', r: '#4a5a6a' };
      return hall(40, 160, 510, { ...o, rt: 'gable', rh: 60, win: 'l', fl: 1, n: 5 }) + tower(50, 44, 400, { ...o, bel: 2, win: 'l', top: 'spire', th: 110 }) + tower(150, 44, 400, { ...o, bel: 2, win: 'l', top: 'spire', th: 130 }) + [660, 860].map((x) => line(`M${x} 600L${x + 20} 330L${x + 40} 600`, '#e9eef5', 7)).join('') + row(6, 0, 1, (_, i) => line(`M680 ${344 + i * 14}L${590 + i * 14} 560M680 ${344 + i * 14}L${780 - i * 14} 560M880 ${344 + i * 14}L${784 + i * 14} 560M880 ${344 + i * 14}L${980 - i * 14} 560`, '#9fb8d0', 2)) + line('M580 560Q700 540 780 562T980 556', '#e9eef5', 9);
    }, false],
    scene(S) {
      // A blue jay the size of a small car, screaming, with the whole family coming in behind.
      S.wash('#005ca9', 1.4);
      K.flock(S, '#1f6ab8', '#5aa8f0', 14, { y: 40, spread: 420 });
      swoop(S, { fe: '#4a9ae8', ed: '#0a3a78', tip: '#fff', c1: '#2f80d0', c2: '#1a5aa4', arm: '#0f4a90', armHi: '#4a9ae8', bars: 4, tail: '#2f80d0', tailHi: '#e9f4ff', band: '#0a2a5a', chest: '#e9eef5', side: '#a8c0dc', streak: '#7d9ac0', hd: '#2f80d0', hdEdge: '#0a3a78', brow: '#0a2a5a', bib: '#fff', iris: '#1a1208', cere: '#2a2e38', crest: '#2f80d0' }, { w: 540 });
      chant(S, ['GO', 'JAYS!'], { y: 38, size: 94, colors: ['#9fd4ff', '#fff'], step: 12 });
      S.confetti(['#005ca9', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
