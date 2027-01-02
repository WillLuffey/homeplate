/* La Salle's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, dome, stars, up, beacon, LOOP, dot, chant, text } = K;
  K.college('2325', {
    glow: '#003356', eyebrow: 'Chart a course', icon: 'telescope', neon: ['#ffe14d', 'ship'],
    // College Hall's tower at 20th and Olney.
    town: ['#061626', '#ffe0a8', () => {
      const o = { c: '#a8a294', d: '#77715f', t: '#c9c2b0', r: '#4a5a5a' };
      return hall(20, 240, 500, { ...o, rt: 'hip', rh: 34, win: 'l', fl: 3, n: 9 }) + tower(112, 56, 370, { ...o, bel: 2, win: 'l', top: 'pins', th: 34, clk: 1, slits: 1 }) + dome(140, 352, 14, { c: '#ffce00', t: o.t, drum: 6 }) + hall(750, 220, 510, { ...o, rt: 'gable', rh: 46, win: 'l', fl: 2, n: 7 });
    }, false],
    scene(S) {
      // A brass compass as wide as the street swings round, thinks about it, and settles on you.
      S.wash('#ffce00', 0.9); stars(S, 50, '#ffe9a0');
      const needle = S.kf('0%,14%{rotate:-200deg}30%{rotate:30deg}38%{rotate:-22deg}46%{rotate:14deg}54%{rotate:-8deg}62%,100%{rotate:0deg}'), ring = S.kf('to{rotate:-360deg}');
      up(S, `<g transform="translate(480 484)">${dot(0, 0, 118, '#8a6418')}${dot(0, 0, 110, '#e0ac3a')}${dot(0, 0, 96, '#fff6e0')}<g style="animation:${ring} 60s linear infinite">${row(32, 0, 11.25, (a, i) => R(-1.5, -94, 3, i % 4 ? 8 : 16, '#3a2a14', `transform="rotate(${a})"`))}</g>${[0, 90, 180, 270].map((a) => P('M0 -72L13 -13L0 0Z', '#003356', `transform="rotate(${a})"`) + P('M0 -72L-13 -13L0 0Z', '#5a86a8', `transform="rotate(${a})"`)).join('')}${text(0, -74, 22, '#003356', 'N')}<g style="animation:${needle} ${LOOP}s ease-in-out infinite">${P('M0 -84L12 0H-12Z', '#d82a2a')}${P('M0 84L12 0H-12Z', '#8d98ad')}</g>${dot(0, 0, 10, '#8a6418')}${R(-10, -142, 20, 24, '#8a6418')}<circle cx="0" cy="-150" r="14" fill="none" stroke="#e0ac3a" stroke-width="6"/></g>`, true, 320);
      beacon(S, 140, 350, '#ffe14d', { wide: 60 });
      chant(S, ['GO', 'EXPLORERS!'], { y: 40, size: 76, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#003356', '#ffce00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
