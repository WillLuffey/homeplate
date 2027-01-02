/* Rutgers's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, trees, n, hall, embers, helm, swordOf, clash, line, svg, rear, chant } = K;
  K.college('164', {
    glow: '#ce0e2d', eyebrow: 'R-U! Rah rah!', icon: 'horse', neon: ['#ff6a7a', 'shield'],
    // Old Queens, brownstone under a white cupola with its bell, and the birthplace's iron gates.
    town: ['#1c0509', '#ffe0a8', (S) => {
      const o = { c: '#8a4a3a', d: '#66332a', t: '#d9c3a8', r: '#3b4152' };
      return hall(20, 250, 490, { ...o, rt: 'hip', rh: 34, fl: 3, n: 9 }) + P('M100 490L145 462L190 490Z', o.t) + R(124, 410, 42, 54, '#f3ead6') + row(3, 128, 12, (x) => arch(x, 420, 9, 36, '#3a2018')) + P('M118 410Q122 376 145 372Q168 376 172 410Z', '#f3ead6') + line('M145 372V344', '#e8b838', 3) + R(700, 470, 20, 130, '#8a4a3a') + R(900, 470, 20, 130, '#8a4a3a') + row(11, 728, 16, (x) => line(`M${x} 600V${n(540 - Math.sin(((x - 720) / 180) * Math.PI) * 44)}`, '#c9ced8', 4)) + P('M712 520Q810 420 908 520', 'none', 'stroke="#c9ced8" stroke-width="5"') + trees(S, [[660, 40], [950, 36]], '#1c3a2c');
    }, false],
    scene(S) {
      // Two broadswords clash and a scarlet-plumed knight's helm rises through the sparks.
      S.wash('#ce0e2d', 1.2);
      clash(S, swordOf('#e9eef5', '#9aa6ba', '#c9ced8', '#8a0a1e'), 104, { y: 300, h: 300 });
      rear(S, svg(helm({ kind: 'knight', crest: '#ce0e2d', c: '#dfe5ee', d: '#9aa6ba' }), 240, 240), 376, 210, 210, { at: 18, top: 388 });
      embers(S, 480, 540, ['#ff6a7a', '#fff'], 16, 200);
      chant(S, ['R', 'U!', 'RAH', 'RAH!'], { y: 40, size: 80, colors: ['#ff6a7a', '#ff6a7a', '#fff', '#fff'], step: 9 });
      S.confetti(['#ce0e2d', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
