/* Radford's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, tower, portico, gallop, beast, line, chant, far } = K;
  K.college('2515', {
    glow: '#8a0a1a', eyebrow: 'Out of the Highlands', icon: 'sunrise-over-mountains', neon: ['#a8ffb8', 'M100 200H500M100 300H500M100 400H500M200 100V500M300 100V500M400 100V500M100 100H500V500H100ZM100 170H500M170 100V500'],
    // Radford's brick and white columns in the New River Valley, and the Blue Ridge behind.
    town: ['#14060a', '#ffe0a8', () => hall(20, 290, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 11, gap: [114, 212] }) + portico(114, 98, 474, { cols: 4, h: 34 }) + tower(146, 32, 410, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 28 }) + hall(740, 230, 520, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 26, fl: 2, n: 8 }), false],
    scene(S) {
      // Half a ton of ginger hair with six feet of horn, and no clear idea where the brakes are.
      S.wash('#c0142a', 1.2);
      far(S, P('M-20 600V470Q120 420 260 456Q420 390 560 440Q720 400 980 460V600Z', '#3a2a4a') + P('M-20 600V520Q200 470 420 510T980 500V600Z', '#24402e'));
      const fringe = row(11, 120, 20, (x, i) => line(`M${x} ${160 + (i % 2) * 6}q-4 16 -10 30`, ['#a8501a', '#d8782e'][i % 2], 9)) + row(7, 322, 11, (x, i) => line(`M${x} 50q${i % 2 ? 6 : -4} 22 ${i % 2 ? 2 : 6} 44`, ['#e88a3a', '#b85c20'][i % 2], 8));
      gallop(S, (k, i) => beast(k, { f: ['#c8682a', '#a84e1a'][i % 2], fd: '#7a3610', hi: '#f0a050', horn: '#f6ecd0' }) + fringe, { w: 430, y: 342, count: 2, gap: 440, t: 0.46, dust: '#a8d8a0' });
      chant(S, ['GO', 'HIGHLANDERS!'], { y: 46, size: 70, colors: ['#a8ffb8', '#fff'], step: 12 });
      S.confetti(['#c2011b', '#007a3d', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
