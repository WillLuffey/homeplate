/* North Florida's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, pines, palmRow, swoop, orb, W, H, line, dot, chant } = K;
  K.college('2454', {
    glow: '#0a2a6a', eyebrow: 'Swoop, and then lunch', icon: 'fish', neon: ['#a8d0ff', 'wings'],
    // The Carpenter Library's glass front and the green at UNF, with the pines and palms that fill the preserve behind it.
    town: ['#051028', '#ffe0a8', () => pines([[30, 200], [70, 240]], '#12302a') + hall(90, 200, 480, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', fl: 3, n: 6 }) + R(150, 460, 80, 140, '#8fc0e0') + line('M150 495H230M150 530H230M150 565H230M176 460V600M204 460V600', '#fff', 3.5) + hall(740, 230, 500, { c: '#c9a878', d: '#96784c', t: '#f0e4cc', rt: 'flat', win: 'l', fl: 2, n: 7 }) + palmRow([[700, 190], [940, 210]]), false],
    scene(S) {
      // The fish had plans. An osprey hits the water at fifty miles an hour and does not care about plans.
      S.wash('#1a4ab0', 1.2);
      orb(S, 480, 400, 120, '#dfe9ff', { halo: 0.4 });
      const gulp = S.kf('0%,100%{rotate:-8deg}50%{rotate:10deg}');
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#3a2a22', c1: '#f6f0e6', c2: '#b8a890', fe: '#6a5446', ed: '#3a2a22', tip: '#1c1410', arm: '#4a382e', armHi: '#8a7260', tail: '#d8ccbc', tailHi: '#fff', band: '#3a2a22', bib: '#fff' }, { w: 620, y: 270 });
      S.svg(`<g style="transform-origin:480px 500px;animation:${gulp} .3s ease-in-out infinite">${P('M376 540Q430 496 510 512Q550 520 566 540L606 512Q596 540 606 572L566 546Q540 572 490 574Q420 574 376 540Z', '#8fa8c8')}${P('M376 540Q430 556 566 546Q540 572 490 574Q420 574 376 540Z', '#e8f0fa')}${dot(408, 534, 7, '#fff')}${dot(407, 534, 4, '#0a1030')}${line('M436 520Q446 540 436 560', '#5a7494', 4)}</g>`, 0, 0, W, H, '', false);
      chant(S, ['SWOOP', 'SWOOP!'], { y: 38, size: 86, colors: ['#a8d0ff', '#fff'], step: 12 });
      S.confetti(['#00246b', '#d9d9d9', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
