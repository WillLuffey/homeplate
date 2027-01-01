/* Akron's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, act, svg, chant, text } = K;
  K.college('2006', {
    glow: '#00285e', eyebrow: 'Can\'t stop a kangaroo', icon: 'kangaroo', neon: ['#e8cf8a', 'spokes'],
    // Buchtel Hall over Buchtel Common, and the stacks of the old rubber works.
    town: ['#081226', '#ffe0a8', () => {
      const o = { c: '#a8a294', d: '#7e786a', t: '#d8d2c2', r: '#3b4152' };
      return hall(20, 240, 480, { ...o, rt: 'hip', rh: 54, win: 'a', fl: 3, n: 9, gap: [110, 176] }) + R(108, 430, 70, 170, o.c) + P('M100 432L143 378L186 432Z', o.r) + arch(126, 540, 34, 60, '#2a2420') + row(3, 116, 20, (x) => arch(x, 450, 13, 44, '#ffe0a8')) + hall(680, 280, 510, { rt: 'flat', fl: 3, n: 12, c: '#8a4030' }) + [[720, 300], [800, 260]].map(([x, y]) => P(`M${x - 12} 510L${x - 8} ${y}H${x + 8}L${x + 12} 510Z`, '#7a3828') + R(x - 10, y, 20, 10, '#d8c8a8')).join('');
    }, false],
    scene(S) {
      // An airship noses over the Rubber City and the kangaroos clear the whole skyline under it.
      S.wash('#00285e', 1.6);
      const ship = `${P('M20 70Q20 22 130 14Q280 6 350 60Q280 118 130 118Q40 114 20 70Z', '#c9d2de')}${P('M24 84Q120 104 350 62Q280 118 130 118Q50 114 24 84Z', '#8d98ad')}${P('M52 30L-4 -6L-10 52L24 66ZM52 106L-4 138L-10 86L24 76Z', '#1f3f8a')}${P('M130 118H210L200 138H142Z', '#3b4152')}${row(4, 146, 14, (x) => R(x, 122, 8, 8, '#ffe0a8'))}${text(190, 84, 50, '#1f3f8a', 'AKRON')}`;
      act(S, svg(ship, 360, 140), 440, 171, [[0, 1150, 20], [3, 1150, 20], [50, 500, 372, -3], [96, -640, 330], [100, -640, 330]].map(([p, x, y, r]) => [p, x, y, r]), { front: false });
      K.cross(S, 'kangaroo', { y: 470, w: 120, count: 4, gap: 11, start: 6, dur: 46, bob: 96, tilt: 12 });
      chant(S, ['GO', 'ZIPS!'], { y: 38, size: 92, colors: ['#e8cf8a', '#fff'], step: 12 });
      S.confetti(['#00285e', '#a89968', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
