/* Bowling Green's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, portico, swoop, line, dot, act, svg, chant, burst } = K;
  K.college('189', {
    glow: '#fd5000', eyebrow: 'Ay Ziggy Zoomba', icon: 'falcon', neon: ['#ffb080', 'wings'],
    // University Hall's columns, and the turbines turning over flat Ohio fields.
    town: ['#1a0a04', '#ffe0a8', (S) => hall(20, 260, 490, { c: '#c98a5a', t: '#ece0c8', r: '#8a5a3a', rt: 'hip', rh: 26, fl: 3, n: 11, gap: [100, 196] }) + portico(98, 100, 484, { c: '#ece0c8', d: '#a06a40', cols: 4, h: 30 }) + [[680, 330], [770, 280], [870, 310]].map(([x, y], i) => line(`M${x} 600V${y}`, '#dfe5ee', 7) + `<g style="transform-origin:${x}px ${y}px;animation:${S.kf('to{rotate:360deg}')} ${2 + i * 0.5}s linear infinite">${[0, 120, 240].map((a) => P(`M${x - 5} ${y}L${x - 2} ${y - 100}H${x + 2}L${x + 7} ${y}Z`, '#f6f8fb', `transform="rotate(${a} ${x} ${y})"`)).join('')}</g>`).join(''), false],
    scene(S) {
      // The fastest thing alive comes straight down, pulls out over the turf and does it again.
      S.wash('#fd5000', 1.2);
      const pal = { fe: '#c9b8a4', ed: '#3a2a20', tip: '#2a1c14', c1: '#8a7a70', c2: '#5f5048', arm: '#4a3a34', armHi: '#8a7a70', bars: 4, tail: '#8a7a70', tailHi: '#c9b8a4', band: '#2a1c14', chest: '#f6ead6', side: '#8a6a50', streak: '#4a3024', hd: '#3a2a24', hdEdge: '#1a100c', brow: '#5f5048', bib: '#fff6e6', iris: '#3a1a0a', cere: '#ffb02e' };
      swoop(S, pal, { w: 500 });
      const tuck = svg(`${P('M10 6Q60 16 120 60L210 110Q232 122 240 140Q224 148 200 140Q130 128 78 96Q30 60 10 6Z', '#4a3a34')}${P('M60 44Q130 76 214 130Q140 120 88 90Z', '#8a7a70')}${P('M120 96Q170 122 224 140Q180 148 138 124Z', '#f6ead6')}${P('M232 130L252 148L234 146Z', '#ffb02e')}${dot(222, 126, 4, '#15100c')}${line('M-60 -30L14 14M-40 -60L30 10M-80 -6L8 24', '#ffb080', 4)}`, 260, 160);
      act(S, tuck, 260, 160, [[0, -700, -500], [3, -700, -500], [13, 300, 300], [18, 620, 430, -40], [26, 1400, 200, -60], [100, 1400, 200, -60]]);
      burst(S, 560, 590, ['#ffb080', '#8a5a3a', '#fff'], 16, 16, 200);
      chant(S, ['AY', 'ZIGGY', 'ZOOMBA!'], { y: 42, size: 72, colors: ['#fff', '#ffb080', '#fff'], step: 9 });
      S.confetti(['#fd5000', '#4f2c1d', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
