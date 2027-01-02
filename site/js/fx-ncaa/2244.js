/* George Mason's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hall, tower, up, W, H, dot, chant } = K;
  K.college('2244', {
    glow: '#006633', eyebrow: 'Turn it up', icon: 'loudspeaker', neon: ['#ffe14d', 'guitarra'],
    // Horizon Hall's glass and brick, and the clock tower by Wilkins Plaza.
    town: ['#041a10', '#ffe0a8', () => hall(20, 200, 470, { c: '#a8604a', t: '#e6e0d0', rt: 'flat', fl: 4, n: 8 }) + R(150, 440, 76, 160, '#6a90a8') + row(4, 156, 18, (x) => R(x, 450, 12, 146, '#a8d0e0')) + tower(270, 34, 420, { c: '#a8604a', d: '#7c4232', clk: 1, bel: 2, top: 'pyr', th: 30 }) + hall(760, 210, 500, { c: '#a8604a', rt: 'flat', fl: 3, n: 7 }), false],
    scene(S) {
      // The loudest pep band in America plugs in, and the windows start to go.
      S.wash('#ffcc33', 1);
      const thump = S.kf('0%,100%{scale:1}30%{scale:1.16}'), cone = (x, y, r, d) => `<g style="transform-origin:${x}px ${y}px;animation:${thump} .36s ease-out -${d}s infinite">${dot(x, y, r, '#3b4152')}${dot(x, y, r * 0.82, '#22262f')}${dot(x, y, r * 0.38, '#006633')}${dot(x, y, r * 0.2, '#ffcc33')}</g>`;
      up(S, [[330, 0], [482, 0.12]].map(([x, d]) => `${R(x, 380, 148, 220, '#15181f', 'rx="8"')}${R(x + 6, 386, 136, 208, '#22262f', 'rx="6"')}${cone(x + 74, 436, 40, d)}${cone(x + 74, 536, 54, d + 0.18)}`).join(''), true, 300);
      const wave = S.kf('0%{scale:.4;opacity:1}100%{scale:3.4;opacity:0}');
      [0, 0.24, 0.48].forEach((d, i) => S.svg(`<circle cx="480" cy="490" r="130" fill="none" stroke="${['#ffcc33', '#5dffa0', '#fff'][i]}" stroke-width="5"/>`, 0, 0, W, H, `${wave} .72s linear -${d}s infinite`, false, 'transform-origin:480px 490px;'));
      ['trumpet', 'saxophone', 'guitar'].forEach((i, q) => S.pulse(i, [90, 236, 730][q], [420, 480, 440][q], 110, [-12, 10, 14][q], 0.36));
      S.rise('musical-note', 10, 24, 42);
      chant(S, ['LET’S', 'GO', 'MASON!'], { y: 40, size: 78, colors: ['#ffe14d', '#fff', '#5dffa0'], step: 9 });
      S.confetti(['#006633', '#ffcc33', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
