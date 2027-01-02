/* UC Davis's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, pass, gallop, horse, line, dot, svg, chant, text } = K;
  K.college('302', {
    glow: '#022851', eyebrow: 'Aggie blue', icon: 'bicycle', neon: ['#ffd24d', 'tractor'],
    // The water tower on the Davis skyline, Mrak Hall, and one of Arneson's Eggheads face down in a book.
    town: ['#061428', '#ffe0a8', () => line('M80 600L96 420M190 600L174 420M135 600V420M86 540H184M92 480H178', '#c9ced8', 7) + P('M70 420Q60 330 135 322Q210 330 200 420Q135 444 70 420Z', '#f3f5f8') + P('M170 328Q212 344 200 420Q180 430 156 433Q186 390 170 328Z', '#c0c8d4') + text(130, 394, 30, '#022851', 'UC DAVIS') + R(740, 420, 200, 180, '#c9bfa8') + row(5, 752, 38, (x) => R(x, 434, 24, 150, '#3a4a6a')) + R(730, 410, 220, 14, '#e6dcc4') + P('M610 600Q600 520 660 516Q724 520 716 600Z', '#f6f4ee') + P('M690 524Q722 546 716 600H694Q704 560 690 524Z', '#cfccc2') + dot(646, 560, 5, '#8a877c') + line('M630 584Q646 592 664 584', '#8a877c', 4), false],
    scene(S) {
      // A thousand bikes, one roundabout, no brakes. A blue thoroughbred goes through the middle.
      S.wash('#022851', 1.5);
      const turn = S.kf('to{rotate:360deg}');
      const bike = (c) => `${[40, 150].map((x) => `<g style="transform-origin:${x}px 86px;animation:${turn} .7s linear infinite"><circle cx="${x}" cy="86" r="33" fill="none" stroke="#dfe5ee" stroke-width="6"/>${row(3, 0, 60, (a) => line(`M${x} 54V118`, '#8d98ad', 2).replace('<path', `<path transform="rotate(${a} ${x} 86)"`))}</g>`).join('')}${line('M40 86L70 36H130L92 86ZM70 36L92 86M130 36L150 86M124 16L130 36M112 16H130M62 24H84M70 36V26', c, 7)}`;
      ['#ffbf00', '#5ab0ff', '#fff', '#ffbf00', '#ff6a5a'].forEach((c, i) => pass(S, svg(bike(c), 190, 124), 150, 98, 498 - (i % 2) * 26, { from: 3 + i * 9, to: 46 + i * 9, right: i % 2 === 0, hop: 0.6, bob: 4 }));
      gallop(S, (k) => horse(k, { f: '#3a6ab0', fd: '#1f4480', hi: '#7aa8e8', mane: '#ffbf00', hoof: '#0c1a30' }), { w: 370, y: 372, t: 0.42, dust: '#9fc0e8' });
      chant(S, ['GO', 'AGS!'], { y: 38, size: 94, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#022851', '#ffbf00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
