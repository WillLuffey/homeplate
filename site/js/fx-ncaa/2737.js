/* Winthrop's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, n, hall, tower, swoop, beacon, W, H, dot, chant } = K;
  K.college('2737', {
    glow: '#7a0a24', eyebrow: 'Rock the Hill', icon: 'microphone', neon: ['#ffe08a', 'guitarra'],
    // Tillman Hall's red Romanesque stone and its clock tower over Oakland Avenue in Rock Hill.
    town: ['#16060c', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#5a4a50' };
      return hall(20, 290, 480, { ...o, rt: 'hip', rh: 50, win: 'a', fl: 3, n: 11, gap: [120, 214] }) + tower(140, 56, 350, { ...o, clk: 1, bel: 2, win: 'a', top: 'pyr', th: 70 }) + [[60, 440], [250, 440]].map(([x, y]) => P(`M${x - 24} ${y + 24}L${x} ${y - 30}L${x + 24} ${y + 24}Z`, '#5a4a50')).join('') + hall(760, 200, 510, { ...o, rt: 'gable', rh: 46, win: 'a', fl: 2, n: 7 });
    }, false],
    scene(S) {
      // Amps to the top, lights across the sky, and the headliner flies itself in.
      S.wash('#b01a3a', 1.2);
      beacon(S, 300, 600, '#ffe08a', { wide: 50 }); beacon(S, 660, 600, '#ff9ab0', { wide: 50 });
      const th = S.kf('0%,100%{scale:1}50%{scale:1.14}');
      S.svg([250, 710].map((x) => [590, 500].map((b, i) => `<g>${R(x - 56, b - 86, 112, 88, '#15151c')}${R(x - 50, b - 80, 100, 76, '#2a2a34')}<g style="transform-origin:${x}px ${b - 42}px;animation:${th} .36s ease-in-out -${n(i * 0.18)}s infinite">${dot(x, b - 42, 32, '#0a0a10')}${dot(x, b - 42, 25, '#4a4a58')}${dot(x, b - 42, 10, '#ffe08a')}</g></g>`).join('')).join(''), 0, 0, W, H, '', false);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#b02a48', c2: '#7a0a24', fe: '#8a1230', ed: '#3a0410', tip: '#1c0208', arm: '#5a0a1c', armHi: '#ffd23f', tail: '#ffd23f', tailHi: '#fff0a0', band: '#7a0a24' }, { w: 560, y: 286 });
      chant(S, ['ROCK', 'THE', 'HILL!'], { y: 42, size: 82, colors: ['#ffe08a', '#fff'], step: 10 });
      S.confetti(['#660000', '#f0b51f', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
