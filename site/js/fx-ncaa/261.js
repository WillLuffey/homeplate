/* Vermont's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, cat, hall, tower, loom, chant, far } = K;
  K.college('261', {
    glow: '#1a5a34', eyebrow: 'Peak foliage', icon: 'maple-leaf', neon: ['#8fe0b0', 'spruce'],
    // Old Mill's belfry and Ira Allen Chapel's tall campanile on the green, with Camel's Hump behind.
    town: ['#04140c', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#4a5060' };
      return hall(20, 200, 490, { ...o, rt: 'gable', rh: 44, win: 'a', fl: 3, n: 7 }) + tower(104, 30, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#e8b71e', bel: 2, top: 'dome', th: 28 }) + tower(232, 42, 330, { ...o, bel: 2, win: 'a', clk: 1, top: 'pyr', th: 40, slits: 2 }) + hall(760, 200, 510, { ...o, rt: 'hip', rh: 30, win: 'a', fl: 2, n: 7 }) + trees(S, [[710, 56]], '#b0562a');
    }, false],
    scene(S) {
      // For about nine days in October the mountains catch fire, and something green-eyed walks down out of them.
      S.wash('#1f8a4c', 1.3);
      far(S, P('M-20 600V500Q160 420 300 470L420 390Q450 360 490 372L540 410Q700 450 980 480V600Z', '#8a4a24') + P('M-20 600V530Q200 480 460 510T980 510V600Z', '#c8702a'));
      loom(S, (a) => cat(a, { st: '', f: ['#7a5230', '#b88a58', '#e0bc88'], ear: '#7a5230', br: '#c89a68', sh: '#7a5230', ch: '#fff6e6', lidc: '#b88a58', iris: ['#eaffd8', '#5fc060', '#1a6a34'] }), { scale: 0.46 });
      S.fall('maple-leaf', 22, 22, 46);
      chant(S, ['GO', 'CATS', 'GO!'], { y: 40, size: 86, colors: ['#8fe0b0', '#ffd87a', '#fff'], step: 10 });
      S.confetti(['#005710', '#ffb416', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
