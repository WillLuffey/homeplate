/* Wright State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, loom, wolf, orb, line, act, svg, chant } = K;
  K.college('2750', {
    glow: '#0a4a2a', eyebrow: 'First in flight', icon: 'airplane', neon: ['#ffe08a', 'M60 200H540M60 340H540M140 200V340M240 200V340M360 200V340M460 200V340M140 200L240 340M240 200L140 340M360 200L460 340M460 200L360 340M300 340L340 420H260ZM40 250H100M40 290H100M500 250L560 230M500 290L560 310'],
    // Dayton's Wright Brothers Monument and Huffman Hill, a hangar lit for the night, and the campus tower.
    town: ['#04160c', '#ffe0a8', () => hall(20, 190, 510, { c: '#b8ac98', d: '#8a7e6a', t: '#e6dcc4', rt: 'flat', fl: 2, n: 7 }) + tower(210, 40, 400, { c: '#b8ac98', d: '#8a7e6a', t: '#e6dcc4', clk: 1, top: 'flat' }) + P('M740 600V510Q850 420 960 510V600Z', '#6a7488') + P('M770 600V530Q850 470 930 530V600Z', '#ffe0a8') + line('M810 600V506M850 600V498M890 600V506M770 560H930', '#4a5468', 4) + R(720, 380, 5, 220, '#c9ced8') + P('M724 384L764 394L724 406Z', '#ff8a3a'), false],
    scene(S) {
      // Two bicycle makers from Dayton, and a wolf who has never lost sight of them.
      S.wash('#0a7a44', 1.2);
      orb(S, 480, 420, 130, '#f0f6e0', { halo: 0.5 });
      loom(S, (a) => wolf(a, { f: '#8a949e', fd: '#56606a', m: '#f4f6f2', k: '#1a2420', iris: '#ffd23f' }), { scale: 0.42, y: 400 });
      const pr = S.kf('0%,100%{scale:1 1}50%{scale:1 .1}'), fl = S.kf('0%,100%{rotate:-4deg;translate:0 0}50%{rotate:3deg;translate:0 -16px}');
      act(S, `<div style="width:100%;height:100%;animation:${fl} 2.4s ease-in-out infinite">${svg(`${line('M40 40L330 30M50 110L340 100', '#f4ead2', 14)}${line('M40 40L330 30M50 110L340 100', '#c9b08a', 2)}${row(6, 60, 52, (x) => line(`M${x} 38L${x + 6} 108`, '#8a6a44', 4))}${row(5, 60, 52, (x) => line(`M${x} 38L${x + 58} 106M${x + 52} 37L${x + 6} 108`, '#c9ced8', 1.4))}${line('M200 106L420 84M200 130L420 84M150 150H300M170 110L180 150M270 106L276 150', '#8a6a44', 4)}${line('M400 64L440 60M404 92L444 88', '#f4ead2', 9)}${line('M60 76L-10 70M-4 30V112', '#8a6a44', 4)}${[20, 360].map((x) => `<ellipse cx="${x}" cy="72" rx="5" ry="40" fill="#a8743a" style="transform-origin:${x}px 72px;animation:${pr} .12s linear infinite"/>`).join('')}`, 450, 170)}</div>`, 420, 160, [[0, -600, 430], [8, -600, 430], [34, 80, 400], [62, 420, 350], [84, 1100, 130], [100, 1100, 130]]);
      chant(S, ['GO', 'RAIDERS!'], { y: 40, size: 88, colors: ['#ffe08a', '#a8ffc8'], step: 12 });
      S.confetti(['#007a33', '#cba052', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
