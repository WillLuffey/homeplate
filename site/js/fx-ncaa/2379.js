/* Maryland Eastern Shore's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { row, hall, tower, portico, water, swoop, orb, W, H, line, chant } = K;
  K.college('2379', {
    glow: '#6a1420', eyebrow: 'Hawk pride', icon: 'hawk', neon: ['#ffc8b0', 'oars'],
    // Brick halls at Princess Anne, and the tall marsh grass that runs out to the Chesapeake.
    town: ['#140608', '#ffe0a8', () => hall(20, 250, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [104, 186] }) + portico(106, 78, 484, { cols: 4, h: 28 }) + tower(128, 34, 410, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#4a5060', bel: 2, top: 'dome', th: 30 }) + hall(760, 200, 520, { c: '#a8523a', t: '#f6f0e2', rt: 'hip', rh: 24, fl: 2, n: 7 }), false],
    scene(S) {
      // Low tide, red sky, and something skims the grass fast enough to lay it flat.
      orb(S, 480, 420, 140, '#ff7a5a'); S.wash('#a01a28', 1.3);
      water(S, '#3a2a4a', 64);
      const lean = S.kf('0%,100%{transform:skewX(-4deg)}40%{transform:skewX(-26deg)}'); S.svg(`<g style="transform-origin:0 600px;animation:${lean} 1.9s ease-in-out infinite">${row(54, -10, 18, (x, i) => line(`M${x} 610Q${x + 4} 560 ${x + 10} ${500 + (i % 5) * 14}`, i % 2 ? '#8a7a3a' : '#5f6a30', 5))}</g>`, 0, 0, W, H, '', true);
      swoop(S, { c1: '#a84a3a', c2: '#7a2a24', fe: '#8a5a3a' }, { w: 580, y: 300 });
      chant(S, ['GO', 'HAWKS!'], { y: 38, size: 92, colors: ['#ffc8b0', '#fff'], step: 12 });
      S.confetti(['#7a1420', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
