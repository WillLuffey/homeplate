/* Temple's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, up, drift, loom, skyLantern, owl, chant } = K;
  K.college('218', {
    glow: '#9d2235', eyebrow: 'Temple made', icon: 'owl', neon: ['#ff8a9a', 'lantern'],
    // Philadelphia's City Hall tower, and the Bell Tower at the middle of campus.
    town: ['#1a0509', '#ffe0a8', () => tower(60, 74, 300, { c: '#c9c0aa', d: '#9c947e', t: '#e0d8c2', r: '#7d8ca0', clk: 1, bel: 2, top: 'dome', th: 70, slits: 2 }) + P('M92 226h10l3 -24l-8 -12l-8 12Z', '#7d8ca0') + hall(10, 210, 510, { c: '#c9c0aa', t: '#e0d8c2', r: '#5a6a7a', rt: 'mansard', rh: 40, win: 'a', fl: 2, n: 8, dorm: 4, gap: [58, 136] }) + R(230, 400, 22, 200, '#a04a32') + R(262, 400, 22, 200, '#8a3c28') + R(226, 390, 62, 12, '#d8c8a8') + P('M244 430h26l6 30h-38Z', '#d8b04a') + row(6, 690, 44, (x, i) => R(x, 440 + (i % 3) * 16, 42, 160, ['#8a3c28', '#a04a32', '#74321f'][i % 3]) + row(3, 0, 1, (_, r) => R(x + 6, 460 + (i % 3) * 16 + r * 44, 11, 22, '#ffe0a8') + R(x + 24, 460 + (i % 3) * 16 + r * 44, 11, 22, r % 2 ? '#2a1414' : '#ffe0a8'))), false],
    scene(S) {
      // It began as a night school: the lamps are lit down Broad Street and the owl is up.
      S.wash('#9d2235', 1.5);
      loom(S, (a) => owl(a, { iris: '#ffb02e' }), { scale: 0.48 });
      drift(S, skyLantern('#ff7a5a'), 60, 66, 14, { lo: 22, hi: 42, rise: true, tilt: 8, dur: [4, 7] });
      chant(S, ['LET’S', 'GO', 'OWLS!'], { y: 40, size: 80, colors: ['#fff', '#ff8a9a', '#fff'], step: 10 });
      S.confetti(['#9d2235', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
