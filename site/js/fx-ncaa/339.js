/* Evansville's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, hall, tower, drift, act, svg, chant, text } = K;
  K.college('339', {
    glow: '#4a1f7a', eyebrow: 'Aces high', icon: 'spade-suit', neon: ['#ffb070', 'dice'],
    // Olmsted Administration Hall in Indiana limestone, and a riverboat's lights down on the Ohio.
    town: ['#0e0620', '#ffe0a8', () => {
      const o = { c: '#c9c0aa', d: '#968d76', t: '#e6e0cc', r: '#5a5a6a' };
      return hall(20, 260, 500, { ...o, rt: 'gable', rh: 30, win: 'l', fl: 3, n: 10 }) + tower(116, 66, 380, { ...o, bel: 3, win: 'l', top: 'battle', slits: 1 }) + lancet(134, 540, 30, 60, '#2a2420') + hall(750, 210, 510, { ...o, rt: 'gable', rh: 40, win: 'l', fl: 2, n: 7 });
    }, false],
    scene(S) {
      // Four aces, every one of them purple, dealt face up. Read them and weep.
      S.wash('#f07a1f', 1.1);
      const spade = 'M0 -40Q36 -8 36 16Q34 36 14 32Q6 30 3 24L10 46H-10L-3 24Q-6 30 -14 32Q-34 36 -36 16Q-36 -8 0 -40Z';
      const cardArt = (i) => `${R(0, 0, 150, 214, '#fffaf0', 'rx="14"')}${R(6, 6, 138, 202, 'none', 'rx="10" stroke="#4a1f7a" stroke-width="3"')}${text(26, 42, 34, '#4a1f7a', 'A')}<g transform="rotate(180 75 107)">${text(26, 42, 34, '#4a1f7a', 'A')}</g><g transform="translate(75 110) scale(${i === 1 ? 1.5 : 1.3})">${P(spade, '#5a2a9a')}</g>`;
      [0, 1, 2, 3].forEach((i) => act(S, svg(cardArt(i), 150, 214), 150, 214, [[0, 1100, -260, 200], [5 + i * 5, 1100, -260, 200], [15 + i * 5, 232 + i * 116, 380 + Math.abs(i - 1.5) * 12, (i - 1.5) * 9], [50, 232 + i * 116, 380 + Math.abs(i - 1.5) * 12, (i - 1.5) * 9], [54, 232 + i * 116, 364, (i - 1.5) * 9], [58, 232 + i * 116, 380 + Math.abs(i - 1.5) * 12, (i - 1.5) * 9], [88, 232 + i * 116, 380 + Math.abs(i - 1.5) * 12, (i - 1.5) * 9], [98, 400, 760, 0], [100, 400, 760]], { ease: 'ease-out' }));
      drift(S, svg(`<g transform="translate(40 44)">${P(spade, '#9a6aff')}</g>`, 80, 92), 80, 92, 16, { lo: 22, hi: 40 });
      chant(S, ['GO', 'ACES!'], { y: 38, size: 94, colors: ['#ffb070', '#fff'], step: 12 });
      S.confetti(['#4a1f7a', '#f07a1f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
