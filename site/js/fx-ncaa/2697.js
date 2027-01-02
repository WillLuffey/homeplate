/* West Florida's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, palmRow, water, flyover, beacon, line, dot, act, svg, chant } = K;
  K.college('2697', {
    glow: '#0a3a8a', eyebrow: 'Chasing the fleece', icon: 'sailboat', neon: ['#a8f0c8', 'lighthouse'],
    // The black and white Pensacola Light, and the sugar sand and sea oats of the Gulf shore.
    town: ['#051230', '#ffe0a8', () => P('M-20 600V560Q140 536 320 570T980 556V600Z', '#f0e8d8') + P('M128 560L140 300H172L184 560Z', '#f4f4f0') + P('M136 400L140 300H172L176 400Z', '#1c1c24') + R(134, 288, 44, 12, '#1c1c24') + R(142, 258, 28, 30, '#ffe8a0') + P('M138 258L156 236L174 258Z', '#1c1c24') + hall(30, 90, 530, { c: '#f4f4f0', t: '#fff', rt: 'gable', rh: 26, fl: 1, n: 3, r: '#5a6070' }) + row(14, 220, 9, (x, i) => line(`M${x} 570q4 -30 ${(i % 3) * 5} -${36 + (i % 4) * 9}`, '#b8a868', 2.5)) + palmRow([[860, 170], [920, 210]]), false],
    scene(S) {
      // The Argo, fifty oars and a golden fleece at the masthead, out of Pensacola Bay with the jets saluting.
      S.wash('#1a6ac0', 1.3);
      beacon(S, 156, 272, '#ffe8a0', { wide: 60 });
      const row1 = S.kf('0%,100%{rotate:24deg}50%{rotate:-26deg}'), ride = S.kf('0%,100%{translate:0 0;rotate:-2deg}50%{translate:0 -10px;rotate:2deg}');
      act(S, `<div style="width:100%;height:100%;animation:${ride} 2s ease-in-out infinite">${svg(`${R(244, 20, 10, 190, '#6a4424')}${P('M130 40Q250 64 370 40Q392 110 366 164Q250 184 134 164Q108 110 130 40Z', '#fff6e0')}${P('M130 40Q250 64 370 40L374 62Q250 84 126 62ZM134 164Q250 184 366 164L370 146Q250 164 130 146Z', '#004c97')}${P('M214 84Q212 68 230 72Q238 60 250 70Q262 60 270 72Q288 68 286 84Q298 96 284 108Q288 128 270 128L262 142H238L230 128Q212 128 216 108Q202 96 214 84Z', '#ffcf3a')}${P('M226 84Q240 92 250 84Q260 92 274 84Q270 100 276 112Q262 118 250 110Q238 118 224 112Q230 100 226 84Z', '#e8a81e')}${P('M40 190Q90 210 250 210T430 184Q470 170 466 120Q500 150 480 200Q456 262 400 268H110Q60 262 40 220Q10 214 16 176Q24 190 40 190Z', '#8a4a24')}${P('M36 210Q90 226 250 226T462 196L470 214Q440 240 250 240T44 226Z', '#ffcf3a')}${dot(436, 214, 15, '#fff')}${dot(438, 214, 8, '#0a2a6a')}${row(9, 110, 36, (x, i) => `<g style="transform-origin:${x}px 236px;animation:${row1} .9s ease-in-out -${n(i * 0.05)}s infinite">${line(`M${x} 236L${x - 30} 306`, '#d8a868', 6)}${P(`M${x - 26} 292L${x - 42} 322L${x - 28} 326L${x - 20} 298Z`, '#fff6e0')}</g>`)}`, 500, 330)}</div>`, 470, 310, [[0, -700, 282], [5, -700, 282], [34, 230, 282], [68, 300, 282], [94, 1100, 282], [100, 1100, 282]]);
      water(S, '#1a7ab0', 44);
      flyover(S, { c: '#0a3aa0', d: '#06246a', trail: ['#f4f7fb', '#ffd23f'], count: 4, y: 84, w: 110, at: 12, dur: 34 });
      chant(S, ['GO', 'ARGOS!'], { y: 38, size: 94, colors: ['#a8f0c8', '#fff'], step: 12 });
      S.confetti(['#004c97', '#009639', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
