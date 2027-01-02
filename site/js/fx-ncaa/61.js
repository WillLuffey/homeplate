/* Georgia's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, columns, lights, trees, loom, bulldog, W, H, LOOP, line, chant } = K;
  K.college('61', {
    glow: '#ba0c2f', eyebrow: 'Between the hedges', icon: 'bell',
    neon: ['#ff3040', 'paw'],
    // The cast-iron Arch (three slim columns under a span), the white Chapel with its six Doric columns, and Sanford Stadium.
    town: ['#17070a', '#ffd9a0', (S) => {
      const iron = '#d9dde6';
      const theArch = R(40, 590, 180, 10, '#8d98ad') + columns(3, 62, 470, 64, 118, 10, iron)
        + R(52, 448, 156, 20, '#2b303c', `stroke="${iron}" stroke-width="3"`) + `<path d="M67 448Q131 380 195 448" fill="none" stroke="${iron}" stroke-width="9"/>`
        + line('M131 415V448M99 426L107 448M163 426L155 448', iron, 3);
      const chapel = R(726, 476, 208, 124, '#e9e4d6') + P('M714 476L830 420L946 476Z', '#f6f2e6') + R(716, 470, 228, 12, '#fffaf0')
        + R(742, 488, 176, 112, '#b9b3a4') + columns(6, 742, 490, 33, 104, 13, '#fffdf4') + R(812, 532, 36, 68, '#5a3a24');
      const stadium = P('M250 600V544Q480 512 710 544V600Z', '#6e1a20') + line('M250 544Q480 512 710 544', '#e9e4d6', 5) + lights(282, 452) + lights(678, 452);
      return stadium + theArch + chapel + trees(S, [[244, 26], [700, 26]], '#0c2a16');
    }, false],
    scene(S) {
      // Between the hedges: a great white bulldog in a spiked collar looks over them and barks.
      S.wash('#ba0c2f', 1.2);
      loom(S, (a) => bulldog(a), { scale: 0.43, x: 274, y: 262, hinge: 480 });
      const grow = S.kf('0%,4%{translate:0 80px}16%,88%{translate:0 0}98%,100%{translate:0 80px}');
      let hedge = '';
      for (let x = -10; x < 990; x += 26) hedge += `<circle cx="${x}" cy="${Math.round(576 + S.R(-6, 6))}" r="${Math.round(S.R(16, 22))}"/>`;
      S.svg(`<g fill="#1f5c2c">${hedge}<rect x="-10" y="578" width="980" height="30"/></g><g fill="#3f8f48">${Array.from({ length: 60 }, () => `<circle cx="${Math.round(S.R(0, 960))}" cy="${Math.round(S.R(568, 597))}" r="3.5"/>`).join('')}</g>`, 0, 0, W, H, `${grow} ${LOOP}s ease-out infinite`, true);
      chant(S, ['GO', 'DAWGS!', 'SIC', '’EM!'], { y: 40, size: 70, colors: ['#fff', '#ff4256'], step: 11 });
      S.confetti(['#ba0c2f', '#111', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
