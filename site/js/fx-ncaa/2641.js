/* Texas Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, tower, gallop, horse, toss, H, line, dot, chant } = K;
  K.college('2641', {
    glow: '#cc0000', eyebrow: 'Wreck \'em', icon: 'horse', neon: ['#ff6a6a', 'drill'],
    // The Administration Building's twin Spanish Renaissance bell towers, red-tiled, on the high plains.
    town: ['#1f0505', '#ffe0a8', (S) => {
      const o = { c: '#d0b080', d: '#a0845a', t: '#e8d2a6', r: '#a8482f' };
      return hall(20, 260, 510, { ...o, rt: 'hip', rh: 24, win: 'a', fl: 2, n: 10, gap: [116, 184] }) + R(110, 470, 80, 130, o.c) + arch(130, 530, 40, 70, '#3a1a12') + [70, 190].map((x) => tower(x, 40, 370, { ...o, bel: 2, bh: 42, top: 'dome', th: 32, slits: 2 })).join('') + [[720, 1], [900, 0.8]].map(([x, k]) => `<g transform="translate(${x} 600) scale(${k})">${line('M-34 0L-6 -200M34 0L6 -200M-28 -44H28M-20 -100H20M-12 -150H12M-28 -44L20 -100M28 -44L-20 -100', '#5a4440', 5)}</g>`).join('') + [720, 900].map((x, i) => `<g style="transform-origin:${x}px ${i ? 440 : 400}px;animation:${S.kf('to{rotate:360deg}')} 2s linear infinite">${row(12, 0, 30, (a) => P(`M${x - 5} ${i ? 430 : 388}L${x - 9} ${i ? 400 : 350}H${x + 9}L${x + 5} ${i ? 430 : 388}Z`, '#c9b0a0', `transform="rotate(${a} ${x} ${i ? 440 : 400})"`))}</g>`).join('');
    }, false],
    scene(S) {
      // A coal-black horse at full gallop with a red cape flying, and tortillas filling the sky.
      S.wash('#cc0000', 1.1);
      const fly = S.kf('from{transform:skewY(-8deg) scaleY(.9)}to{transform:skewY(6deg) scaleY(1.1)}');
      gallop(S, (k) => `${horse(k, { f: '#1d1a20', fd: '#0c0a0e', hi: '#4a4450', mane: '#050507', tack: '#cc0000' })}<g style="transform-origin:200px 84px;animation:${fly} .25s ease-in-out infinite alternate">${P('M214 86Q150 40 70 54Q30 40 -10 66Q30 80 26 104Q70 92 92 122Q140 96 210 104Z', '#cc0000')}${P('M70 54Q100 76 92 122Q140 96 210 104Q150 84 70 54Z', '#8a0000')}</g>`, { w: 400, y: 346, dust: '#e0a080' });
      const tortilla = `${dot(50, 50, 46, '#f0d8a4')}${[[30, 34, 8], [62, 28, 6], [46, 58, 9], [70, 60, 6], [32, 70, 5]].map(([x, y, r]) => dot(x, y, r, '#c99a54')).join('')}`;
      toss(S, tortilla, 100, 100, 22, { lo: 44, hi: 76, every: 3 });
      chant(S, ['WRECK', '’EM', 'TECH!'], { y: 40, size: 80, colors: ['#fff', '#ff6a6a', '#fff'], step: 10 });
      S.confetti(['#cc0000', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
