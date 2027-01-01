/* Mississippi State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, lancet, lights, n, hall, tower, stand, up, line, dot, chant } = K;
  K.college('344', {
    glow: '#5d1725', eyebrow: 'More cowbell', icon: 'dog-face', neon: ['#ff8aa0', 'M230 130H370L440 480H160ZM250 130Q240 50 300 50Q360 50 350 130M160 480Q300 530 440 480M300 500a34 34 0 1 0 1 0M210 250H390'],
    // The Chapel of Memories and its square carillon tower, and Davis Wade's upper deck.
    town: ['#1c060c', '#ffe0a8', (S) => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d2b0', r: '#4a4048' };
      return tower(52, 54, 330, { ...o, bel: 2, bh: 60, top: 'flat', slits: 3 }) + hall(116, 170, 510, { ...o, rt: 'gable', rh: 60, fl: 1, n: 6, win: 'l' }) + `<circle cx="201" cy="488" r="15" fill="#ffd98a" stroke="${o.t}" stroke-width="4"/>` + lancet(188, 540, 26, 60, '#3a1a12') + stand(S, 700, 965, 540, 380, ['#5d1725', '#fff', '#c1c6c8', '#8a2438'], '#3a3f4e') + lights(740, 330);
    }, false],
    scene(S) {
      // A rack of cowbells rung until the sky shakes.
      S.wash('#5d1725', 0.6);
      const ring = S.kf('0%,100%{rotate:-26deg}50%{rotate:26deg}'), clap = S.kf('0%,100%{rotate:18deg}50%{rotate:-18deg}');
      const bell = (x, y, k, c, d, i) => `<g transform="translate(${x} ${y}) scale(${k})"><g style="animation:${ring} ${n(0.42 + i * 0.03)}s ease-in-out -${n(i * 0.13)}s infinite"><g style="animation:${clap} .42s ease-in-out infinite">${line('M0 30V176', '#3a2a20', 8)}${dot(0, 180, 17, '#3a2a20')}</g>${P('M-16 -6Q-20 -44 0 -44Q20 -44 16 -6H6Q8 -30 0 -30Q-8 -30 -6 -6Z', '#3a2a20')}${P('M-40 -6H40L74 154Q0 176 -74 154Z', c)}${P('M14 -6H40L74 154Q54 162 34 164Z', d)}${line('M-28 20L-46 130', '#fff', 7)}${line('M-66 128Q0 148 66 128', d, 6)}</g></g>`;
      up(S, [[150, 440, 0.78, '#8a2438', '#5d1725'], [318, 420, 0.92, '#c1c6c8', '#8d959a'], [500, 400, 1.14, '#a82a44', '#6e1a2c'], [684, 420, 0.92, '#e2e6e8', '#a2aaae'], [842, 440, 0.78, '#8a2438', '#5d1725']].map(([x, y, k, c, d], i) => bell(x, y, k, c, d, i)).join(''));
      chant(S, ['HAIL', 'STATE'], { y: 38, size: 88, colors: ['#fff', '#ff8aa0'], step: 12 });
      S.confetti(['#5d1725', '#fff', '#c1c6c8'], 24);
    },
  });
})(window.HP.fxKit);
