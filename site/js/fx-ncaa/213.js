/* Penn State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { lights, hills, cat, hall, tower, portico, stand, loom, towels, chant, far } = K;
  K.college('213', {
    glow: '#1e407c', eyebrow: 'We are ...', icon: 'lion', neon: ['#9fc4ff', 'peaks'],
    // Old Main's bell tower over its eight columns, and Mount Nittany.
    town: ['#07122a', '#ffe0a8', (S) => {
      const l = { c: '#d8ccb2', d: '#b0a386', t: '#ece2ca', r: '#4a5060' };
      return hall(10, 260, 500, { ...l, rt: 'hip', rh: 26, fl: 2, n: 9, gap: [84, 196] }) + portico(86, 108, 496, { c: l.t, d: l.d, cols: 8, h: 28 }) + tower(116, 48, 380, { ...l, clk: 1, bel: 2, bh: 30, top: 'lantern', th: 60 }) + stand(S, 690, 965, 560, 420, ['#fff', '#fff', '#eef3fb'], '#33415e') + lights(760, 360);
    }, false],
    scene(S) {
      // A white-out: a hundred thousand towels and a mountain lion's roar.
      S.wash('#dfe9ff', 0.8); S.spots('#fff', 2.6);
      far(S, hills([[40, 540], [300, 470], [560, 400], [760, 380], [900, 440], [960, 500]], '#1c3a4a'));
      loom(S, (a) => cat(a, { st: '', f: ['#8a5f34', '#c08a4e', '#dcae74'], ear: '#8a5f34', br: '#c9965a', sh: '#8a5f34', lidc: '#c08a4e', iris: ['#ffeeb0', '#e8b01e', '#9a6a10'], ch: '#fff6ea' }), { scale: 0.5, x: 240, y: 246 });
      towels(S, ['#fff', '#eef3fb'], 9);
      chant(S, ['WE', 'ARE'], { y: 34, size: 92, colors: ['#fff'], at: 4, step: 6 });
      chant(S, ['PENN', 'STATE'], { y: 500, size: 84, colors: ['#9fc4ff'], at: 36, step: 6 });
      S.fall('snowflake', 8, 10, 20); S.confetti(['#fff', '#1e407c'], 26);
    },
  });
})(window.HP.fxKit);
