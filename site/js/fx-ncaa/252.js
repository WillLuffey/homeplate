/* BYU's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, glow, cat, hall, arena, peaks, loom, W, H, LOOP, dot, chant, far } = K;
  K.college('252', {
    glow: '#0047ba', eyebrow: 'The Y is lit', icon: 'snow-capped-mountain', neon: ['#8fb8ff', 'hive'],
    // Y Mountain with its whitewashed letter lit for a win, and the Centennial Carillon Tower.
    town: ['#06122e', '#ffe0a8', () => R(70, 300, 56, 300, '#dfe5ee') + R(112, 300, 14, 300, '#a8b4c8') + row(3, 77, 13, (x) => R(x, 312, 7, 240, '#4a5a7a')) + R(64, 290, 68, 12, '#fff') + row(4, 78, 10, (x) => `<path d="M${x} 330h7l3 14h-13Z" fill="#e8b838"/>`) + hall(140, 140, 520, { c: '#d8ccb2', t: '#f6ecd6', r: '#5a6a86', rt: 'flat', fl: 2 }) + arena(700, 260, 500, { c: '#1f4a9a', t: '#fff', name: 'GO COUGS', size: 26 }), false],
    scene(S) {
      // The mountain's Y comes on light by light, and a cougar steps out from under it.
      far(S, peaks([[150, 330, 1.2], [820, 300, 1.2], [480, 210, 1.5]], '#3a4a72', '#283658', 0.36));
      S.wash('#0047ba', 1.5);
      loom(S, (a) => cat(a, { st: '', f: ['#8a6a44', '#bf9462', '#dcb98a'], ear: '#8a6a44', br: '#c99f6c', sh: '#8a6a44', ch: '#fff6ea', lidc: '#bf9462', iris: ['#e6f2ff', '#6aa8ff', '#1f5ac0'] }), { scale: 0.47 });
      const on = S.kf('0%,10%{opacity:0}13%{opacity:1}14%{opacity:.3}16%,88%{opacity:1}96%,100%{opacity:0}');
      S.svg(`${glow(840, 400, 90, 90, '#dfeaff', 0.8)}<path d="M798 340L840 400V460M882 340L840 400" fill="none" stroke="#fff" stroke-width="20"/>${row(7, 0, 1, (_, i) => dot(798 + i * 7, 340 + i * 10, 4, '#ffe9a0') + dot(882 - i * 7, 340 + i * 10, 4, '#ffe9a0') + dot(840, 400 + i * 10, 4, '#ffe9a0'))}`, 0, 0, W, H, `${on} ${LOOP}s linear infinite`);
      S.fall('snowflake', 16, 10, 22);
      chant(S, ['GO', 'COUGS!'], { y: 38, size: 88, colors: ['#8fb8ff', '#fff'], step: 12 });
      S.confetti(['#0047ba', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
