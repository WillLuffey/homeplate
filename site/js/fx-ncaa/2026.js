/* App State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, portico, pines, drift, puffs, engine, dot, act, svg, chant, far } = K;
  K.college('2026', {
    glow: '#2a2410', eyebrow: 'High Country', icon: 'locomotive', neon: ['#ffe14d', 'pine'],
    // B. B. Dougherty Hall under Howard Knob, with the long ridges of the Blue Ridge behind.
    town: ['#0a0c14', '#ffe0a8', () => hall(20, 250, 510, { rt: 'hip', rh: 34, fl: 2, n: 10, r: '#3b4152', gap: [110, 180] }) + portico(106, 78, 500, { cols: 4, h: 28 }) + hall(740, 210, 520, { c: '#9a917a', d: '#6e6654', rt: 'gable', rh: 50, fl: 2, n: 7 }) + pines([[290, 120], [330, 150], [660, 160], [700, 120]], '#16281f'), false],
    scene(S) {
      // The narrow-gauge mountain train comes round the bend at full steam, straight through a gale of leaves.
      far(S, P('M-20 600V440Q140 350 300 420Q460 330 620 410Q780 340 980 420V600Z', '#33476e') + P('M-20 600V500Q160 420 340 490Q520 410 700 480Q850 430 980 480V600Z', '#26365a'));
      S.wash('#ffcc00', 0.9);
      const coach = (x) => `<g transform="translate(${x} 0)">${R(0, 70, 170, 84, '#8a2a1a')}${P('M-8 70Q85 40 178 70Z', '#3a2a22')}${row(5, 12, 31, (q) => R(q, 84, 22, 32, '#ffe9a0'))}${R(0, 126, 170, 6, '#ffcc00')}${[34, 136].map((q) => dot(q, 166, 18, '#15171d') + dot(q, 166, 8, '#c9ced8')).join('')}</g>`;
      act(S, svg(`${coach(-370)}${coach(-185)}${engine(S, { c: '#15171d', t: '#ffcc00', red: '#2f6b45', w: '#e9eef5' })}`, 420, 190), 500, 226, [[0, -700, 374], [4, -700, 374], [60, 1400, 374], [100, 1400, 374]]);
      puffs(S, '#e9eef5', 60, 350, 14);
      ['#e8842a', '#ffcc00', '#c23b1a'].forEach((c) => drift(S, P('M15 0Q18 9 30 8Q24 15 28 24Q19 21 15 30Q11 21 2 24Q6 15 0 8Q12 9 15 0Z', c), 30, 30, 10, { lo: 16, hi: 30 }));
      chant(S, ['APP', 'STATE!'], { y: 38, size: 92, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#222', '#ffcc00', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
