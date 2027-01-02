/* Northern Michigan's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, loom, aurora, line, chant } = K;
  K.college('128', {
    glow: '#0a5a34', eyebrow: 'Up in the U.P.', icon: 'canoe', neon: ['#ffe08a', 'spruce'],
    // The Superior Dome, the world's largest wooden dome, and Marquette's long iron ore dock on Lake Superior.
    town: ['#04160e', '#ffe0a8', () => P('M10 600V540Q40 420 170 410Q300 420 330 540V600Z', '#d8dfe6') + P('M170 410Q300 420 330 540V600H230Q250 460 170 410Z', '#aab4c2') + line('M170 410Q90 440 70 600M170 410Q140 470 140 600M170 410Q200 470 210 600M20 520Q170 480 320 520M40 470Q170 440 300 470', '#8a94a4', 3) + R(10, 560, 320, 40, '#0a5a34') + R(680, 430, 300, 24, '#6a6a72') + R(680, 454, 300, 90, '#4a4a54') + row(11, 690, 27, (x) => R(x, 454, 8, 146, '#33333c')) + row(8, 696, 36, (x) => line(`M${x} 470L${x - 20} 540`, '#8a8a94', 4)), false],
    scene(S) {
      // The lake is colder than it looks, the forest is deeper than it looks, and that is not a house cat.
      S.wash('#0a8a4a', 1.2);
      aurora(S, ['#5dffa0', '#ffe08a', '#a8ffe0']);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6a5a3e', '#b09a70', '#e0d0a8'], ear: '#3a3024', br: '#c4ae84', sh: '#5a4a30', ch: '#fffaf0', tuft: '#12100c', lidc: '#b09a70', iris: ['#f4ffc8', '#b8d83a', '#3a6a0a'] }), { scale: 0.44 });
      S.fall('snowflake', 20, 14, 32);
      chant(S, ['GO', 'WILDCATS!'], { y: 40, size: 84, colors: ['#ffe08a', '#a8ffc8'], step: 12 });
      S.confetti(['#095339', '#ffc425', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
