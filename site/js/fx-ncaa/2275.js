/* Hofstra's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, cat, hall, up, loom, line, chant } = K;
  K.college('2275', {
    glow: '#0a2a8a', eyebrow: 'The Pride', icon: 'tulip', neon: ['#ffe08a', 'M300 560V300M300 300Q180 290 190 110Q240 160 260 200Q280 130 300 90Q320 130 340 200Q360 160 410 110Q420 290 300 300ZM300 500Q180 490 150 360Q260 370 300 500M300 500Q420 490 450 360Q340 370 300 500'],
    // The Axinn Library tower and its bridge over Hempstead Turnpike, in an arboretum full of Dutch tulips.
    town: ['#050f2c', '#ffe0a8', () => R(60, 320, 100, 280, '#c9bfa8') + R(144, 320, 16, 280, '#968c76') + row(6, 68, 13, (x) => R(x, 336, 7, 250, '#3a4a6a')) + hall(160, 110, 520, { c: '#a8523a', rt: 'flat', fl: 2, n: 4 }) + hall(720, 250, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'gable', rh: 40, fl: 2, n: 8 }) + R(800, 430, 22, 50, '#8a4230') + R(880, 430, 22, 50, '#8a4230'), false],
    scene(S) {
      // A lion, a lioness, and thirty thousand tulips that came over from the Netherlands.
      S.wash('#1a4ac0', 1.3); S.spots('#ffe08a', 3);
      const coat = { st: '', f: ['#9a6a1a', '#dba03a', '#f5cf7a'], ear: '#9a6a1a', br: '#e8b454', sh: '#9a6a1a', ch: '#fff6e2', lidc: '#dba03a', iris: ['#e6f2ff', '#5a90f0', '#1a3a9a'] };
      loom(S, (a) => cat(a, { ...coat, mane: '#1a3a9a', maneD: '#0a1f5a' }), { scale: 0.36, x: 180, y: 384 });
      loom(S, (a) => cat(a, { ...coat, lidc: '#dba03b' }), { scale: 0.31, x: 470, y: 416, roar: false });
      const nod = S.kf('0%,100%{rotate:-7deg}50%{rotate:7deg}');
      up(S, row(24, 20, 40, (x, i) => { const c = ['#ffc72c', '#e0303f', '#ff8a3a', '#fff'][i % 4], y = 560 - (i % 3) * 8; return `<g style="transform-origin:${x}px 620px;animation:${nod} ${n(1.2 + (i % 4) * 0.2)}s ease-in-out -${n(i * 0.3)}s infinite">${line(`M${x} 620V${y}`, '#2f8a4a', 5)}${P(`M${x - 13} ${y - 24}L${x - 6} ${y - 14}L${x} ${y - 28}L${x + 6} ${y - 14}L${x + 13} ${y - 24}Q${x + 17} ${y + 4} ${x} ${y + 5}Q${x - 17} ${y + 4} ${x - 13} ${y - 24}Z`, c)}</g>`; }), true, 120);
      chant(S, ['GO', 'PRIDE!'], { y: 38, size: 92, colors: ['#ffe08a', '#8fb8ff'], step: 12 });
      S.confetti(['#003594', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
