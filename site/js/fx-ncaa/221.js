/* Pittsburgh's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, loom, beacon, chant } = K;
  K.college('221', {
    glow: '#003594', eyebrow: 'Victory lights', icon: 'black-cat', neon: ['#ffcb3d', 'bridge'],
    // The Cathedral of Learning, forty-two storeys of Gothic, with its victory lights on, and the golden bridges.
    town: ['#060e26', '#ffe0a8', () => {
      const l = '#b8ac90', ld = '#8a8068';
      return P('M30 600V470H50V380H66V300H80V232H150V300H164V380H180V470H200V600Z', l) + P('M128 232H150V300H164V380H180V470H200V600H128Z', ld) + row(4, 84, 17, (x) => R(x, 244, 6, 350, '#ffe0a8', 'opacity=".7"')) + row(2, 54, 130, (x) => R(x, 400, 6, 190, '#ffe0a8', 'opacity=".5"')) + [30, 50, 66, 80, 142, 156, 172, 192].map((x, i) => P(`M${x} ${[470, 380, 300, 232, 232, 300, 380, 470][i]}l4 -18l4 18Z`, l)).join('')
        + `<g>${K.suspension(560, 960, 430, 552, '#ffb81c')}</g>` + [[700, 44, 440], [752, 50, 400], [810, 40, 450]].map(([x, w, y]) => R(x, y, w, 110, '#22305a')).join('');
    }, false],
    scene(S) {
      // Beams go up from the Cathedral's crown and a black panther comes out of the shadow under it.
      beacon(S, 115, 232, '#ffcb3d', { wide: 60 }); S.wash('#003594', 1.4);
      loom(S, (a) => cat(a, { st: '', f: ['#10131f', '#1c2233', '#262e44'], ear: '#10131f', ch: '#2c3652', br: '#222a3e', sh: '#0c0f18', lidc: '#1c2233', iris: ['#fff3b0', '#ffb81c', '#a86a00'], mz: '#333e5c', chin: '#2c3652', nose: '#0b0d14' }), { scale: 0.5 });
      chant(S, ['LET’S', 'GO', 'PITT!'], { y: 40, size: 80, colors: ['#fff', '#8fb2ff', '#ffcb3d'], step: 10 });
      S.confetti(['#003594', '#ffb81c'], 20);
    },
  });
})(window.HP.fxKit);
