/* Mississippi Valley State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, up, blaze, embers, plant, tridentOf, line, dot, chant } = K;
  K.college('2400', {
    glow: '#0a5a34', eyebrow: 'Delta Devils', icon: 'trident-emblem', neon: ['#8fe0b0', 'M300 40V560M300 560H220M300 560H380M300 380Q180 380 170 260Q280 260 300 380ZM300 300Q420 300 430 180Q320 180 300 300ZM300 200Q200 190 200 90Q290 100 300 200Z'],
    // Itta Bena: a water tower, a brick hall, and cotton to the edge of the sky.
    town: ['#04140c', '#ffe0a8', () => R(-20, 560, 1000, 40, '#2a4a2a') + line('M90 600L104 380M170 600L156 380M130 600V380M96 500H164', '#c9ced8', 6) + P('M84 380Q80 320 130 316Q180 320 176 380Q130 396 84 380Z', '#f4f6fa') + R(84, 350, 92, 14, '#0a6a3c') + hall(200, 130, 520, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 5 }) + hall(740, 200, 510, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 7 }), false],
    scene(S) {
      // Green fire walks down the rows, the cotton lights up white, and three tridents come down out of the dark.
      S.wash('#0a8a4c', 1.2);
      blaze(S, 480, 520, { cs: ['#0a6a3c', '#12b866', '#8affc0', '#f0fff6'], front: false });
      [[330, 1], [480, 1], [630, -1]].forEach(([x, f], i) => plant(S, tridentOf('#e9eef5', '#8d98ad'), 122, x, { at: 8 + i * 12, h: i === 1 ? 330 : 270, from: f, lean: [-6, 0, 6][i], lit: '#8affc0' }));
      up(S, row(22, -10, 46, (x, i) => line(`M${x} 620V${560 + (i % 3) * 8}`, '#3a5a2a', 5) + dot(x, 556 + (i % 3) * 8, 13, '#fff') + dot(x - 9, 566 + (i % 3) * 8, 10, '#eef3f0') + dot(x + 9, 566 + (i % 3) * 8, 10, '#dfe8e2')), true, 120);
      embers(S, 480, 540, ['#8affc0', '#12b866', '#fff'], 26, 440);
      chant(S, ['GO', 'VALLEY!'], { y: 38, size: 90, colors: ['#8fe0b0', '#fff'], step: 12 });
      S.confetti(['#006747', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
