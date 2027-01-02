/* Butler's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, hall, drift, loom, bulldog, LOOP, dot, chant, far, text } = K;
  K.college('2086', {
    glow: '#13294b', eyebrow: 'The Butler way', icon: 'dog-face', neon: ['#9fd0ff', 'planet'],
    // Hinkle Fieldhouse's brick barn with its bank of windows, and Holcomb Observatory's dome.
    town: ['#081428', '#ffe0a8', () => R(10, 470, 270, 130, '#a04a32') + P('M10 470Q145 380 280 470Z', '#c98a62') + row(7, 42, 28, (x) => arch(x, 430 - 0, 20, 34, LIT)) + row(10, 20, 26, (x) => R(x, 490, 16, 40, LIT)) + text(145, 560, 24, '#f6f0e2', 'HINKLE') + R(0, 466, 290, 8, '#e6d8b8') + hall(760, 170, 540, { c: '#c9bfa4', rt: 'flat', fl: 1, n: 6 }) + R(806, 470, 78, 70, '#c9bfa4') + `<path d="M800 470Q806 410 845 408Q884 410 890 470Z" fill="#8d98ad"/>` + P('M838 410H852V470H838Z', '#15171d'), false],
    scene(S) {
      // Afternoon light falls through the high windows of the old barn and lands on one very sure of himself dog.
      S.wash('#13294b', 1.5);
      const lit = S.kf('0%,8%{opacity:0}24%{opacity:.5}60%{opacity:.34}90%{opacity:.5}100%{opacity:0}');
      far(S, row(6, 0, 1, (_, i) => `<g style="animation:${lit} ${LOOP}s ease-in-out infinite">${P(`M${250 + i * 60} 360H${292 + i * 60}L${420 + i * 90} 620H${330 + i * 90}Z`, '#ffe9b0', 'opacity=".6"')}</g>`));
      loom(S, (a) => bulldog(a, { f: '#f3efe8', fd: '#c9c2b8', p: '#7d6a5a', collar: '#13294b', stud: '#9fd0ff' }), { scale: 0.47, hinge: 480 });
      drift(S, dot(10, 10, 5, '#ffe9b0'), 20, 20, 30, { lo: 6, hi: 14, rise: true, dur: [5, 9] });
      chant(S, ['GO', 'DAWGS!'], { y: 38, size: 90, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#13294b', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
