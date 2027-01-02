/* Georgia Southern's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, pines, swoop, dot, act, svg, chant, text } = K;
  K.college('290', {
    glow: '#0a2a5e', eyebrow: 'GATA', icon: 'bus', neon: ['#bcd4ff', 'wings'],
    // The Marvin Pittman building on Sweetheart Circle, under its white cupola.
    town: ['#071428', '#ffe0a8', () => hall(20, 260, 500, { c: '#a04a32', t: '#f6f0e2', r: '#3b4152', rt: 'hip', rh: 26, fl: 2, n: 10, gap: [106, 194] }) + portico(108, 84, 486, { cols: 4, h: 30 }) + tower(134, 32, 430, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#8a6a2a', bel: 2, top: 'dome', th: 24 }) + pines([[680, 190], [720, 230], [770, 200], [820, 240], [870, 210], [910, 190]], '#12331f'), false],
    scene(S) {
      // They still come to the game in yellow school buses. The eagle gets there first.
      S.wash('#0a2a5e', 1.5);
      const roll = S.kf('to{rotate:360deg}'), wheel = (x) => `<g style="transform-origin:${x}px 142px;animation:${roll} .5s linear infinite">${dot(x, 142, 24, '#15171d')}${dot(x, 142, 11, '#c9ced8')}${R(x - 2, 124, 4, 36, '#8d98ad')}</g>`;
      const bus = `${P('M8 134V34Q8 20 22 20H300Q314 20 316 34L324 74L372 84Q382 88 382 100V134Z', '#f5b51e')}${row(7, 24, 38, (x) => R(x, 36, 30, 34, '#22304a', 'rx="4"'))}${P('M292 36H306L314 74H292Z', '#22304a')}${R(8, 86, 374, 5, '#15171d')}${R(8, 108, 374, 5, '#15171d')}${R(0, 130, 388, 9, '#15171d')}${dot(374, 108, 8, '#fff6c8')}${text(160, 104, 17, '#15171d', 'GEORGIA SOUTHERN')}${wheel(74)}${wheel(324)}`;
      [0, 10, 20].forEach((d) => act(S, svg(bus, 390, 170), 340, 148, [[0, -400, 452], [18 + d, -400, 452], [62 + d * 1.4, 1300, 452], [100, 1300, 452]]));
      swoop(S, {}, { w: 480, y: 290 });
      chant(S, ['GATA!', 'GATA!'], { y: 38, size: 92, colors: ['#fff', '#bcd4ff'], at: 20, step: 12 });
      S.confetti(['#0a2a5e', '#a3aaae', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
