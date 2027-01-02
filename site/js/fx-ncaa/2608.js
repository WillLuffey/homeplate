/* Saint Mary's's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, trees, hall, tower, drift, plant, swordOf, W, H, chant, far } = K;
  K.college('2608', {
    glow: '#06315b', eyebrow: 'Gael force', icon: 'leaf-fluttering-in-wind', neon: ['#ffb0b0', 'knot'],
    // The white mission chapel in the Moraga hills, under Mount Diablo.
    town: ['#071426', '#ffe0a8', (S) => {
      const o = { c: '#f6f0e2', d: '#cfc4a8', t: '#fff', r: '#b0482c' };
      return hall(20, 250, 520, { ...o, rt: 'hip', rh: 26, win: 'a', fl: 1, n: 8 }) + hall(90, 100, 500, { ...o, rt: 'gable', rh: 40, win: 'a', fl: 1, n: 1 }) + tower(40, 52, 370, { ...o, bel: 2, win: 'a', top: 'dome', th: 24 }) + hall(760, 210, 530, { ...o, rt: 'hip', rh: 24, win: 'a', fl: 1, n: 7 }) + trees(S, [[700, 56], [930, 44]], '#1f4a2c');
    }, false],
    scene(S) {
      // The wind gets up in the hills, the banners tear straight out, and steel answers it.
      far(S, P('M-20 600V480Q160 450 300 410Q420 330 500 350Q600 400 720 440Q860 440 980 480V600Z', '#33507a'));
      S.wash('#d80024', 1);
      const gust = S.kf('from{translate:-700px 0}to{translate:1200px 0}');
      S.svg(row(9, 0, 1, (_, i) => `<path d="M0 ${40 + i * 64}q120 -30 240 0t200 -6q40 -30 10 -44t-34 18" fill="none" stroke="#dfe9f6" stroke-width="${4 + (i % 3) * 2}" stroke-linecap="round" opacity=".55" style="animation:${gust} ${1.3 + (i % 4) * 0.3}s linear -${i * 0.37}s infinite"/>`), 0, 0, W, H, '', true);
      plant(S, swordOf('#e9eef5', '#9aa6ba', '#e8b838', '#06315b'), 120, 420, { at: 12, h: 300 });
      K.flag(S, 250, 390, '#06315b', 'SMC', { size: 44 }); K.flag(S, 540, 390, '#d80024', 'GAELS', { size: 40 });
      drift(S, P('M15 0Q28 8 24 24Q12 28 4 18Q2 6 15 0Z', '#8fb060'), 30, 30, 22, { lo: 12, hi: 22, dur: [1.6, 2.6] });
      chant(S, ['GAEL', 'FORCE!'], { y: 38, size: 92, colors: ['#fff', '#ffb0b0'], step: 12 });
      S.confetti(['#06315b', '#d80024', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
