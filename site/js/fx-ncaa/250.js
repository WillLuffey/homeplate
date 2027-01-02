/* UT Arlington's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, gallop, embers, horse, line, chant } = K;
  K.college('250', {
    glow: '#0a3a70', eyebrow: 'Blaze on', icon: 'roller-coaster', neon: ['#ffb070', 'lonestar'],
    // Pickard Hall, and the coaster hills that make up the rest of the Arlington skyline.
    town: ['#051226', '#ffe0a8', () => hall(20, 200, 470, { c: '#b88a6a', t: '#e6dcc4', rt: 'flat', fl: 4, n: 7 }) + R(90, 440, 60, 160, '#4a6a90') + row(3, 96, 18, (x) => R(x, 450, 13, 146, '#8fb8d8')) + row(11, 620, 34, (x, i) => line(`M${x} 600V${[560, 470, 400, 380, 420, 500, 540, 470, 430, 470, 540][i]}`, '#e9eef5', 4)) + `<path d="M606 580Q650 420 720 380Q790 400 810 520Q830 560 860 470Q890 410 930 450Q960 500 980 580" fill="none" stroke="#f58025" stroke-width="9"/>`, false],
    scene(S) {
      // He has fire for a mane, and he is always half a length ahead of it.
      S.wash('#f58025', 1.2);
      const fl = S.kf('from{scale:1 .86;transform:skewX(-7deg)}to{scale:1.06 1.1;transform:skewX(5deg)}');
      const flame = (d, c, t) => P(d, c, `style="transform-origin:300px 60px;animation:${fl} ${t}s ease-in-out infinite alternate"`);
      gallop(S, (k) => horse(k, { f: '#1f5ac0', fd: '#0f3a8a', hi: '#6aa0ff', mane: '#ff6a1f', hoof: '#ff8a1f' }) + flame('M336 -4Q300 -50 262 -34Q276 -18 250 -8Q210 -22 190 4Q216 8 214 30Q184 34 176 62Q210 54 236 76Q270 60 300 44Z', '#ff6a1f', 0.22) + flame('M330 4Q300 -24 274 -14Q284 0 256 8Q230 2 222 18Q246 22 244 44Q228 50 226 64Q262 58 300 40Z', '#ffd23f', 0.16), { w: 430, y: 352, dust: '#ff9a4a', t: 0.4 });
      embers(S, 480, 540, ['#ffd23f', '#ff6a1f'], 24, 440);
      chant(S, ['GO', 'MAVS!'], { y: 38, size: 94, colors: ['#ffb070', '#fff'], step: 12 });
      S.confetti(['#0064b1', '#f58025', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
