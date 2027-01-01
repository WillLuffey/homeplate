/* Arkansas's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hills, trees, hall, tower, portico, arena, gallop, beast, chant } = K;
  K.college('8', {
    glow: '#a32136', eyebrow: 'Woo Pig Sooie!', icon: 'boar', neon: ['#ff5a6e', 'peaks'],
    // Old Main's two brick towers, which were built to different heights, and the Ozarks behind.
    town: ['#2a0a10', '#ffe0a8', (S) => {
      const o = { c: '#9c4a34', d: '#74321f', t: '#d9c3a0', r: '#4a3436' };
      return hills([[60, 500], [200, 440], [380, 500], [560, 450], [760, 490], [930, 430]], '#1c3a30') + hall(30, 250, 490, { ...o, rt: 'mansard', rh: 34, fl: 2, win: 'a', dorm: 5 })
        + tower(46, 46, 330, { ...o, bel: 2, clk: 1, top: 'spire', th: 74, slits: 1 }) + tower(206, 40, 380, { ...o, bel: 2, top: 'spire', th: 54, slits: 1 }) + portico(120, 62, 520, { c: '#d9c3a0', d: '#74321f', cols: 4, h: 18 })
        + trees(S, [[14, 22], [300, 26]], '#173826') + arena(690, 250, 500, { c: '#7a1626', t: '#f0e6dc', name: 'RAZORBACKS', size: 24 });
    }, false],
    scene(S) {
      // A sounder of red boars, bristles up, at a dead run through the dust.
      S.wash('#a32136', 1.1);
      gallop(S, (k) => beast(k, { kind: 'boar', f: '#a32136', fd: '#5e0f1c', hi: '#e0566c' }), { w: 340, y: 380, count: 3, gap: 300, t: 0.4, dust: '#c98a6a' });
      chant(S, ['WOOO', 'PIG', 'SOOIE!'], { y: 40, size: 82, colors: ['#fff', '#ff5a6e', '#fff'], step: 13 });
      S.confetti(['#a32136', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
