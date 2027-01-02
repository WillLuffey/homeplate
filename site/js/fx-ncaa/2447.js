/* Nicholls's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, n, hall, tower, portico, water, gator, line, dot, act, svg, chant, far } = K;
  K.college('2447', {
    glow: '#8a0a1a', eyebrow: 'Down the bayou', icon: 'crocodile', neon: ['#ffb8b0', 'oars'],
    // Elkins Hall's white columns in Thibodaux, with Bayou Lafourche and its cypress across the road.
    town: ['#120608', '#ffe0a8', () => hall(20, 280, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 34, fl: 2, n: 10, gap: [106, 214] }) + portico(108, 104, 478, { cols: 6, h: 36 }) + tower(146, 28, 416, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, top: 'dome', th: 26 }) + [[740, 250], [820, 290], [910, 260]].map(([x, h]) => P(`M${x - 22} 600Q${x - 8} 560 ${x - 7} ${600 - h * 0.6}L${x - 4} ${600 - h}H${x + 4}L${x + 7} ${600 - h * 0.6}Q${x + 8} 560 ${x + 22} 600Z`, '#4a3a34') + [[0, 74], [34, 60], [74, 50]].map(([d, w]) => `<ellipse cx="${x}" cy="${600 - h + d}" rx="${w}" ry="17" fill="#24402e"/>` + row(6, x - w + 8, w / 3, (q, i) => line(`M${n(q)} ${600 - h + d + 8}v${22 + (i % 3) * 12}`, '#8a9a84', 3))).join('')).join(''), false],
    scene(S) {
      // Red eyes at the waterline, first two, then twenty. The bayou always did have good attendance.
      S.wash('#b81a2a', 1.2);
      const blinkE = S.kf('0%,90%,100%{scale:1 1}95%{scale:1 .1}');
      far(S, row(9, 330, 42, (x, i) => { const y = 500 - (i % 3) * 30; return [0, 16].map((d) => `<g style="transform-origin:${x + d}px ${y}px;animation:${blinkE} ${n(2 + (i % 4) * 0.5)}s linear -${n(i * 0.4)}s infinite">${dot(x + d, y, 6, '#ff3a2a')}${dot(x + d, y, 2.5, '#ffe08a')}</g>`).join(''); }));
      act(S, svg(gator(S, { f: '#4a6a3a', fd: '#2e4426', hi: '#7a9a54' }), 520, 260), 620, 310, [[0, -1100, 372], [6, -1100, 372], [20, 110, 346], [58, 180, 346], [82, 260, 352], [97, 260, 700], [100, 260, 700]], { ease: 'ease-out' });
      water(S, '#3a2a2a', 42);
      chant(S, ['GEAUX', 'COLONELS!'], { y: 42, size: 74, colors: ['#ffb8b0', '#fff'], step: 12 });
      S.confetti(['#c8102e', '#8a8d8f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
