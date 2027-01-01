/* Kansas State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hills, hall, tower, ground, up, puffs, engine, act, svg, chant } = K;
  K.college('2306', {
    glow: '#512888', eyebrow: 'EMAW', icon: 'locomotive', neon: ['#c9a8ff', 'wheat'],
    // Anderson Hall's limestone tower, and the Flint Hills.
    town: ['#140a26', '#ffe0a8', () => {
      const o = { c: '#d6c398', d: '#a8966c', t: '#ecdcb4', r: '#5a4a6a' };
      return hills([[60, 560], [320, 530], [560, 550], [780, 525], [960, 545]], '#3a4a2a') + hall(10, 240, 500, { ...o, rt: 'hip', rh: 40, win: 'a', fl: 2, n: 8 }) + tower(96, 54, 340, { ...o, bel: 2, clk: 1, slits: 1, top: 'spire', th: 96 }) + tower(20, 30, 450, { ...o, top: 'pyr', th: 44 }) + hall(740, 220, 510, { ...o, rt: 'battle', win: 'l', fl: 2, n: 8 });
    }, false],
    scene(S) {
      // The Wabash Cannonball, in royal purple, with the whole ground rocking back and forth to it.
      S.wash('#512888', 0.8);
      act(S, `<div style="position:absolute;inset:0">${puffs(S, '#e6dcff', 300, -60, 12)}</div>${svg(engine(S, { c: '#3a1a6a', t: '#d8c8f4', red: '#c9a8ff', w: '#e9eef5' }), 420, 190)}`, 500, 226, [[0, -900, 374], [4, -900, 374], [48, 1300, 374], [49, -900, 374], [52, -900, 374], [95, 1300, 374], [100, 1300, 374]]);
      up(S, `${R(0, 592, 960, 6, '#8d98ad')}${row(25, 0, 40, (x) => R(x, 596, 26, 6, '#5a3a22'))}`, true, 40);
      chant(S, ['E', 'M', 'A', 'W'], { y: 34, size: 104, colors: ['#fff', '#c9a8ff'], step: 8, gap: 46 });
      S.confetti(['#512888', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
