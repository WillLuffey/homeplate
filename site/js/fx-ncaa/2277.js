/* Houston Christian's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, loom, wolf, beacon, chant } = K;
  K.college('2277', {
    glow: '#0a3a8a', eyebrow: 'Dawgs up', icon: 'satellite', neon: ['#ffb87a', 'bone'],
    // Houston after dark: JPMorgan Chase Tower, the gabled Bank of America Center, and the Williams Tower beacon.
    town: ['#051230', '#ffe0a8', () => [[20, 50, 470, '#2a3a5a'], [210, 46, 450, '#34466a']].map(([x, w, y, c]) => R(x, y, w, 600 - y, c) + row(3, x + 7, w / 3.5, (q) => R(n(q), y + 12, 7, 580 - y, LIT, 'opacity=".4"'))).join('') + P('M76 600V320L90 306H130V600Z', '#8a93a8') + row(3, 84, 15, (x) => R(x, 330, 7, 266, '#4a5670')) + P('M138 600V420H150V396H162V372H174V350H186V372H194V600Z', '#b8745a') + P('M138 420L150 396L162 372L174 350L186 372H194', '#a85a44') + P('M810 600V360L822 340H858L870 360V600Z', '#3f6a8a') + row(4, 818, 13, (x) => R(x, 372, 5, 226, '#a8d4ec', 'opacity=".5"')) + P('M826 340L840 312L854 340Z', '#8fc0e0') + [[750, 50, 470], [886, 60, 450]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3a5a')).join(''), false],
    scene(S) {
      // Huskies were bred for snow. Houston gets some about once a decade. Tonight the dog brought his own.
      S.wash('#1a5ac0', 1.3);
      beacon(S, 840, 320, '#dff0ff', { wide: 50 });
      loom(S, (a) => wolf(a, { f: '#55627a', fd: '#2c3648', m: '#fbfcff', k: '#141a26', iris: '#5ac8ff', ear: '#1e2636' }), { scale: 0.45 });
      S.fall('snowflake', 20, 14, 32);
      chant(S, ['GO', 'HUSKIES!'], { y: 40, size: 90, colors: ['#ffb87a', '#fff'], step: 12 });
      S.confetti(['#00539c', '#f58025', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
