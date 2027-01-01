/* Syracuse's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, line, dot, act, svg, chant, text, fill } = K;
  K.college('183', {
    glow: '#f76900', eyebrow: 'Let\'s go Orange', icon: 'tangerine', neon: ['#ffb060', 'bell'],
    // Crouse College's red sandstone spire, the Hall of Languages and the white roof of the Dome.
    town: ['#14102a', '#ffe0a8', () => {
      const o = { c: '#9c4a3a', d: '#74302a', t: '#c98a72', r: '#3b4152' };
      return hall(20, 150, 490, { ...o, rt: 'gable', rh: 60, win: 'a', fl: 2, n: 6 }) + tower(40, 52, 360, { ...o, bel: 2, win: 'a', top: 'spire', th: 130, slits: 2 }) + hall(176, 130, 530, { c: '#a8a294', t: '#d0cabb', r: '#4a5060', rt: 'mansard', rh: 30, fl: 2, win: 'a' }) + tower(228, 26, 500, { c: '#a8a294', d: '#857f72', t: '#d0cabb', r: '#4a5060', clk: 1, top: 'pyr', th: 34 }) + P('M640 600V520Q640 510 660 504Q800 400 940 504Q960 510 960 520V600Z', '#3a4262') + P('M652 512Q800 400 948 512Q800 540 652 512Z', '#f6f8fb') + line('M700 500Q800 420 900 500M740 480Q800 440 860 480', '#c9ced8', 3) + text(800, 576, 28, '#ff9a4d', 'THE DOME');
    }, false],
    scene(S) {
      // Oranges come bouncing down the Hill through the lake-effect snow.
      S.wash('#f76900', 1.2);
      const orange = (r) => svg(`${dot(60, 62, 56, '#f76900')}${P('M60 6A56 56 0 0 1 104 98Q118 40 60 6Z', '#c94f00')}${row(9, 0, 1, (_, i) => dot(28 + ((i * 31) % 62), 34 + ((i * 23) % 60), 2.4, '#d85a00'))}<ellipse cx="40" cy="36" rx="14" ry="9" fill="#ffc08a" transform="rotate(-36 40 36)"/>${P('M60 10Q84 -14 104 2Q88 22 60 10Z', '#3f9a3a')}${R(57, 2, 6, 12, '#5a3a1c')}${r}`, 120, 120);
      [[120, 4, 120], [0, 14, 90], [220, 22, 150], [60, 32, 100], [160, 42, 130]].forEach(([y, at, w]) => { const fr = [[0, -900, 300, 0], [at, -900, 300, 0]]; for (let j = 0; j < 5; j++) fr.push([at + 5 + j * 10, -160 + j * 260, 470 - w * 0.3, 90 + j * 180], [at + 10 + j * 10, -30 + j * 260, 600 - w, 180 + j * 180, 1]); fr.push([at + 56, 1500, 400, 1100], [100, 1500, 400, 1100]); act(S, orange(''), w, w, fr.map(([p, a, b, c]) => [p, a, b + (b === 300 ? y : 0), c]), { ease: 'ease-in-out' }); });
      S.fall('snowflake', 20, 12, 28);
      chant(S, ['LET’S', 'GO', 'ORANGE!'], { y: 40, size: 74, colors: ['#fff', '#8fa8ff', '#ffb060'], step: 10 });
      S.confetti(['#f76900', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
