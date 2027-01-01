/* New Mexico's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, ground, drift, loom, wolf, line, chant, far } = K;
  K.college('167', {
    glow: '#ba0c2f', eyebrow: 'Everyone\'s a Lobo', icon: 'hot-pepper', neon: ['#ff8a9a', 'M300 40Q480 40 490 210Q480 330 370 420H230Q120 330 110 210Q120 40 300 40ZM300 40Q200 200 260 420M300 40Q400 200 340 420M115 190Q300 250 485 190M240 420L255 490M360 420L345 490M245 490H355V560H245Z'],
    // Zimmerman Library's Pueblo Revival terraces, with the Sandias going pink.
    town: ['#1f0a0c', '#ffe0a8', () => {
      const a = '#c98a5a', d = '#9c6238';
      return P('M10 600V520Q10 510 20 510H60V480Q60 470 70 470H120V400Q120 388 132 388H190Q202 388 202 400V450H240Q250 450 250 460V500H290Q300 500 300 510V600Z', a) + P('M180 388H190Q202 388 202 400V450H240Q250 450 250 460V500H290Q300 500 300 510V600H284V514H236V464H186Z', d) + row(8, 16, 36, (x) => line(`M${x} 530h14`, '#5a3420', 6)) + row(3, 130, 24, (x) => R(x, 420, 13, 30, '#ffe0a8')) + row(4, 74, 50, (x) => R(x, 490, 12, 26, '#ffe0a8')) + R(140, 540, 36, 60, '#3a1e12') + P('M130 540H186L180 530H136Z', '#5a3420');
    }, false],
    scene(S) {
      // Balloon Fiesta at first light, and a lobo howling the mass ascension off the ground.
      far(S, P('M-20 600V470L60 440L140 450L230 400L330 420L430 370L520 390L620 350L720 380L820 360L900 400L980 390V600Z', '#c0607a') + P('M-20 600V520L120 500L260 480L420 470L600 450L780 460L980 470V600Z', '#8a3f5a'));
      S.wash('#ff8a5a', 1.8);
      const bag = (c1, c2) => `${P('M50 0Q100 2 100 50Q96 86 66 112H34Q4 86 0 50Q0 2 50 0Z', c1)}${P('M50 0Q30 50 42 112H34Q4 86 0 50Q0 2 50 0ZM50 0Q70 50 58 112H66Q82 98 90 80Q94 30 50 0Z', c2)}${line('M36 112L42 128M64 112L58 128', '#e9dcc0', 2)}${R(40, 128, 20, 14, '#7a4a2a')}${P('M44 126Q50 104 56 126Z', '#ffd23f')}`;
      [['#ba0c2f', '#fff'], ['#2aa8a0', '#ffd23f'], ['#f08a2a', '#7a2a8a'], ['#c9ced8', '#ba0c2f']].forEach(([c1, c2]) => drift(S, bag(c1, c2), 100, 142, 4, { lo: 54, hi: 110, rise: true, tilt: 4, dur: [5, 8] }));
      loom(S, (x) => wolf(x, { f: '#9a8a7a', fd: '#665648', k: '#3a2e28', m: '#fbf2e4' }), { scale: 0.44 });
      chant(S, ['WOOF!', 'WOOF!', 'WOOF!'], { y: 40, size: 76, colors: ['#fff', '#ff8a9a', '#fff'], step: 9 });
      S.confetti(['#ba0c2f', '#c9ced8'], 12);
    },
  });
})(window.HP.fxKit);
