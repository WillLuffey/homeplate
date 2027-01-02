/* IU Indianapolis's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, LIT, loom, rake, line, chant } = K;
  K.college('85', {
    glow: '#8a0a1a', eyebrow: 'Jaws of Indy', icon: 'racing-car', neon: ['#ffe08a', 'claw'],
    // Monument Circle's Soldiers and Sailors Monument, and Salesforce Tower's twin spikes.
    town: ['#14060a', '#ffe0a8', () => R(110, 540, 130, 60, '#c9bfa8') + R(126, 520, 98, 22, '#e6dcc4') + P('M160 520L164 330H186L190 520Z', '#e6dcc4') + P('M175 520L175 330H186L190 520Z', '#b8ac90') + R(156, 320, 38, 12, '#f6f0e2') + R(168, 300, 14, 20, '#e6dcc4') + P('M175 262L168 300H182Z', '#5f9a8c') + [[20, 60, 460], [260, 40, 480]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a2434')).join('') + P('M800 600V370L820 340H864L884 370V600Z', '#8a8fa4') + row(5, 808, 16, (x) => R(x, 384, 7, 214, '#3a3c50')) + line('M818 342V268M866 342V268', '#dfe4ee', 4) + [[740, 50, 440], [896, 60, 460]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a2434') + row(3, x + 7, 15, (q) => R(q, y + 14, 7, 590 - y, LIT, 'opacity=".4"'))).join(''), false],
    scene(S) {
      // Nobody brought a jaguar to a racetrack before. It sets the lap record before anyone can object.
      S.wash('#c0182a', 1.2);
      loom(S, (a) => cat(a, { st: 'spots', f: ['#9a5a1a', '#e0a03a', '#fbd88a'], ear: '#9a5a1a', br: '#ecb454', sh: '#8a4a14', lidc: '#e0a03a', iris: ['#fff0c0', '#ffb01a', '#8a3a0a'] }), { scale: 0.43 });
      rake(S, '#c8102e', '#ffd23f');
      chant(S, ['GO', 'JAGS!'], { y: 38, size: 98, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#990000', '#f1be48', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
