/* DePaul's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, tower, blaze, W, H, line, dot, act, svg, chant } = K;
  K.college('305', {
    glow: '#1f4f9a', eyebrow: 'Blue Demons', icon: 'station', neon: ['#8fb8ff', 'trident'],
    // St. Vincent de Paul's twin towers in Lincoln Park, with the Loop on the horizon.
    town: ['#071430', '#ffe0a8', () => {
      const o = { c: '#b4a88c', d: '#80765e', t: '#d8ccb0', r: '#5a6a6a' };
      return hall(40, 150, 500, { ...o, rt: 'gable', rh: 60, win: 'a', fl: 1, n: 5 }) + tower(40, 46, 390, { ...o, bel: 2, win: 'a', top: 'pyr', th: 40 }) + tower(150, 46, 390, { ...o, bel: 2, win: 'a', top: 'pyr', th: 40 }) + [[690, 50, 420], [744, 60, 310], [812, 44, 380], [862, 66, 340], [930, 40, 420]].map(([x, w, y]) => R(x, y, w, 600 - y, '#22345c') + row(3, x + 6, w / 3.2, (q) => R(q, y + 10, 8, 580 - y, LIT, 'opacity=".4"'))).join('') + line('M758 310V250M790 310V250', '#22345c', 5);
    }, false],
    scene(S) {
      // The Red Line shrieks round the bend with blue fire coming off every wheel.
      S.wash('#1f4f9a', 1.3);
      S.svg(`${R(-500, 500, 2000, 14, '#3b4152')}${row(12, -400, 160, (x) => R(x, 514, 16, 100, '#2b3040') + P(`M${x - 24} 514L${x} 546V514ZM${x + 40} 514L${x + 16} 546V514Z`, '#2b3040'))}`, 0, 0, W, H, '', false);
      const coach = (x) => `<g transform="translate(${x} 0)">${R(0, 0, 250, 104, '#c9d0da', 'rx="10"')}${R(0, 66, 250, 12, '#1f4f9a')}${R(0, 80, 250, 6, '#c8102e')}${row(4, 16, 44, (q) => R(q, 18, 34, 36, '#ffe9a0', 'rx="4"'))}${R(196, 14, 40, 90, '#8d98ad')}${R(202, 20, 12, 40, '#ffe9a0')}${R(218, 20, 12, 40, '#ffe9a0')}${[34, 74, 176, 216].map((q) => dot(q, 108, 12, '#15171d')).join('')}</g>`;
      act(S, svg(row(4, 0, 262, (x) => coach(x)) + dot(1036, 90, 8, '#fff6c8'), 1040, 122), 1040, 122, [[0, -1200, 384], [5, -1200, 384], [46, 1100, 384], [100, 1100, 384]], { front: false });
      act(S, `<div style="scale:-1 1">${svg(row(4, 0, 262, (x) => coach(x)) + dot(1036, 90, 8, '#fff6c8'), 1040, 122)}</div>`, 1040, 122, [[0, 1100, 384], [50, 1100, 384], [92, -1200, 384], [100, -1200, 384]], { front: false });
      [120, 360, 600, 840].forEach((x) => blaze(S, x, 190, { cs: ['#0a3aa8', '#2f7aff', '#8fc4ff', '#f0f8ff'] }));
      chant(S, ['GO', 'BLUE', 'DEMONS'], { y: 42, size: 72, colors: ['#fff', '#8fb8ff', '#fff'], step: 9 });
      S.confetti(['#1f4f9a', '#c8102e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
