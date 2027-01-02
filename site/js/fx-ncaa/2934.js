/* Cal State Bakersfield's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, puffs, roadrunner, W, H, LOOP, line, act, svg, chant, far, text } = K;
  K.college('2934', {
    glow: '#003594', eyebrow: 'Beep and gone', icon: 'oil-drum', neon: ['#ffd24d', 'guitarra'],
    // Pumpjacks nodding in the Kern River field, and the library on the edge of it.
    town: ['#061232', '#ffe0a8', (S) => hall(20, 200, 510, { c: '#c9a884', d: '#98784e', rt: 'flat', fl: 2, n: 7 }) + [[690, 1, 0], [840, 0.8, 1.2]].map(([x, k, d]) => `<g transform="translate(${x} 600) scale(${k})">${P('M0 0L26 -110H34L60 0Z', '#8d98ad')}<g style="transform-origin:30px -112px;animation:${S.kf('0%,100%{rotate:-13deg}50%{rotate:13deg}')} 2.4s ease-in-out -${d}s infinite">${R(-50, -120, 150, 14, '#ffc72c')}${P('M96 -140Q124 -112 100 -78L90 -80V-136Z', '#ffc72c')}${R(-66, -124, 26, 44, '#c0392b')}${line('M108 -96V-10', '#dfe5ee', 3)}</g>${R(-70, -10, 200, 10, '#3b4152')}</g>`).join(''), false],
    scene(S) {
      // Blue streak, puff of dust, sign still spinning. It was here a second ago.
      S.wash('#ffc72c', 0.9);
      far(S, P('M-20 600V490Q200 460 420 484Q700 450 980 480V600Z', '#8a5a34') + line('M-20 560H980', '#ffd23f', 4));
      const art = svg(roadrunner(S, { f: '#1f4fb0', fd: '#0a2a70', crest: '#ffc72c', hi: '#8fb8ff' }), 340, 240);
      act(S, art, 380, 268, [[0, -560, 340], [6, -560, 340], [24, 250, 340], [27, 320, 340, -10], [44, 320, 340], [47, 290, 340, 8], [53, 1400, 340], [100, 1400, 340]]);
      act(S, `<div style="scale:-1 1">${art}</div>`, 200, 141, [[0, 1100, 450], [60, 1100, 450], [72, -400, 450], [100, -400, 450]]);
      puffs(S, '#e8d0a0', 90, 520, 16);
      const spin = S.kf('0%,50%{scale:1 1}54%{scale:-1 1}58%{scale:1 1}62%{scale:-1 1}68%{scale:1 1}76%{scale:-1 1}86%,100%{scale:1 1}');
      S.svg(`${R(606, 470, 8, 130, '#8d98ad')}<g style="transform-origin:610px 450px;animation:${spin} ${LOOP}s linear infinite">${P('M610 400L660 450L610 500L560 450Z', '#ffc72c')}${P('M610 410L650 450L610 490L570 450Z', '#15151c')}${text(610, 462, 34, '#ffc72c', 'CSUB')}</g>`, 0, 0, W, H, '', false);
      chant(S, ['GO', '’RUNNERS!'], { y: 40, size: 82, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#003594', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
