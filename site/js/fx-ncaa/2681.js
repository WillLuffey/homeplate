/* Wagner's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, water, pass, swoop, chant } = K;
  K.college('2681', {
    glow: '#0a4a3a', eyebrow: 'Grymes Hill', icon: 'statue-of-liberty', neon: ['#8fe0c8', 'bridge'],
    // Main Hall's twin brick towers on the highest campus in New York, and the Verrazzano across the Narrows.
    town: ['#041612', '#ffe0a8', () => {
      const o = { c: '#a04a36', d: '#743122', t: '#e6dcc4', r: '#5f9a8c' };
      return P('M-20 600V540Q160 490 360 570L400 600Z', '#16402a') + hall(50, 210, 480, { ...o, rt: 'battle', win: 'l', fl: 3, n: 7 }) + tower(44, 48, 380, { ...o, bel: 2, win: 'l', top: 'crown', slits: 1 }) + tower(218, 48, 380, { ...o, bel: 2, win: 'l', top: 'crown', slits: 1 }) + K.suspension(600, 980, 340, 530, '#8fa0b4');
    }, false],
    scene(S) {
      // From up here you can see the harbour, the bridge, four boroughs and, for about a second, the bird.
      S.wash('#0c7a5c', 1.3);
      pass(S, K.pic(S, 'ferry', true), 120, 120, 500, { from: 4, to: 90, front: false, right: false });
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#2a3a36', c1: '#1a8a6a', c2: '#0c5a44', fe: '#0f6a50', ed: '#04342a', tip: '#03241c', arm: '#0a4a3a', armHi: '#8fffd8', tail: '#fff', tailHi: '#dfe6f0', band: '#0a4a3a' }, { w: 600, y: 292 });
      water(S, '#1a5a6a', 56);
      chant(S, ['GO', 'SEAHAWKS!'], { y: 40, size: 82, colors: ['#8fe0c8', '#fff'], step: 12 });
      S.confetti(['#00483a', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
