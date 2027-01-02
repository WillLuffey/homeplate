/* Towson's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, cat, hall, tower, loom, rake, line, chant } = K;
  K.college('119', {
    glow: '#8a6400', eyebrow: 'Hold that line', icon: 'tiger-face', neon: ['#ffe08a', 'claw'],
    // Stephens Hall, a Jacobean brick front with a tall clock tower above the York Road hill.
    town: ['#120c04', '#ffe0a8', () => {
      const o = { c: '#a04a36', d: '#743122', t: '#f3ead6', r: '#4a3a3e' };
      return P('M-20 600V560Q170 520 380 586V600Z', '#1c3a2a') + hall(20, 290, 490, { ...o, rt: 'gable', rh: 46, win: 'r', fl: 3, n: 10, gap: [136, 196] }) + [20, 260].map((x) => P(`M${x} 490L${x + 25} 440L${x + 50} 490Z`, o.c) + line(`M${x} 490L${x + 25} 440L${x + 50} 490`, o.t, 4)).join('') + tower(140, 52, 350, { ...o, clk: 1, bel: 2, win: 'a', top: 'dome', th: 46, slits: 1 }) + hall(740, 220, 510, { ...o, rt: 'hip', rh: 28, fl: 2, n: 8 });
    }, false],
    scene(S) {
      // Gold on black, black on gold. He slashes the night open once to come in and once to leave.
      S.wash('#ffb81c', 1.1);
      loom(S, (a) => cat(a, { f: ['#8a5a00', '#f0a800', '#ffd050'], ear: '#a87400', br: '#f0b830', sh: '#a87400', lidc: '#f0a800', iris: ['#fff', '#ffe14d', '#8a6a0a'] }), { scale: 0.48 });
      rake(S, '#ffb81c', '#fff');
      chant(S, ['GO', 'TIGERS!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#ffb81c', '#15151a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
