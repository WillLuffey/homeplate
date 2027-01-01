/* Coastal Carolina's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, palmRow, up, orb, breaker, rooster, line, dot, act, svg, chant, fill } = K;
  K.college('324', {
    glow: '#007073', eyebrow: 'Chants up', icon: 'rooster', neon: ['#7ff0ec', 'sunrise'],
    // The SkyWheel turning over the Grand Strand, and the Wall building's brick on the lake.
    town: ['#04181c', '#ffe0a8', (S) => hall(20, 190, 510, { rt: 'hip', fl: 2, n: 7, c: '#b0603e', r: '#2f6a6c', win: 'a' }) + P('M750 600L810 400L870 600H852L810 450L768 600Z', '#dfe5ee') + `<g style="transform-origin:810px 380px;animation:${S.kf('to{rotate:360deg}')} 14s linear infinite"><circle cx="810" cy="380" r="120" fill="none" stroke="#e9eef5" stroke-width="7"/><circle cx="810" cy="380" r="100" fill="none" stroke="#7ff0ec" stroke-width="3"/>${row(12, 0, 30, (a) => `<g transform="rotate(${a} 810 380)">${line('M810 380V260', '#c9ced8', 3)}${dot(810, 258, 10, '#7ff0ec')}</g>`)}</g>` + palmRow([[250, 190], [680, 160]]), false],
    scene(S) {
      // The proudest, loudest bird in the barnyard crows the sun up out of a teal Atlantic.
      orb(S, 480, 480, 170, '#ffb04a', { rays: true }); S.wash('#007073', 1.3);
      breaker(S, { c: '#008a8e', hi: '#7ff0ec' });
      act(S, svg(rooster({ f: '#00595c', fd: '#02383b', hack: '#b8934a', hi: '#1fb0b0', tail: ['#0b1c20', '#007073', '#b8934a'], leg: '#f5b921' }), 300, 300), 250, 250, [[0, 355, 680], [12, 355, 680], [22, 355, 322], [26, 355, 344], [48, 355, 344], [52, 340, 326, -8], [58, 355, 344], [68, 355, 344], [72, 340, 326, -8], [78, 355, 344], [90, 355, 344], [100, 355, 680]], { origin: '50% 90%' });
      chant(S, ['TEAL', 'NATION'], { y: 38, size: 86, colors: ['#7ff0ec', '#fff'], step: 12 });
      S.confetti(['#007073', '#b8934a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
