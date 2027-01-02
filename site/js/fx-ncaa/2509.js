/* Purdue's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, puffs, engine, bassDrum, line, dot, act, svg, chant } = K;
  K.college('2509', {
    glow: '#ceb888', eyebrow: 'Boiler Up!', icon: 'locomotive', neon: ['#ffe0a0', 'hammers'],
    // The Bell Tower, which holds the bells of old Heavilon Hall, and the Engineering Mall's tall fountain.
    town: ['#14110a', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#e6d8b8', r: '#4a3436' };
      return R(74, 280, 10, 320, o.c) + R(122, 280, 10, 320, o.d) + R(84, 380, 38, 8, o.c) + R(84, 480, 38, 8, o.c) + R(66, 262, 74, 20, o.t) + P('M62 262L103 214L144 262Z', '#3b4152') + dot(103, 312, 15, '#fff6d6') + line('M103 303V312L110 316', '#2a1c10', 3) + [92, 108].map((x) => P(`M${x} 340h8l4 18h-16Z`, '#e8b838')).join('') + hall(150, 130, 510, { ...o, rt: 'hip', fl: 2 }) + hall(700, 250, 500, { ...o, rt: 'hip', fl: 2, n: 10 }) + [0, 1, 2, 3].map((i) => P(`M${640 + i * 9} 600L${650 + i * 5} 420H${656 + i * 5}L${648 + i * 9} 600Z`, '#8d98ad')).join('');
    }, false],
    scene(S) {
      // The Boilermaker Special comes through, whistle down, past the biggest drum in the world.
      S.wash('#ceb888', 1.3);
      bassDrum(S, { c: '#15151a', rim: '#ceb888', label: ['PURDUE'], x: 480 });
      act(S, `<div style="position:absolute;inset:0">${puffs(S, '#e9eef5', 260, -60, 10)}</div>${svg(engine(S, { c: '#15151a', t: '#ceb888', red: '#ceb888' }), 420, 190)}`, 440, 199, [[0, -1000, 404], [6, -1000, 404], [46, 1400, 404], [47, -1000, 404], [54, -1000, 404], [92, 1400, 404], [100, 1400, 404]]);
      chant(S, ['BOILER', 'UP!'], { y: 40, size: 88, colors: ['#ffe0a0', '#fff'], step: 12 });
      S.confetti(['#ceb888', '#111', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
