/* New Hampshire's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, arch, row, cat, hall, tower, pines, loom, toss, dot, chant } = K;
  K.college('160', {
    glow: '#1a4a9a', eyebrow: 'Throw the fish', icon: 'black-cat', neon: ['#8fb8ff', 'fishy'],
    // Thompson Hall, its square clock tower and arched porch in warm granite, and white pines all round Durham.
    town: ['#06122a', '#ffe0a8', () => {
      const o = { c: '#a8897a', d: '#7a5f52', t: '#d8c3a0', r: '#4a3436' };
      return hall(20, 250, 490, { ...o, rt: 'hip', rh: 50, win: 'a', fl: 2, n: 8 }) + tower(60, 64, 340, { ...o, bel: 3, win: 'a', clk: 1, top: 'pyr', th: 64, slits: 1 }) + arch(160, 530, 60, 70, '#2a1c1c') + hall(760, 200, 520, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 24, fl: 2, n: 7 }) + pines([[310, 180], [690, 200], [730, 240]], '#12302a');
    }, false],
    scene(S) {
      // One goal in, somebody throws a fish on the ice. Nobody remembers why. The wildcat is not complaining.
      S.wash('#1a5ac0', 1.2);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#5a4a3a', '#a08a70', '#d8c4a4'], ear: '#5a4a3a', br: '#b09a80', sh: '#5a4a3a', ch: '#fff6ea', tuft: '#15151c', lidc: '#a08a70', iris: ['#e0f4ff', '#5ab0ff', '#1a4a9a'] }), { scale: 0.46 });
      const trout = `${P('M10 50Q60 4 150 14Q214 24 232 46Q210 76 150 82Q62 90 10 50Z', '#8fb0c8')}${P('M30 60Q90 88 150 82Q210 76 232 46Q140 66 30 60Z', '#eef4fa')}${P('M24 50L-30 14Q-18 50 -30 88Z', '#5f86a4')}${P('M110 16Q130 -14 160 16Z', '#5f86a4')}${dot(202, 40, 8, '#fff')}${dot(203, 40, 4, '#15151a')}${row(4, 70, 28, (x) => dot(x, 40, 5, '#4a708e'))}`;
      toss(S, trout, 240, 100, 9, { lo: 90, hi: 160, at: 8, every: 5, peak: 10 });
      chant(S, ['GO', '’CATS!'], { y: 38, size: 94, colors: ['#8fb8ff', '#fff'], step: 12 });
      S.confetti(['#041e42', '#8fb8ff', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
