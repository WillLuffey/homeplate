/* Duquesne's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, line, act, svg, chant, far } = K;
  K.college('2184', {
    glow: '#041e42', eyebrow: 'Up the Bluff', icon: 'mountain-cableway', neon: ['#ff9aa8', 'crown'],
    // Old Main's turreted brick on the Bluff, with Pittsburgh's glass spires below.
    town: ['#060f24', '#ffe0a8', () => P('M-20 600V500H300L350 600Z', '#3a3a34') + `<g transform="translate(0 -100)">${hall(30, 220, 510, { c: '#a04a32', t: '#e6d8b8', r: '#4a5060', rt: 'mansard', rh: 40, win: 'a', fl: 3, n: 8 })}${tower(60, 44, 430, { c: '#a04a32', d: '#76331f', bel: 2, win: 'a', top: 'spire', th: 60 })}</g>` + P('M-20 600V500H300L350 600Z', '#4a4a40') + [[820, 56, 330], [884, 70, 380]].map(([x, w, y]) => R(x, y, w, 600 - y, '#4a6a90') + row(4, x + 4, w / 4, (q) => P(`M${q} ${y}L${q + w / 10} ${y - 34}L${q + w / 5} ${y}Z`, '#6a90b8'))).join(''), false],
    scene(S) {
      // Two red cars have been passing each other on this hillside since 1877.
      S.wash('#ba0c2f', 1.1);
      far(S, P('M340 600L700 300H820V600Z', '#2a3a34') + line('M330 606L716 292M372 620L758 306', '#8d98ad', 5) + row(14, 0, 1, (_, i) => line(`M${346 + i * 28} ${594 - i * 22.800}L${384 + i * 28} ${608 - i * 22.800}`, '#5a4634', 5)));
      const car = `${P('M0 20L120 20V86H0Z', '#c8202e')}${P('M-6 20Q60 -8 126 20Z', '#8a0e18')}${row(3, 10, 36, (x) => R(x, 32, 28, 26, '#ffe9a0'))}${R(0, 64, 120, 6, '#ffd23f')}${P('M4 86H116L96 118H60Z', '#3b4152')}`;
      [[0, 1], [1, -1]].forEach(([i, d]) => act(S, svg(car, 120, 118), 128, 126, d > 0 ? [[0, 270, 620], [6, 270, 620], [46, 620, 262], [54, 620, 262], [94, 270, 620], [100, 270, 620]] : [[0, 690, 268], [6, 690, 268], [46, 356, 540], [54, 356, 540], [94, 690, 268], [100, 690, 268]], { front: false, ease: 'ease-in-out' }));
      S.fireworks([[150, 120, '#ff6a7a', 0], [820, 120, '#7fb0ff', 0.7], [480, 70, '#fff', 1.3]]);
      chant(S, ['GO', 'DUKES!'], { y: 38, size: 92, colors: ['#ff9aa8', '#fff'], step: 12 });
      S.confetti(['#041e42', '#ba0c2f', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
