/* Michigan Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, loom, wolf, aurora, W, H, line, chant } = K;
  K.college('2392', {
    glow: '#3a3a10', eyebrow: 'Copper Country', icon: 'snowman', neon: ['#ffe08a', 'drill'],
    // Houghton's Portage Lake Lift Bridge, and the Quincy No. 2 shaft-rockhouse up on the hill.
    town: ['#0c0c06', '#ffe0a8', () => P('M60 600V470L110 430H160L240 600Z', '#6a4030') + P('M60 470L110 430V380L150 350L176 380V430Z', '#7c4a38') + P('M150 430L176 380L260 600H200Z', '#4a2c22') + row(3, 76, 26, (x) => R(x, 500, 14, 20, LIT)) + R(20, 560, 280, 40, '#3a2a24') + R(600, 520, 380, 12, '#98a4b8') + [700, 860].map((x) => R(x, 330, 34, 270, '#8a98b0') + R(x + 22, 330, 12, 270, '#64728a') + line(`M${x} 360L${x + 34} 420M${x + 34} 360L${x} 420M${x} 430L${x + 34} 490M${x + 34} 430L${x} 490`, '#4a566c', 3) + P(`M${x - 4} 330L${x + 17} 300L${x + 38} 330Z`, '#8a98b0')).join('') + R(734, 440, 126, 26, '#98a4b8') + row(5, 738, 25, (x) => line(`M${x} 466L${x + 12} 440L${x + 25} 466`, '#4a566c', 3)), false],
    scene(S) {
      // Two hundred inches of snow a year. The dogs consider that a light dusting.
      S.wash('#a8901a', 1.1);
      aurora(S, ['#ffe08a', '#a8ffd0', '#ffd0a0']);
      loom(S, (a) => wolf(a, { f: '#22242c', fd: '#101218', m: '#fbfbf6', k: '#0a0a0e', iris: '#8ad8ff', ear: '#0a0a0e' }), { scale: 0.45 });
      S.svg(P('M-20 620V576Q160 552 300 580T620 578T980 562V620Z', '#f6f8fc'), 0, 0, W, H, '', true);
      S.fall('snowflake', 26, 14, 34);
      chant(S, ['GO', 'HUSKIES!'], { y: 40, size: 90, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#ffcd00', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
