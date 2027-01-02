/* Northern Kentucky's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, strikes, forge, line, chant } = K;
  K.college('94', {
    glow: '#5a4a0a', eyebrow: 'Norse by north of the river', icon: 'national-park', neon: ['#ffe08a', 'M300 60L420 180L300 300L180 180ZM300 300L420 420L300 540L180 420ZM180 180L60 300L180 420M420 180L540 300L420 420M300 120V480'],
    // The Roebling Suspension Bridge's sandstone towers between Kentucky and Cincinnati's Carew and Great American towers.
    town: ['#100c04', '#ffe0a8', () => [[30, 60, 420], [100, 44, 470], [230, 60, 450]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a3444') + row(3, x + 7, w / 3.4, (q) => R(n(q), y + 14, 7, 580 - y, LIT, 'opacity=".4"'))).join('') + P('M156 600V370H166V330H204V370H214V600Z', '#c9a878') + P('M166 330L185 290L204 330Z', '#a8523a') + row(3, 164, 16, (x) => R(x, 382, 7, 214, '#5a4430')) + K.suspension(640, 980, 400, 548, '#7ab0e0'), false],
    scene(S) {
      // The hammer comes down on the river bank and the whole valley hears who lives on this side.
      S.wash('#b8921a', 1.2);
      forge(S, { base: P('M340 604Q360 540 420 528Q480 510 550 530Q610 544 620 604Z', '#4a5060') + P('M420 528Q480 510 550 530L530 556Q480 540 430 554Z', '#7a8498'), cs: ['#ffe08a', '#a8d8ff', '#fff'], tool: `${R(-60, 84, 180, 16, '#7a4a26')}${row(6, -50, 28, (x) => line(`M${x} 84L${x + 12} 100`, '#e8c84a', 4))}${P('M104 34H200L210 50V136L200 150H104L94 136V50Z', '#aab4c8')}${P('M150 34H200L210 50V136L200 150H150Z', '#7a86a0')}${line('M114 92L152 56L190 92L152 128ZM152 56V128', '#ffe08a', 5)}` });
      strikes(S, [120, 480, 840], '#ffe98a', { at: 20, every: 20 });
      chant(S, ['NORSE', 'UP!'], { y: 38, size: 94, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
