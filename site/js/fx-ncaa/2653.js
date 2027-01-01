/* Troy's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, up, embers, horse, torch, line, dot, act, svg, chant } = K;
  K.college('2653', {
    glow: '#8a0a1e', eyebrow: 'Beware of gifts', icon: 'horse', neon: ['#ffb0b8', 'shield'],
    // Smith Hall's columns and the brick of the old quad.
    town: ['#1f060a', '#ffe0a8', () => hall(20, 260, 500, { c: '#a04a32', t: '#f6f0e2', r: '#3b4152', rt: 'hip', rh: 28, fl: 2, n: 10, gap: [104, 196] }) + portico(108, 84, 484, { cols: 4, h: 32 }) + tower(134, 32, 420, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#a8482f', bel: 2, clk: 1, top: 'dome', th: 24 }) + P('M700 600V440H960V600Z', '#b8a88a') + row(9, 700, 30, (x) => R(x, 424, 18, 18, '#b8a88a')) + P('M790 600V500Q830 462 870 500V600Z', '#3a2418') + row(6, 720, 40, (x) => R(x, 470, 20, 4, '#8f8064')), false],
    scene(S) {
      // A very large wooden horse rolls up to the walls by torchlight. They never check inside.
      S.wash('#8a0a1e', 1.3);
      const spin = S.kf('to{rotate:360deg}'), wh = (x) => `<g style="transform-origin:${x}px 262px;animation:${spin} 3s linear infinite">${dot(x, 262, 30, '#4a2c16')}${dot(x, 262, 21, '#a86f3c')}${row(4, 0, 45, (a) => R(x - 3, 236, 6, 52, '#4a2c16', `transform="rotate(${a} ${x} 262)"`))}${dot(x, 262, 7, '#d8a82a')}</g>`;
      const body = horse(null, { f: '#b07a44', fd: '#7a4e26', hi: '#d8a468', mane: '#5a3418', hoof: '#5a3418', tack: '#d8a82a' });
      const planks = line('M70 104H282M62 124H296M66 144H296M84 162H262M110 92V172M150 88V168M190 88V174M232 82V180M268 62V176', '#5a3418', 3) + R(150, 106, 44, 40, '#3a2110') + dot(162, 120, 4, '#ffe14d') + dot(176, 120, 4, '#ffe14d') + dot(184, 134, 3.5, '#ffe14d') + dot(194, 136, 3.5, '#ffe14d');
      act(S, svg(`${body}${planks}${R(40, 234, 300, 18, '#7a4e26')}${R(40, 234, 300, 6, '#c9925a')}${wh(90)}${wh(290)}`, 420, 292), 470, 326, [[0, -620, 274], [4, -620, 274], [34, 230, 274], [66, 260, 274], [96, 1200, 274], [100, 1200, 274]], { ease: 'ease-in-out' });
      up(S, [60, 330, 640, 900].map((x) => torch(S, x, 150)).join(''), true);
      embers(S, 480, 500, ['#ffd23f', '#ff8a1f'], 24, 440);
      chant(S, ['TROY', 'TROJANS'], { y: 40, size: 84, colors: ['#ffb0b8', '#fff'], step: 12 });
      S.confetti(['#8a0a1e', '#111', '#c9ced8'], 14);
    },
  });
})(window.HP.fxKit);
