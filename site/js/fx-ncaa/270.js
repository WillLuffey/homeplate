/* Milwaukee's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, hall, tower, loom, line, chant } = K;
  K.college('270', {
    glow: '#4a3a0a', eyebrow: 'Prowl, Milwaukee', icon: 'motorcycle', neon: ['#ffe08a', 'gull'],
    // The Milwaukee Art Museum's white wings opening over the lake, and City Hall's tall Flemish gable.
    town: ['#0e0c04', '#ffe0a8', () => tower(60, 62, 360, { c: '#b8745a', d: '#8a4a34', t: '#e6dcc4', r: '#5f9a8c', clk: 1, bel: 2, win: 'a', top: 'spire', th: 110 }) + hall(118, 150, 480, { c: '#b8745a', d: '#8a4a34', t: '#e6dcc4', r: '#5f9a8c', rt: 'mansard', rh: 36, win: 'a', fl: 3, n: 6 }) + R(690, 560, 290, 40, '#f0f2f6') + row(15, 0, 1, (i) => line(`M${820 - 3 * i} 540L${700 + i * 6} ${500 - i * 16}M${826 + 3 * i} 540L${948 - i * 6} ${500 - i * 16}`, '#f6f8fc', 3.5)) + P('M780 560L823 470L866 560Z', '#a8d0e8') + line('M823 540L900 420', '#f6f8fc', 5), false],
    scene(S) {
      // The museum spreads its wings every morning at ten. Something black and gold has been watching it do that.
      S.wash('#a8800a', 1.1);
      loom(S, (a) => cat(a, { st: 'plain', f: ['#0c0c10', '#1e1e26', '#383844'], ear: '#0c0c10', sh: '#050508', br: '#2a2a34', ch: '#5a5a6a', lidc: '#1e1e26', k: '#050508', iris: ['#fff6c0', '#ffbd00', '#a86a00'], mz: '#4a4a58', chin: '#4a4a58', nose: '#15151a' }), { scale: 0.43 });
      S.fireworks([[140, 110, '#ffbd00', 0.2], [840, 110, '#fff', 0.9]]);
      chant(S, ['GO', 'PANTHERS!'], { y: 40, size: 86, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#ffbd00', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
