/* Presbyterian's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, portico, dome, plant, line, dot, chant, burst, far } = K;
  K.college('2506', {
    glow: '#0a4aa0', eyebrow: 'Blue Hose, bare steel', icon: 'dagger', neon: ['#a8d8ff', 'bagpipes'],
    // Neville Hall's white dome over the plaza in Clinton.
    town: ['#051434', '#ffe0a8', (S) => hall(20, 290, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 11, gap: [110, 220] }) + R(128, 420, 74, 70, '#fff') + portico(112, 106, 470, { cols: 6, h: 36 }) + dome(165, 424, 42, { c: '#f4f6fa', t: '#fff', drum: 26 }) + line('M165 356V330', '#ffd23f', 4) + hall(760, 200, 510, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'gable', rh: 46, win: 'a', fl: 1, n: 7 }) + trees(S, [[720, 56]], '#1c3a2a'), false],
    scene(S) {
      // Claymores, each one as tall as the columns, coming down through the tartan one at a time.
      S.wash('#1a6ad0', 1.2);
      far(S, `<g opacity=".3">${row(14, 0, 74, (x, i) => R(x, 0, i % 2 ? 10 : 30, 600, i % 2 ? '#fff' : '#1a5ac0'))}${row(9, 0, 74, (y, i) => R(0, y, 960, i % 2 ? 10 : 30, i % 2 ? '#fff' : '#1a5ac0'))}</g>`);
      const clay = P('M24 90H46L40 300L35 326L30 300Z', '#dfe8f4') + P('M35 90H46L40 300L35 326Z', '#9aaac4') + P('M-16 62L32 84H38L86 62L90 72L44 98H26L-20 72Z', '#ffd23f') + dot(-18, 66, 9, '#ffd23f') + dot(88, 66, 9, '#ffd23f') + R(29, 16, 12, 72, '#0a3a8a') + row(5, 22, 13, (y) => line(`M29 ${y + 8}L41 ${y}`, '#a8d8ff', 3)) + dot(35, 10, 12, '#ffd23f');
      [[300, 12, 250], [480, 18, 300], [660, 24, 250]].forEach(([x, at, h], i) => plant(S, `<g transform="translate(0 0)">${clay}</g>`, 70, x, { at, h, lean: [-8, 0, 8][i], lit: 1 }));
      burst(S, 480, 560, ['#a8d8ff', '#fff'], 24, 22, 260);
      chant(S, ['GO', 'BLUE', 'HOSE!'], { y: 42, size: 82, colors: ['#a8d8ff', '#fff'], step: 10 });
      S.confetti(['#0060a9', '#862633', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
