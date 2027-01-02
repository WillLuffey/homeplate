/* Baylor's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, arch, row, hall, portico, dome, loom, bear, rake, chant } = K;
  K.college('239', {
    glow: '#1f6b45', eyebrow: 'Sic \'em', icon: 'bear', neon: ['#ffc94d', 'bridge'],
    // Pat Neff Hall's gold dome, and the Brazos with Waco's 1870 suspension bridge.
    town: ['#071c14', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#ece2ca', r: '#3b4152' };
      return hall(20, 250, 490, { ...o, rt: 'hip', rh: 30, fl: 3, n: 11, gap: [100, 190] }) + R(112, 400, 66, 90, '#ece2ca') + row(4, 118, 15, (x) => arch(x, 410, 9, 60, '#3a2e22')) + dome(145, 404, 34, { c: '#f0b81e', t: '#ece2ca', drum: 16 }) + portico(98, 94, 496, { c: '#ece2ca', d: '#7c371f', cols: 6, h: 30 }) + K.suspension(660, 960, 440, 560, '#c9a46a') + [[735, 30], [885, 30]].map(([x]) => R(x - 12, 430, 24, 170, '#a5502f') + R(x - 16, 422, 32, 10, '#ece2ca')).join('');
    }, false],
    scene(S) {
      // A grizzly rakes the dark wide open.
      S.wash('#1f6b45', 1.3); rake(S, '#1f6b45', '#ffb81c');
      loom(S, (a) => bear(a, { iris: '#ffb81c' }), { scale: 0.5 });
      chant(S, ['SIC', '’EM', 'BEARS!'], { y: 40, size: 80, colors: ['#ffc94d', '#fff', '#ffc94d'], step: 10 });
      S.confetti(['#154734', '#ffb81c', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
