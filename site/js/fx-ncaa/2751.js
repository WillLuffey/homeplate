/* Wyoming's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, stand, peaks, puffs, horse, orb, act, svg, chant, far } = K;
  K.college('2751', {
    glow: '#8a6a1e', eyebrow: 'Powder River', icon: 'horse', neon: ['#ffe14d', 'stetson'],
    // Old Main's sandstone at 7,220 feet, with the Snowy Range behind.
    town: ['#1a120c', '#ffe0a8', (S) => {
      const o = { c: '#c9a878', d: '#9c7e54', t: '#e0c69a', r: '#4a4a56' };
      return hall(20, 260, 480, { ...o, rt: 'hip', rh: 50, win: 'a', fl: 3, n: 10, gap: [116, 186] }) + R(112, 410, 78, 190, o.c) + P('M104 412L151 356L198 412Z', o.r) + row(3, 122, 22, (x) => arch(x, 430, 14, 44, '#ffe0a8')) + arch(132, 540, 38, 60, '#3a2a1c') + stand(S, 720, 965, 560, 450, ['#ffc425', '#492f24', '#ffc425'], '#3a2e28');
    }, false],
    scene(S) {
      // A bronc with nobody on him, bucking dust off the high plains.
      far(S, peaks([[160, 380, 1.2], [500, 340, 1.3], [820, 370, 1.2]], '#4f5a74', '#384258', 0.45));
      orb(S, 480, 470, 130, '#ffc425');
      const buck = S.kf('0%{rotate:-26deg;translate:0 0}25%{rotate:4deg;translate:12px -46px}50%{rotate:30deg;translate:0 -6px}75%{rotate:0deg;translate:-12px -40px}100%{rotate:-26deg;translate:0 0}'), kick = S.kf('0%,100%{transform:rotate(20deg)}50%{transform:rotate(86deg)}'), paw = S.kf('0%,100%{transform:rotate(-76deg)}50%{transform:rotate(-10deg)}'), e = '.9s ease-in-out infinite';
      const bronc = svg(`<g style="transform-origin:190px 200px;animation:${buck} ${e}">${horse([`${paw} ${e}`, `${kick} ${e}`, `${kick} ${e}`, `${paw} ${e}`], { f: '#3a241a', fd: '#22140e', hi: '#6a4632', mane: '#0e0806', blaze: '#fff' })}</g>`, 420, 270);
      act(S, `<div style="position:absolute;inset:0">${puffs(S, '#d8b06a', 300, 190, 12)}</div>${bronc}`, 370, 238, [[0, -700, 348], [4, -700, 348], [22, 240, 348], [44, 330, 348], [62, 250, 348], [80, 320, 348], [95, 1400, 348], [100, 1400, 348]]);
      chant(S, ['LET', '’ER', 'BUCK!'], { y: 40, size: 84, colors: ['#fff', '#fff', '#ffe14d'], step: 10 });
      S.confetti(['#492f24', '#ffc425', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
