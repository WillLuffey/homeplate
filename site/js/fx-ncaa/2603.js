/* Saint Joseph's's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hawk, hall, tower, drift, act, svg, chant } = K;
  K.college('2603', {
    glow: '#9e1b34', eyebrow: 'The Hawk will never die', icon: 'eagle', neon: ['#ffb0b8', 'flag'],
    // Barbelin Hall's Gothic tower, highest on City Avenue.
    town: ['#1a060c', '#ffe0a8', () => {
      const o = { c: '#a8a08c', d: '#77705e', t: '#cfc8b0', r: '#4a5060' };
      return hall(10, 280, 500, { ...o, rt: 'battle', win: 'l', fl: 2, n: 12 }) + tower(112, 72, 330, { ...o, clk: 1, bel: 3, bh: 70, win: 'l', top: 'pins', th: 56, slits: 2 }) + hall(760, 200, 510, { ...o, rt: 'gable', rh: 50, win: 'l', fl: 2, n: 7 });
    }, false],
    scene(S) {
      // It starts flapping at the opening whistle and does not stop, ever, for anything.
      S.wash('#9e1b34', 1.4);
      const beat = S.kf('0%,100%{rotate:-16deg;scale:1 1}50%{rotate:24deg;scale:.94 .8}');
      const bird = svg(`<g transform="translate(330 200)">${hawk((w) => `<g style="animation:${beat} .3s ease-in-out infinite">${w}</g>`, { hd: '#9e1b34', hdEdge: '#5a0a18', brow: '#c8304a', c1: '#a8524a', c2: '#7c2a30' })}</g>`, 660, 360);
      act(S, bird, 500, 273, [[0, 900, 100, -20, 0.5], [6, 900, 100, -20, 0.5], [18, 360, 380, -8], [26, 90, 330, 8, 0.9], [34, 230, 386], [42, 380, 340, -8, 0.9], [50, 230, 386], [58, 90, 330, 8, 0.9], [66, 230, 386], [74, 380, 340, -8, 0.9], [82, 230, 380], [95, -760, -300, 20], [100, -760, -300, 20]], { ease: 'ease-in-out', front: false });
      drift(S, K.feather(15, 2, 90, 44, 9, '#c9a080', '#5a3a2a', 4, ''), 30, 52, 12, { lo: 16, hi: 26 });
      chant(S, ['THE HAWK', 'WILL NEVER', 'DIE!'], { y: 44, size: 56, colors: ['#fff', '#ffb0b8', '#fff'], step: 9 });
      S.confetti(['#9e1b34', '#8d98ad', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
