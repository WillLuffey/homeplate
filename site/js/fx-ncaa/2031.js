/* Little Rock's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, n, LIT, water, helm, plant, spearOf, line, act, svg, chant, burst, far } = K;
  K.college('2031', {
    glow: '#6e2639', eyebrow: 'Trojans on the river', icon: 'helmet', neon: ['#ffc0c8', 'bridge'],
    // The Big Dam Bridge, longest of its kind built for walkers, and downtown Little Rock.
    town: ['#14060c', '#ffe0a8', () => [[20, 50, 420], [78, 60, 340], [146, 44, 390], [198, 56, 440]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a2a3a') + row(3, x + 7, w / 3.3, (q) => R(q, y + 12, 8, 560 - y, LIT, 'opacity=".5"'))).join('') + R(600, 486, 380, 12, '#c9ced8') + row(6, 620, 66, (x) => R(x, 498, 18, 102, '#8d98ad') + R(x - 4, 470, 26, 18, '#5c667c')) + line('M600 470H980', '#c9ced8', 3), false],
    scene(S) {
      // Crest first, out of the Arkansas River, with a spear either side and the bridge lights running through the colours.
      S.wash('#6e2639', 1.5);
      const hue = S.kf('0%,100%{opacity:.25}50%{opacity:1}');
      far(S, row(10, 600, 38, (x, i) => `<circle cx="${x}" cy="478" r="10" fill="${['#ff5a7a', '#ffd23f', '#5dffa0', '#5ab8ff', '#c08aff'][i % 5]}" style="animation:${hue} 1.2s ease-in-out -${n(i * 0.15)}s infinite"/>`));
      act(S, svg(helm({ crest: '#6e2639', cd: '#44121f', c: '#d8dce4', d: '#9aa2b2' }), 240, 240), 250, 250, [[0, 355, 700], [6, 355, 700], [20, 355, 340], [24, 355, 352], [84, 355, 352], [96, 355, 700], [100, 355, 700]], { ease: 'ease-out' });
      plant(S, spearOf('#5a3a22', '#e9eef5', '#6e2639'), 62, 250, { at: 22, h: 300 }); plant(S, spearOf('#5a3a22', '#e9eef5', '#6e2639'), 62, 650, { at: 26, h: 300, from: -1, lean: -7 });
      burst(S, 480, 560, ['#bfe8ff', '#fff'], 16, 18, 240);
      water(S, '#3a4a6a', 40);
      chant(S, ['LITTLE', 'ROCKS!'], { y: 40, size: 84, colors: ['#fff', '#ffc0c8'], step: 12 });
      S.confetti(['#6e2639', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
