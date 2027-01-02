/* NJIT's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, clash, line, dot, chant } = K;
  K.college('2885', {
    glow: '#a01420', eyebrow: 'Highland machinery', icon: 'robot', neon: ['#ffb0b0', 'swords'],
    // Eberhardt Hall, a red brick castle in the middle of Newark, and the truss of the Pulaski Skyway.
    town: ['#140608', '#ffe0a8', () => {
      const o = { c: '#a04a36', d: '#743122', t: '#d8c3a0', r: '#4a3436' };
      return hall(30, 230, 480, { ...o, rt: 'battle', win: 'l', fl: 3, n: 8 }) + tower(40, 50, 410, { ...o, top: 'crown', slits: 2, win: 'l' }) + tower(120, 62, 360, { ...o, clk: 1, bel: 2, win: 'l', top: 'crown', slits: 1 }) + tower(210, 50, 430, { ...o, top: 'crown', slits: 2, win: 'l' }) + R(620, 500, 360, 10, '#3a4050') + row(5, 620, 72, (x) => line(`M${x} 500L${x + 36} 430L${x + 72} 500M${x + 36} 430H${x + 108}`, '#5c667c', 6) + R(x + 30, 510, 12, 90, '#3a4050'));
    }, false],
    scene(S) {
      // Two claymores, machined to a thousandth of an inch, and a laser to check the edge.
      S.wash('#d01a28', 1.1);
      const sweep = S.kf('0%,100%{rotate:-34deg}50%{rotate:34deg}');
      S.svg([[60, '#ff4a4a', 2.6], [900, '#ff4a4a', 3.1], [60, '#5fd0ff', 3.7], [900, '#5fd0ff', 2.9]].map(([x, c, t]) => `<g style="transform-origin:${x}px 620px;animation:${sweep} ${t}s ease-in-out infinite">${`<g opacity=".25">${line(`M${x} 620V-300`, c, 12)}</g>`}${line(`M${x} 620V-300`, c, 4)}</g>`).join(''));
      clash(S, `${P('M42 110H62L60 396L52 420L44 396Z', '#eef2f8')}${P('M52 110H62L60 396L52 420Z', '#9aa6ba')}${P('M52 104L4 70L0 84L44 116H60L104 84L100 70Z', '#c9a46a')}${[4, 100].map((x) => dot(x, 76, 9, '#e8b838')).join('')}${R(45, 16, 14, 90, '#a01420')}${dot(52, 12, 13, '#c9a46a')}`, 104, { y: 284, h: 316, sparks: ['#fff', '#ffd23f', '#ff6a6a'] });
      chant(S, ['GO', 'HIGHLANDERS!'], { y: 46, size: 70, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#d22630', '#071d49', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
