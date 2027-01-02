/* Washington's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hills, trees, hall, tower, peaks, drift, loom, wolf, chant, far } = K;
  K.college('264', {
    glow: '#4b2e83', eyebrow: 'Bow down', icon: 'cherry-blossom', neon: ['#c9a8ff', 'oars'],
    // Drumheller Fountain before Mount Rainier, and Suzzallo's Gothic reading room.
    town: ['#120a26', '#ffe0a8', (S) => {
      const o = { c: '#c9b48e', d: '#9c8862', t: '#e6d8b8', r: '#6a5a58' };
      return hall(10, 240, 490, { ...o, rt: 'battle', win: 'l', fl: 1, n: 8 }) + [6, 236].map((x) => tower(x, 18, 450, { ...o, top: 'pins', th: 34 })).join('') + R(700, 440, 240, 160, '#5a5478') + P('M690 440L720 396H930L950 440Z', '#3a3550') + row(7, 712, 32, (x) => R(x, 458, 20, 130, '#c9a8ff', 'opacity=".35"')) + trees(S, [[280, 30], [660, 34]], '#a85c8a');
    }, false],
    scene(S) {
      // Cherry blossom comes down off the Quad, and a husky looks out of it.
      S.wash('#4b2e83', 1.4);
      far(S, peaks([[480, 330, 1.6]], '#7d8cb0', '#55628a', 0.5) + hills([[60, 530], [300, 545], [620, 530], [900, 520]], '#1f3a3a'));
      loom(S, (a) => wolf(a, { f: '#3a3f52', fd: '#20242f', k: '#12141c', m: '#fff', iris: '#7fc8ff' }), { scale: 0.46, x: 259, y: 258 });
      K.fountain(S, 330, '#dff2ff', 90); K.fountain(S, 630, '#dff2ff', 90);
      drift(S, P('M15 2Q28 2 26 15Q24 28 15 28Q4 24 4 14Q6 4 15 2Z', '#ffc0dc'), 30, 30, 26, { lo: 10, hi: 20 });
      chant(S, ['GO', 'DAWGS!'], { y: 38, size: 88, colors: ['#c9a8ff', '#fff'], step: 12 });
      S.confetti(['#4b2e83', '#e8d3a2'], 14);
    },
  });
})(window.HP.fxKit);
