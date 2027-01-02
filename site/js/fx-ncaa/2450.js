/* Norfolk State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, up, helm, pyro, line, dot, chant } = K;
  K.college('2450', {
    glow: '#0a5a48', eyebrow: 'Behold the green and gold', icon: 'helmet', neon: ['#ffe08a', 'tricorn'],
    // The harbour front, and the battleship Wisconsin tied up at the end of downtown Norfolk.
    town: ['#041612', '#ffe0a8', () => [[20, 56, 380], [84, 50, 320], [140, 66, 420]].map(([x, w, y]) => R(x, y, w, 600 - y, '#1f4a4a') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 12, 8, 570 - y, LIT, 'opacity=".45"'))).join('') + P('M560 600L580 540H980V600Z', '#5c667c') + P('M560 540H600L620 556H980V566H586Z', '#8d98ad') + R(760, 470, 110, 70, '#8d98ad') + R(790, 410, 50, 64, '#a8b2c4') + line('M814 410V350M790 378H838', '#c9ced8', 5) + [660, 710].map((x, i) => R(x, 516 - i * 20, 50, 26 + i * 20, '#7a849a') + line(`M${x} ${524 - i * 20}H${x - 74}`, '#5c667c', 8)).join(''), false],
    scene(S) {
      // Shields lock across the pier, a crest rises behind them, and green and gold is all you see.
      S.wash('#0c8968', 1.3);
      up(S, `<g transform="translate(340 318) scale(1.16)">${helm({ crest: '#0c8968', cd: '#06493a', c: '#f0b81c', d: '#b07c0a' })}</g>`, true, 360);
      const lock = S.kf('0%,100%{translate:0 0}50%{translate:0 -9px}');
      up(S, row(7, 120, 120, (x, i) => `<g style="animation:${lock} .6s ease-in-out ${i % 2 ? '-.3s' : '0s'} infinite">${dot(x, 594, 66, '#8a5f08')}${dot(x, 594, 60, '#0c8968')}${dot(x, 594, 44, '#f0b81c')}${P(`M${x - 24} 614L${x} 562L${x + 24} 614L${x + 12} 614L${x} 588L${x - 12} 614Z`, '#06493a')}</g>`), true, 200);
      pyro(S, [40, 920], ['#0c8968', '#f0b81c', '#fff6c8'], 240);
      chant(S, ['GO', 'SPARTANS!'], { y: 40, size: 84, colors: ['#ffe08a', '#8fe0c0'], step: 12 });
      S.confetti(['#0c8968', '#fdb813', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
