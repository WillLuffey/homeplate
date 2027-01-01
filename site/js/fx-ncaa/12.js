/* Arizona's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, peaks, up, loom, strikes, line, chant, far } = K;
  K.college('12', {
    glow: '#cc0033', eyebrow: 'Bear Down', icon: 'cactus', neon: ['#ff6a7f', 'bolt'],
    // Old Main, low and deep-porched, under the Santa Catalinas, with saguaros.
    town: ['#0c1430', '#ffe0a8', () => hall(20, 260, 520, { c: '#9c4a34', t: '#e6d2ae', r: '#6a3a30', rt: 'hip', rh: 56, fl: 1, n: 10 }) + P('M110 486L150 440L190 486Z', '#9c4a34') + R(144, 456, 12, 16, '#ffe0a8') + R(14, 548, 272, 6, '#e6d2ae') + row(11, 20, 25, (x) => R(x, 552, 5, 48, '#e6d2ae')) + [[690, 150], [800, 190], [910, 140], [320, 110]].map(([x, h]) => `<g>${line(`M${x} 600V${600 - h}M${x} ${600 - h * 0.4}h${-h * 0.17}v${-h * 0.28}M${x} ${600 - h * 0.55}h${h * 0.17}v${-h * 0.24}`, '#2a6a44', h * 0.12)}${line(`M${x - 3} 596V${606 - h}`, '#4c9a64', 2)}</g>`).join(''), false],
    scene(S) {
      // A monsoon cell breaks over the mountains and a wildcat comes up out of the desert.
      far(S, peaks([[200, 430, 1.3], [470, 400, 1.3], [760, 420, 1.4]], '#4a3a6a', '#33284e'));
      strikes(S, [120, 620, 850, 330], '#ff9ac0', { at: 6, every: 20 });
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6e4a30', '#a87a50', '#cfa678'], ear: '#6e4a30', br: '#b88a5c', sh: '#6e4a30', ch: '#f4e6d2', tuft: '#15151a', iris: ['#ffe0e6', '#ff4a66', '#8a0a22'], lidc: '#a87a50' }), { scale: 0.47 });
      chant(S, ['BEAR', 'DOWN!'], { y: 38, size: 92, colors: ['#fff', '#ff6a7f'], step: 12 });
      S.confetti(['#cc0033', '#003366', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
