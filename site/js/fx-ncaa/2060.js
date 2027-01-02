/* Bentley's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { row, trees, n, hall, tower, portico, swoop, chant, far } = K;
  K.college('2060', {
    glow: '#0a3a7a', eyebrow: 'Falcons at terminal speed', icon: 'stopwatch', neon: ['#ffd88a', 'wings'],
    // Bentley's Baker Library and its white clock tower on the hill in Waltham.
    town: ['#051230', '#ffe0a8', (S) => hall(20, 290, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 34, win: 'a', fl: 3, n: 11, gap: [114, 212] }) + portico(114, 98, 476, { cols: 4, h: 34 }) + tower(143, 40, 390, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 34 }) + hall(750, 220, 520, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 7 }) + trees(S, [[715, 46]], '#1c3a2a'), false],
    scene(S) {
      // Two hundred and forty miles an hour, straight down. The brakes are feathers.
      S.wash('#1a5ab8', 1.3);
      const streak = S.kf('0%{translate:0 -700px;opacity:0}20%{opacity:.8}100%{translate:0 700px;opacity:0}');
      far(S, row(16, 190, 40, (x, i) => `<path d="M${x} 0V${160 + (i % 4) * 60}" stroke="${i % 3 ? '#8fc4ff' : '#ffd88a'}" stroke-width="${3 + (i % 3) * 2}" stroke-linecap="round" style="animation:${streak} ${n(0.5 + (i % 5) * 0.09)}s linear -${n(i * 0.13)}s infinite"/>`));
      swoop(S, { hd: '#2a3448', hdEdge: '#10182a', brow: '#4a5a78', c1: '#8a9ab8', c2: '#4a5a78', fe: '#5a6a8a', ed: '#1c263a', tip: '#0c1424', arm: '#2a3448', armHi: '#c9d6ec', tail: '#c9d2e2', tailHi: '#fff', band: '#1c263a', bib: '#fff', chest: '#f4ead8', side: '#8a9ab8', streak: '#2a3448' }, { w: 620, y: 274 });
      chant(S, ['GO', 'FALCONS!'], { y: 40, size: 88, colors: ['#ffd88a', '#a8d0ff'], step: 12 });
      S.confetti(['#0075be', '#dda400', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
