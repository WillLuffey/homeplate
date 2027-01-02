/* Alabama State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { row, trees, hall, portico, dome, up, hornet, act, svg, chant } = K;
  K.college('2011', {
    glow: '#a87c00', eyebrow: 'The swarm', icon: 'honeybee', neon: ['#ffe08a', 'hive'],
    // The white dome of the Alabama capitol on Goat Hill, a mile up the road.
    town: ['#120e04', '#ffe0a8', (S) => {
      const w = '#f4f6fa';
      return hall(20, 260, 510, { c: w, d: '#c9ced8', t: '#fff', rt: 'flat', fl: 2, n: 10, gap: [110, 192] }) + portico(112, 78, 500, { c: '#fff', d: w, cols: 6, h: 20 }) + dome(150, 486, 52, { c: w, t: '#fff', drum: 44 }) + hall(730, 230, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 28, fl: 3, n: 8 }) + trees(S, [[690, 50]], '#1c3a2a');
    }, false],
    scene(S) {
      // Hornets pour in from both sides in marching formation, then the big one sets down and everybody stops talking.
      S.wash('#c9970a', 1.1);
      row(10, 0, 1, (_, i) => { const d = i % 2 ? 1 : -1, y = 170 + (i % 5) * 76, a = 4 + i * 2, w = 74; act(S, svg(hornet(S, { f: '#ffc72c' }), 300, 260), w, 64, [[0, d > 0 ? -120 : 1020, y, 90 * d], [a, d > 0 ? -120 : 1020, y, 90 * d], [a + 24, 480 + d * 230, y - 50, 90 * d], [a + 36, 480 - d * 260, y + 50, 90 * d], [a + 50, d > 0 ? 1060 : -160, y - 30, 90 * d], [100, d > 0 ? 1060 : -160, y - 30, 90 * d]], { front: false }); return ''; });
      const hov = S.kf('0%,100%{translate:0 0;rotate:-4deg}50%{translate:0 -14px;rotate:4deg}');
      up(S, `<g style="transform-origin:480px 500px;animation:${hov} .9s ease-in-out infinite"><g transform="translate(330 376) scale(1)">${hornet(S, { f: '#ffc72c' })}</g></g>`, true, 330);
      chant(S, ['STING', '’EM!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#ffc72c', '#15151a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
