/* Loyola Maryland's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { row, trees, n, hall, tower, gallop, hound, stride, line, chant } = K;
  K.college('2352', {
    glow: '#0a5a44', eyebrow: 'Evergreen’s fastest', icon: 'dog-face', neon: ['#8fe0c0', 'spruce'],
    // The Humanities building's half-timbered mansion front on the Evergreen quad, and the alumni chapel's spire.
    town: ['#04160e', '#ffe0a8', (S) => hall(20, 250, 500, { c: '#d8ccb2', d: '#aa9d80', t: '#5a4030', r: '#4a3a34', rt: 'gable', rh: 54, fl: 2, n: 9 }) + row(6, 34, 40, (x) => line(`M${x} 560V506M${x} 540L${x + 20} 506`, '#5a4030', 4)) + tower(756, 46, 400, { c: '#9a9488', d: '#6c675c', t: '#d8d0bc', bel: 2, win: 'l', top: 'spire', th: 110 }) + hall(800, 170, 510, { c: '#9a9488', d: '#6c675c', t: '#d8d0bc', r: '#4a5060', rt: 'gable', rh: 50, win: 'l', fl: 1, n: 5 }) + trees(S, [[700, 60]], '#16402a'), false],
    scene(S) {
      // Forty-five miles an hour in three strides. There are three of them and they are not slowing down for the quad.
      S.wash('#0a8a64', 0.9);
      const whoosh = S.kf('from{translate:1000px 0}to{translate:-400px 0}');
      S.svg(row(14, 0, 1, (_, i) => `<path d="M0 ${390 + i * 15}h${120 + (i % 4) * 60}" stroke="#8fe0c0" stroke-width="4" opacity=".5" style="animation:${whoosh} ${n(0.5 + (i % 5) * 0.12)}s linear -${n(i * 0.17)}s infinite"/>`));
      gallop(S, (k, i) => hound(k, 'greyhound', { f: ['#aab4c2', '#d8dee8', '#7a8698'][i % 3], fd: ['#76808f', '#a4aebc', '#4e5868'][i % 3], hi: '#fff', collar: '#00694e' }), { w: 360, y: 372, count: 3, gap: 300, t: 0.3, gait: stride, dust: '#a8d8c0' });
      chant(S, ['GO', 'HOUNDS!'], { y: 38, size: 92, colors: ['#8fe0c0', '#fff'], step: 12 });
      S.confetti(['#00694e', '#c9ced8', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
