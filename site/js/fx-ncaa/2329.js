/* Lehigh's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, swoop, blaze, embers, W, H, LOOP, line, chant } = K;
  K.college('2329', {
    glow: '#4a2a14', eyebrow: 'Steel country', icon: 'factory', neon: ['#ffcf8a', 'hammers'],
    // Bethlehem Steel's five blast furnaces by the Lehigh, and the University Center's stone tower up the mountain.
    town: ['#120a06', '#ffe0a8', () => P('M-20 600V480Q140 420 330 560L360 600Z', '#22301f') + hall(40, 160, 490, { c: '#8f8a80', d: '#625e56', t: '#c9c3b6', r: '#4a5060', rt: 'gable', rh: 40, win: 'l', fl: 2, n: 5 }) + tower(100, 46, 380, { c: '#8f8a80', d: '#625e56', t: '#c9c3b6', clk: 1, bel: 2, win: 'l', top: 'crown' }) + row(5, 650, 64, (x, i) => P(`M${x} 600L${x + 8} ${380 + (i % 2) * 24}H${x + 38}L${x + 46} 600Z`, i % 2 ? '#5a4038' : '#6e4c40') + R(x + 14, 340 + (i % 2) * 24, 18, 44, '#4a342c') + line(`M${x + 23} ${350 + (i % 2) * 24}Q${x + 60} ${330 + (i % 2) * 24} ${x + 62} 470`, '#4a342c', 9)) + R(640, 560, 340, 40, '#2a1c16'), false],
    scene(S) {
      // The furnaces went cold in 1995. The hawk remembers how to light them.
      S.wash('#c05a14', 1.1);
      blaze(S, 800, 300, { front: false, y: 560 });
      swoop(S, {}, { w: 600, y: 306 });
      const pour = S.kf('0%,14%{scale:1 0}26%,84%{scale:1 1}94%,100%{scale:1 0}'); S.svg(`<g style="transform-origin:0 600px;animation:${pour} ${LOOP}s ease-out infinite">${P('M-20 604V582Q240 570 480 584T980 580V604Z', '#ff8a1f')}${P('M-20 604V592Q240 584 480 594T980 590V604Z', '#ffe98a')}</g>`, 0, 0, W, H, '', true);
      embers(S, 480, 570, ['#ffd23f', '#ff6a1f', '#fff'], 44, 470);
      chant(S, ['GO', 'LEHIGH!'], { y: 38, size: 90, colors: ['#ffcf8a', '#fff'], step: 12 });
      S.confetti(['#653819', '#fff', '#ffcf8a'], 12);
    },
  });
})(window.HP.fxKit);
