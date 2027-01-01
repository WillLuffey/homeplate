/* San Diego State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, hall, tower, palmRow, water, pyro, orb, line, chant, fill } = K;
  K.college('21', {
    glow: '#c41230', eyebrow: 'I believe', icon: 'sun', neon: ['#ff7a8a', 'surf'],
    // Hepner Hall's Mission bell tower and arcades, and the Coronado bridge curving over the bay.
    town: ['#1a0508', '#ffe0a8', () => {
      const o = { c: '#f0e6d2', d: '#c4b698', t: '#fbf5e6', r: '#b8583a' };
      return hall(10, 280, 510, { ...o, rt: 'hip', rh: 24, win: 'a', fl: 1, n: 9 }) + tower(70, 60, 350, { ...o, bel: 2, bh: 44, top: 'dome', th: 36, slits: 1 }) + R(140, 480, 60, 40, o.c) + P('M134 480H206L196 462H144Z', o.r) + arch(150, 540, 40, 60, '#4a2a1c') + `<path d="M600 560Q760 420 980 440" fill="none" stroke="#5a8ac0" stroke-width="12"/>${[[660, 516], [720, 478], [780, 455], [840, 444], [900, 440]].map(([x, y]) => line(`M${x - 6} ${y}V600M${x + 6} ${y}V600`, '#5a8ac0', 5)).join('')}` + palmRow([[20, 150], [300, 160], [640, 130]], '#1a3a2a');
    }, false],
    scene(S) {
      // Seven words, louder each time, with the sun going into the Pacific behind them.
      orb(S, 480, 450, 190, '#ff6a3a', { rays: true });
      water(S, '#8a1026', 66);
      pyro(S, [330, 630], ['#c41230', '#ff8a4a', '#ffe9a0'], 230);
      chant(S, ['I', 'BELIEVE', 'THAT'], { y: 40, size: 72, colors: ['#fff'], at: 4, step: 5 });
      chant(S, ['WE', 'WILL', 'WIN'], { y: 440, size: 110, colors: ['#fff', '#ff7a8a', '#fff'], at: 24, step: 8, gap: 34 });
      S.confetti(['#c41230', '#111', '#fff'], 30);
    },
  });
})(window.HP.fxKit);
