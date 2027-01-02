/* Lake Superior State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, hall, water, smoke, line, act, svg, chant, text } = K;
  K.college('285', {
    glow: '#0a3a8a', eyebrow: 'Locks open', icon: 'ship', neon: ['#ffe08a', 'anchor'],
    // The International Bridge's twin arches over the Soo Locks, and Fort Brady's brick barracks turned classrooms.
    town: ['#051230', '#ffe0a8', () => hall(20, 240, 510, { c: '#a8523a', t: '#e6e0d0', r: '#4a5060', rt: 'hip', rh: 32, win: 'a', fl: 2, n: 8 }) + [60, 130, 200].map((x) => R(x, 452, 16, 34, '#7c3826')).join('') + R(600, 470, 380, 8, '#7ab0e0') + [[620, 170], [800, 170]].map(([x, w]) => line(`M${x} 470Q${x + w / 2} 320 ${x + w} 470`, '#7ab0e0', 7) + row(6, x + 24, 24, (q) => line(`M${q} 470V${n(470 - 75 * (1 - ((q - x - w / 2) / (w / 2)) ** 2))}`, '#7ab0e0', 2.5))).join('') + [616, 796, 966].map((x) => R(x - 6, 478, 14, 122, '#98a0ae')).join(''), false],
    scene(S) {
      // A thousand feet of freighter coming up the lake, and a Laker never, ever yields the channel.
      S.wash('#1a5ac0', 1.3);
      const churn = S.kf('0%,100%{translate:0 0;rotate:-.5deg}50%{translate:0 -6px;rotate:.5deg}');
      act(S, `<div style="width:100%;height:100%;animation:${churn} 2.4s ease-in-out infinite">${svg(`${P('M10 90H860L900 84Q890 150 850 180H40Q14 150 10 90Z', '#8a2a24')}${P('M10 90H860L900 84Q898 108 888 130H18Q12 110 10 90Z', '#1c2432')}${P('M12 84H870L900 78V86L860 94H10Z', '#e8ecf4')}${R(40, 20, 90, 66, '#f4f6fa')}${row(4, 50, 20, (x) => R(x, 34, 12, 12, '#2a5a8a'))}${row(4, 50, 20, (x) => R(x, 58, 12, 12, LIT))}${R(70, -30, 34, 52, '#0a3a8a')}${R(70, -16, 34, 12, '#ffd23f')}${R(770, 26, 80, 60, '#f4f6fa')}${row(4, 778, 18, (x) => R(x, 36, 12, 14, LIT))}${R(790, 6, 44, 22, '#f4f6fa')}${row(3, 796, 12, (x) => R(x, 12, 9, 9, '#2a5a8a'))}${line('M812 6V-34', '#c9ced8', 4)}${row(13, 160, 46, (x) => R(x, 74, 34, 12, '#8a5a3a'))}${text(450, 124, 32, '#fff', 'LAKER PRIDE')}`, 910, 200)}</div>`, 900, 198, [[0, -960, 404], [5, -960, 404], [44, -40, 404], [62, 30, 404], [97, 1000, 404], [100, 1000, 404]]);
      smoke(S, ['#c9d6ec'], 8);
      water(S, '#1a5a9a', 46);
      S.fall('snowflake', 16, 16, 34);
      chant(S, ['GO', 'LAKERS!'], { y: 38, size: 94, colors: ['#ffe08a', '#a8d0ff'], step: 12 });
      S.confetti(['#003f87', '#ffc61e', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
