/* California's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hills, hall, tower, arena, pines, loom, bear, guns, chant } = K;
  K.college('25', {
    glow: '#fdb515', eyebrow: 'Cannon on Tightwad Hill', icon: 'bear', neon: ['#ffd24d', 'bridge'],
    // Sather Tower, the Campanile, with the Berkeley hills behind and Memorial Stadium's arcaded wall.
    town: ['#0a1830', '#ffe0a8', () => hills([[40, 470], [200, 450], [330, 590], [630, 590], [760, 420], [960, 440]], '#23402f') + tower(66, 52, 210, { c: '#d8ccb2', d: '#aa9d80', t: '#ece2ca', r: '#d8ccb2', bel: 3, bh: 50, clk: 1, top: 'spire', th: 100, slits: 4, pin: '#ffe0a8' }) + hall(130, 150, 520, { c: '#d8ccb2', t: '#ece2ca', r: '#a8482f', win: 'a', fl: 1 }) + arena(660, 300, 490, { c: '#cbbf9f', t: '#ece2ca', name: 'GO BEARS', ink: '#13294b', size: 26, lamps: false }) + pines([[300, 70], [640, 84], [620, 60]], '#173826'), false],
    scene(S) {
      // The cannon up on the hill goes off for every score, and the golden bear answers it.
      S.wash('#fdb515', 1.5);
      loom(S, (a) => bear(a, { f: '#b8802a', fd: '#80541a', m: '#f0cf8a', hi: '#dca544', iris: '#6a4a10' }), { scale: 0.44 });
      guns(S, { c: '#fdb515', d: '#a87408', w: '#13294b', xs: [20, 716], whens: [14, 30, 46, 62] });
      chant(S, ['GO', 'BEARS!'], { y: 38, size: 88, colors: ['#8fb8ff', '#ffd24d'], step: 12 });
      S.confetti(['#fdb515', '#13294b', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
