/* Harvard's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, tower, line, act, svg, chant, text } = K;
  K.college('108', {
    glow: '#a51c30', eyebrow: 'Ten thousand strong', icon: 'books', neon: ['#ffb0b8', 'oars'],
    // Memorial Church's white steeple, the blue and red cupolas of the river houses, and Weeks footbridge.
    town: ['#1c060c', '#ffe0a8', () => {
      const b = { c: '#a04a32', d: '#76331f', t: '#f6f0e2' };
      return hall(20, 150, 510, { ...b, rt: 'hip', rh: 30, win: 'a', fl: 1, n: 5, r: '#4a5060' }) + tower(74, 42, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#f6f0e2', bel: 2, top: 'spire', th: 110 }) + hall(190, 120, 520, { ...b, rt: 'hip', fl: 2, r: '#4a5060' }) + tower(236, 30, 460, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#2f6ab8', bel: 2, top: 'dome', th: 24 }) + hall(820, 150, 510, { ...b, rt: 'hip', fl: 2, r: '#4a5060' }) + tower(880, 34, 430, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#c8302e', bel: 2, top: 'dome', th: 30 }) + P('M610 600V570Q710 520 810 570V600H780Q760 566 740 600H680Q660 566 640 600Z', '#b06a48');
    }, false],
    scene(S) {
      // Three books take off like birds from the Yard and spell it out, a page at a time.
      S.wash('#a51c30', 1.4);
      const beat = S.kf('0%,100%{scale:1 1;rotate:0deg}50%{scale:.72 1;rotate:-24deg}');
      const wingP = (i) => `<g style="transform-origin:130px 120px;animation:${beat} .8s ease-in-out -${i * 0.2}s infinite">${P('M130 120Q190 70 256 92V12Q190 -8 130 44Z', '#a51c30')}${[0, 1, 2].map((q) => P(`M130 ${114 - q * 5}Q188 ${64 - q * 8} ${248 - q * 4} ${84 - q * 5}V${10 - q * 4}Q190 ${-10 - q * 6} 130 ${40 - q * 2}Z`, ['#e6dcc4', '#f3ead6', '#fffaf0'][q])).join('')}${row(4, 20, 14, (y) => line(`M150 ${y + 20}Q196 ${y - 6} 232 ${y}`, '#c9bfa4', 3))}</g>`;
      const book = (w, i) => svg(`${wingP(i)}<g transform="translate(260 0) scale(-1 1)">${wingP(i)}</g>${text(72, 66, 54, '#a51c30', w[0])}${text(188, 66, 54, '#a51c30', w[1])}`, 260, 140);
      [['VE', 230, 0], ['RI', 480, 8], ['TAS', 730, 16]].forEach(([w, x, d], i) => act(S, book(i === 2 ? ['TA', 'S'] : w, i), 236, 127, [[0, x - 118, 700, 10], [6 + d, x - 118, 700, 10], [22 + d, x - 118, 396 - (i % 2) * 24], [50, x - 118, 420 - (i % 2) * 24, -2], [74, x - 118, 396 - (i % 2) * 24, 2], [90, x - 118 + (i - 1) * 300, -260, (i - 1) * 20], [100, x - 118 + (i - 1) * 300, -260]], { ease: 'ease-in-out' }));
      S.fireworks([[120, 120, '#ff6a7a', 0], [840, 110, '#fff', 0.8]]);
      chant(S, ['GO', 'CRIMSON!'], { y: 40, size: 84, colors: ['#fff', '#ffb0b8'], step: 12 });
      S.confetti(['#a51c30', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
