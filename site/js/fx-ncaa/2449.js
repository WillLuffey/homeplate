/* North Dakota State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, bison, hall, tower, gallop, strikes, chant, text } = K;
  K.college('2449', {
    glow: '#0a5f3a', eyebrow: 'Horns up', icon: 'bison', neon: ['#ffe14d', 'gate'],
    // Old Main's turreted brick on the edge of Fargo, and the low white vault of the dome.
    town: ['#04180d', '#ffe0a8', () => {
      const o = { c: '#a05a3c', d: '#783e28', t: '#e6d8b8', r: '#4a5060' };
      return hall(20, 220, 490, { ...o, rt: 'hip', rh: 50, win: 'a', fl: 3, n: 8 }) + tower(24, 44, 430, { ...o, bel: 2, top: 'pyr', th: 54 }) + tower(180, 40, 400, { ...o, bel: 2, top: 'spire', th: 74 }) + P('M640 600V540Q800 450 960 540V600Z', '#dfe5ee') + P('M640 540Q800 450 960 540Q800 490 640 540Z', '#fff') + text(800, 584, 30, '#0a5f3a', 'NORTH DAKOTA');
    }, false],
    scene(S) {
      // The stampede you can hear before you can see, under prairie lightning.
      S.wash('#0a5f3a', 1.1);
      strikes(S, [110, 860, 480], '#ffe14d', { at: 6, every: 26 });
      gallop(S, (k) => bison(k), { w: 330, y: 384, count: 3, gap: 290, t: 0.44, dust: '#c9d8b0' });
      S.fall('snowflake', 14, 12, 24);
      chant(S, ['GO', 'BISON!'], { y: 38, size: 92, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#0a5f3a', '#ffc82e', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
