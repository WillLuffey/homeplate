/* Eastern Michigan's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, n, hall, W, H, LOOP, act, svg, chant, burst } = K;
  K.college('2199', {
    glow: '#006633', eyebrow: 'Hit the wall', icon: 'eagle', neon: ['#7dffb8', 'hammers'],
    // Ypsilanti's 1890 limestone water tower, and Pease Auditorium.
    town: ['#04180d', '#ffe0a8', () => P('M60 600L66 360H130L136 600Z', '#b8ac90') + P('M114 360H130L136 600H116Z', '#8a8068') + P('M52 360V290H144V360Z', '#8a5a3a') + P('M48 292Q56 210 98 200Q140 210 148 292Z', '#5a5f6a') + R(90, 178, 16, 24, '#b8ac90') + row(3, 64, 26, (x) => arch(x, 306, 14, 40, '#ffe0a8')) + [420, 490].map((y) => arch(90, y, 14, 32, '#3a3226')).join('') + hall(690, 270, 500, { rt: 'hip', rh: 30, win: 'a', fl: 2, n: 9, c: '#a0694a', t: '#e6d8b8', r: '#3b4152' }), false],
    scene(S) {
      // A wall of cinder block stands in the tunnel. It does not stand there long.
      S.wash('#006633', 1.3);
      const block = (x, y, i) => { const hit = 20 + ((i * 7) % 4) * 15, dx = S.R(-340, 340), dy = S.R(-240, -60); return `<g style="animation:${S.kf(`0%,3%{translate:0 300px}14%,${hit}%{translate:0 0;rotate:0deg}${hit + 7}%{translate:${n(dx * 0.6)}px ${n(dy)}px;rotate:${n(dx)}deg}${hit + 22}%,100%{translate:${n(dx * 1.4)}px 420px;rotate:${n(dx * 2)}deg}`)} ${LOOP}s linear infinite">${R(x, y, 76, 36, ['#a8aeb8', '#9aa0aa', '#b4bac4'][i % 3], 'rx="2"')}${R(x + 8, y + 8, 26, 20, '#7d848f')}${R(x + 42, y + 8, 26, 20, '#7d848f')}</g>`; };
      S.svg(row(6, 0, 1, (_, r) => row(r % 2 ? 4 : 5, r % 2 ? 320 : 280, 80, (x, i) => block(x, 376 + r * 38, r * 5 + i))), 0, 0, W, H, '', true);
      const sledge = svg(`${P('M98 60H122V300H98Z', '#a86f3c')}${P('M30 6H190V84H30Z', '#3b4152')}${P('M30 6H190V30H30Z', '#7d889c')}`, 220, 300);
      act(S, sledge, 200, 272, [[0, 720, 760, 30], [6, 720, 760, 30], [13, 700, 260, 44], [20, 560, 300, -70], [28, 700, 250, 44], [35, 540, 300, -74], [43, 700, 250, 44], [50, 520, 310, -74], [58, 700, 250, 44], [65, 540, 320, -74], [76, 700, 300, 30], [90, 760, 760, 30], [100, 760, 760, 30]], { origin: '50% 96%', ease: 'ease-in' });
      [20, 35, 50, 65].forEach((a) => burst(S, 480, 480, ['#c9ced8', '#8d98ad', '#7dffb8'], a, 12, 260));
      chant(S, ['GO', 'GREEN', 'E-M-U!'], { y: 42, size: 74, colors: ['#7dffb8', '#fff'], step: 10 });
      S.confetti(['#006633', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
