/* Southern's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, up, dot, chant } = K;
  K.college('2582', {
    glow: '#0a5a9a', eyebrow: 'Human Jukebox', icon: 'musical-note', neon: ['#ffe08a', 'riverboat'],
    // The bluff over the Mississippi, the long rail bridge, and the state capitol tower downriver.
    town: ['#04142a', '#ffe0a8', () => R(70, 330, 70, 270, '#d8ccb2') + R(84, 280, 42, 60, '#d8ccb2') + P('M84 280L105 230L126 280Z', '#c9b98e') + row(5, 78, 12, (x) => R(x, 346, 6, 240, '#8a7a5a')) + R(40, 440, 130, 160, '#c9b98e') + row(4, 52, 28, (x) => R(x, 456, 14, 130, LIT, 'opacity=".6"')) + R(600, 500, 380, 12, '#5c667c') + [620, 750, 880].map((x) => P(`M${x} 500L${x + 30} 440H${x + 90}L${x + 120} 500M${x + 30} 440L${x + 60} 500L${x + 90} 440`, 'none', 'stroke="#8d98ad" stroke-width="6"') + R(x - 8, 500, 16, 100, '#c9b8a0')).join(''), false],
    scene(S) {
      // Drop a coin in and it plays anything. Tubes bubble, records spin, and the jaguar knows every word.
      S.wash('#1f8ad8', 1);
      const bub = S.kf('0%{translate:0 0}100%{translate:0 -210px}'), spin = S.kf('to{rotate:360deg}'), hue = S.kf('0%{fill:#ffc72c}33%{fill:#5fd0ff}66%{fill:#ff7ac0}100%{fill:#ffc72c}');
      up(S, `${P('M300 620V440Q300 280 480 280Q660 280 660 440V620Z', '#7a4a1a')}<path d="M318 620V442Q318 298 480 298Q642 298 642 442V620H606V446Q606 334 480 334Q354 334 354 446V620Z" style="animation:${hue} 3s linear infinite"/>${[330, 630].map((x) => row(5, 0, 1, (_, i) => `<circle cx="${x}" cy="610" r="7" fill="#fff" opacity=".85" style="animation:${bub} 1.6s linear -${n(i * 0.32)}s infinite"/>`)).join('')}${P('M370 620V450Q370 350 480 350Q590 350 590 450V620Z', '#0a2038')}<g style="transform-origin:480px 450px;animation:${spin} 1.6s linear infinite">${dot(480, 450, 78, '#15151a')}${[62, 50, 38].map((r) => `<circle cx="480" cy="450" r="${r}" fill="none" stroke="#3a3a46" stroke-width="3"/>`).join('')}${dot(480, 450, 26, '#ffc72c')}${R(478, 426, 5, 14, '#0a2038')}${dot(480, 450, 5, '#0a2038')}</g>${row(8, 384, 25, (x, i) => R(x, 556, 19, 26, ['#5fd0ff', '#ffc72c'][i % 2], 'rx="3"'))}`, true, 340);
      S.rise('musical-note', 18, 26, 54);
      chant(S, ['S-U!', 'JAGS!'], { y: 38, size: 92, colors: ['#8fd0ff', '#ffe08a'], step: 12 });
      S.confetti(['#69b3e7', '#ffc72c', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
