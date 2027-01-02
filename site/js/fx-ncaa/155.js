/* North Dakota's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, hall, dome, swoop, aurora, W, H, chant } = K;
  K.college('155', {
    glow: '#006a44', eyebrow: 'Northern flight', icon: 'eagle', neon: ['#a0ffd0', 'spruce'],
    // Twamley Hall's brick, and the big arena's copper domes, on the flattest land there is.
    town: ['#03140e', '#ffe0a8', () => hall(20, 200, 490, { c: '#a8604a', t: '#e6dcc4', r: '#4a5060', rt: 'hip', rh: 30, win: 'l', fl: 4, n: 8 }) + R(660, 500, 310, 100, '#a04a32') + row(10, 672, 30, (x) => arch(x, 524, 18, 76, LIT)) + R(650, 490, 330, 12, '#e6dcc4') + [690, 930].map((x) => R(x - 26, 430, 52, 62, '#a04a32') + dome(x, 430, 28, { c: '#5f9a8c', t: '#e6dcc4', drum: 10 })).join('') + P('M720 490Q810 430 900 490Z', '#8d98ad'), false],
    scene(S) {
      // Thirty below. The sky goes green, the hawk does not feel a thing.
      aurora(S, ['#5dffb0', '#00c27a', '#a0ffd0']);
      S.wash('#009a66', 1.1);
      swoop(S, { c1: '#3a5a4c', c2: '#1f3a2e', arm: '#14281f', armHi: '#4a7a64', fe: '#e6f4ec', ed: '#1f3a2e', hd: '#0f5a3c', hdEdge: '#04281a', brow: '#1f8a5c', tail: '#00a26b', tailHi: '#a0ffd0', side: '#3a5a4c', streak: '#1f3a2e' }, { w: 560 });
      S.fall('snowflake', 30, 10, 28, [1.6, 2.8], 360, true);
      const dr = S.kf('from{translate:0 0}to{translate:-480px 0}');
      S.svg(`<path d="M-20 578q60 -30 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0V640H-20Z" fill="#e9f6f0" style="animation:${dr} 5s linear infinite"/>`, 0, 0, W, H, '', true);
      chant(S, ['GO', 'HAWKS!'], { y: 38, size: 92, colors: ['#a0ffd0', '#fff'], step: 12 });
      S.confetti(['#009a44', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
