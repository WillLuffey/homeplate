/* Old Dominion's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, volley, cat, LIT, hall, water, up, loom, guns, H, LOOP, dot, chant, text } = K;
  K.college('295', {
    glow: '#003057', eyebrow: 'Reign on', icon: 'ship', neon: ['#9fd0ff', 'crown'],
    // Downtown Norfolk's waterfront, and the brick of Kaufman Mall with its lion fountain.
    town: ['#061426', '#ffe0a8', () => hall(20, 200, 520, { c: '#b06a48', rt: 'flat', fl: 2, n: 8 }) + R(70, 400, 70, 130, '#c98a62') + row(4, 78, 15, (x) => R(x, 410, 8, 110, LIT, 'opacity=".6"')) + [[690, 50, 360], [750, 60, 300], [820, 46, 340], [876, 60, 400]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3c5e') + row(3, x + 7, w / 3.3, (q) => R(q, y + 12, 8, 560 - y, LIT, 'opacity=".45"'))).join(''), false],
    scene(S) {
      // A battleship swings its big guns round from the pier and a silver-maned lion gives the order.
      S.wash('#7c9fc4', 0.9);
      loom(S, (a) => cat(a, { st: '', f: ['#8a6a44', '#c09a66', '#e0c08e'], ear: '#8a6a44', br: '#c9a672', sh: '#8a6a44', ch: '#fff6ea', lidc: '#c09a66', iris: ['#e6f6ff', '#6ab8ff', '#0a4a8a'], mane: '#a9b8cc', maneD: '#4a6080' }), { scale: 0.4 });
      const gun = (x, y, d) => `<g style="transform-origin:${x}px ${y}px;animation:${S.kf(`0%,12%{rotate:0deg}18%,80%{rotate:${-16 * d}deg}90%,100%{rotate:0deg}`)} ${LOOP}s ease-in-out infinite">${[0, 12].map((q) => R(d > 0 ? x : x - 130, y - 8 + q, 130, 7, '#7d8ba3')).join('')}</g>${P(`M${x - 46} ${y + 22}L${x - 34} ${y - 16}H${x + 34}L${x + 46} ${y + 22}Z`, '#9aa8be')}`;
      up(S, `<g transform="translate(0 30)">${gun(700, 500, 1)}${gun(250, 500, -1)}${P('M20 520H940L900 600H80Z', '#6a7890')}${P('M20 520H940L934 532H26Z', '#a8b4c8')}${row(20, 70, 42, (x) => dot(x, 552, 4, LIT))}${text(840, 568, 30, '#dfe7f2', '64')}</g>`, true, 300);
      volley(S, 830, 470, [22, 48]); volley(S, 110, 470, [34, 60]);
      S.add('', true);
      water(S, '#14406a', 30);
      chant(S, ['O-D-U', 'MONARCHS'], { y: 42, size: 74, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#003057', '#7c878e', '#9fd0ff'], 12);
    },
  });
})(window.HP.fxKit);
