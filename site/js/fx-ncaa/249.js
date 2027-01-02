/* North Texas's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, swoop, line, chant } = K;
  K.college('249', {
    glow: '#00853e', eyebrow: 'Mean Green', icon: 'saxophone', neon: ['#5dffa0', 'horn'],
    // The Hurley Administration Building's clock tower, and the wind turbines beside the stadium.
    town: ['#04180d', '#ffe0a8', (S) => {
      const o = { c: '#c98a5a', d: '#a06a40', t: '#f0e2c6', r: '#a8482f' };
      return hall(20, 260, 500, { ...o, rt: 'hip', rh: 24, fl: 3, n: 10 }) + tower(116, 52, 340, { ...o, clk: 1, bel: 2, top: 'pyr', th: 50, slits: 2 }) + [[720, 280], [820, 320], [920, 300]].map(([x, y], i) => line(`M${x} 600V${y}`, '#e9eef5', 7) + `<g style="transform-origin:${x}px ${y}px;animation:${S.kf('to{rotate:360deg}')} ${2.2 + i * 0.4}s linear infinite">${[0, 120, 240].map((a) => P(`M${x - 5} ${y}L${x - 2} ${y - 92}H${x + 2}L${x + 7} ${y}Z`, '#f6f8fb', `transform="rotate(${a} ${x} ${y})"`)).join('')}</g>`).join('');
    }, false],
    scene(S) {
      // A green eagle stoops over Denton while the One O'Clock Lab Band plays it down.
      S.wash('#00853e', 1.3);
      swoop(S, { fe: '#1f9a54', ed: '#04351a', tip: '#04351a', c1: '#2cb868', c2: '#0f7a3c', arm: '#0a5a2c', armHi: '#4ce08a', bars: 1, tail: '#fff', tailHi: '#dfe6f0', band: '#0a5a2c', chest: '#0f7a3c', side: '#0a5a2c', streak: '#4ce08a', hd: '#fff', hdEdge: '#04351a', brow: '#c9f0d8', bib: '#e9fff2', beak: '#f5b921' }, { w: 560 });
      S.rise('musical-note', 12, 26, 50); S.pulse('trumpet', 30, 470, 110, 12, 0.5); S.pulse('trumpet', 820, 470, 110, 12, 0.5, 0.25);
      chant(S, ['MEAN', 'GREEN!'], { y: 38, size: 88, colors: ['#5dffa0', '#fff'], step: 12 });
      S.confetti(['#00853e', '#fff', '#111'], 16);
    },
  });
})(window.HP.fxKit);
