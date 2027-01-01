/* TCU's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, portico, risen, halves, eyeOf, horned, W, H, LOOP, line, dot, chant, burst, far, fill } = K;
  K.college('2628', {
    glow: '#4d1979', eyebrow: 'Riff, Ram, Bah, Zoo', icon: 'lizard', neon: ['#c9a0ff', 'lonestar'],
    // Sadler Hall's cream brick and red tile, and Fort Worth's skyline.
    town: ['#140826', '#ffe0a8', () => {
      const o = { c: '#e0cfa4', d: '#b5a37a', t: '#f4e8c8', r: '#a8482f' };
      return hall(10, 270, 500, { ...o, rt: 'hip', rh: 26, fl: 3, n: 11, gap: [100, 190] }) + portico(98, 94, 490, { c: '#f6f0e2', d: o.d, cols: 6, h: 30 }) + hall(720, 90, 440, { c: '#3a3266', t: '#5a5090', rt: 'flat', fl: 5, n: 4 }) + hall(820, 70, 390, { c: '#463c78', t: '#5a5090', rt: 'flat', fl: 6, n: 3 }) + hall(900, 60, 460, { c: '#342c5c', t: '#5a5090', rt: 'flat', fl: 4, n: 3 });
    }, false],
    scene(S) {
      // A horned frog does what a cornered horned frog really does: it shoots blood from its eyes.
      S.wash('#4d1979', 1.3);
      const spit = S.kf('0%,30%{stroke-dashoffset:520}42%,58%{stroke-dashoffset:0}68%,100%{stroke-dashoffset:-520}'), puff = S.kf('0%,24%{scale:1}30%{scale:1.06 .96}36%,66%{scale:.98 1.04}74%,100%{scale:1}');
      const half = `${P('M0 300Q90 292 170 330Q250 380 270 470Q280 560 230 610H0Z', '#a8865a')}${[[60, 300, -6], [130, 314, 12], [196, 352, 34], [244, 410, 58], [272, 480, 78]].map(([x, y, a], i) => `<path d="M-26 10Q0 ${[-120, -96, -84, -70, -56][i]} 8 ${[-130, -106, -92, -78, -62][i]}Q18 -40 26 10Z" fill="#d8c098" stroke="#6e5230" stroke-width="5" transform="translate(${x} ${y}) rotate(${a})"/>`).join('')}${P('M0 330Q80 324 130 360Q110 380 60 372Q20 368 0 372Z', '#c4a070')}${P('M0 372Q60 372 110 400Q90 470 40 486L0 490Z', '#bd9866')}${[[190, 420], [214, 470], [180, 480], [210, 530], [160, 540], [236, 510]].map(([x, y]) => P(`M${x - 9} ${y + 6}L${x} ${y - 14}L${x + 9} ${y + 6}Z`, '#e0cca4')).join('')}${eyeOf(128, 418, 36, '#e8b01e', '#a8865a', {}, '#2a1c10', 14)}${P('M84 380Q130 356 186 392Q140 386 92 402Z', '#6e5230')}${P('M0 520Q110 520 200 500Q170 556 90 566L0 570Z', '#5a3a22')}${P('M0 530Q90 532 180 512Q150 540 80 546L0 548Z', '#8a2a3a')}${P('M0 556Q110 560 190 516Q220 570 190 612H0Z', '#e6d4ae')}${dot(22, 458, 6, '#3a2616')}`;
      far(S, `<g style="transform-origin:480px 600px;animation:${puff} ${LOOP}s ease-in-out infinite"><g transform="translate(480 90) scale(.84)">${halves(half)}</g></g>`, risen(S, 340));
      S.svg([-1, 1].map((q) => line(`M${480 + q * 120} 440Q${480 + q * 300} 360 ${480 + q * 470} 560`, '#d0102e', 15).replace('/>', ` stroke-dasharray="520" style="animation:${spit} ${LOOP}s ease-in infinite"/>`)).join(''), 0, 0, W, H, '', true);
      [36, 50].forEach((a) => { burst(S, 100, 540, ['#d0102e', '#ff4a5e'], a, 8, 100); burst(S, 860, 540, ['#d0102e', '#ff4a5e'], a, 8, 100); });
      chant(S, ['GO', 'FROGS!'], { y: 38, size: 88, colors: ['#c9a0ff', '#fff'], step: 12 });
      S.confetti(['#4d1979', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
