/* Georgia State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, cat, LIT, hall, portico, dome, loom, rake, line, chant } = K;
  K.college('2247', {
    glow: '#0039a6', eyebrow: 'Our house, downtown', icon: 'black-cat', neon: ['#8fb8ff', 'bulb'],
    // Campus is downtown Atlanta: the Capitol's gold dome, 25 Park Place and the pencil-topped tower.
    town: ['#060f26', '#ffe0a8', () => R(20, 330, 60, 270, '#3a4a6a') + P('M20 330L50 290L80 330Z', '#4a5c80') + row(3, 28, 16, (x) => R(x, 346, 9, 240, LIT, 'opacity=".55"')) + R(92, 260, 66, 340, '#5a6a8a') + row(4, 100, 15, (x) => R(x, 276, 8, 310, LIT, 'opacity=".5"')) + P('M166 600V270L190 240L214 270V600Z', '#7a4a3a') + P('M176 262L190 190L204 262Z', '#e8b838') + line('M190 192V150', '#e8b838', 4) + row(3, 172, 13, (x) => R(x, 290, 8, 300, LIT, 'opacity=".6"')) + hall(690, 260, 530, { c: '#d8cdb4', t: '#f3ead6', rt: 'flat', fl: 2, n: 12, gap: [780, 860] }) + portico(782, 76, 516, { c: '#f3ead6', d: '#a89c80', cols: 4, h: 24 }) + dome(820, 492, 48, { drum: 40 }), false],
    scene(S) {
      // A panther the colour of midnight, with the whole city burning in its eyes.
      S.wash('#0039a6', 1.5);
      loom(S, (a) => cat(a, { st: '', f: ['#0b1022', '#17203c', '#22305a'], ear: '#0b1022', ch: '#2a3a68', br: '#1d2848', sh: '#080c18', lidc: '#17203c', iris: ['#e6f2ff', '#5aa0ff', '#0039a6'], nose: '#3a4468', mz: '#33457a', chin: '#33457a' }), { scale: 0.48 });
      rake(S, '#0039a6', '#cfe0ff');
      chant(S, ['LIGHT', 'IT', 'BLUE'], { y: 40, size: 80, colors: ['#8fb8ff', '#fff', '#8fb8ff'], step: 10 });
      S.confetti(['#0039a6', '#c60c30', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
