/* Ohio State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, lancet, row, glow, trim, LOOP, line, dot, act, svg, chant, burst } = K;
  K.college('194', {
    glow: '#bb0000', eyebrow: 'Script Ohio', icon: 'chestnut',
    neon: ['#ff4a5e', 'M300 380C260 280 250 120 300 30C350 120 340 280 300 380ZM300 380C220 340 110 240 90 110C190 140 280 260 300 380ZM300 380C380 340 490 240 510 110C410 140 320 260 300 380ZM300 380C230 400 110 390 30 320C120 280 240 320 300 380ZM300 380C370 400 490 390 570 320C480 280 360 320 300 380ZM300 380Q310 480 280 570', true],
    // Ohio Stadium's north rotunda (its half dome and great arch), Orton Hall's round-cornered sandstone bell tower and the
    // Thompson Library's tower stacks.
    town: ['#1c0a0c', '#ffd9a0', (S) => {
      // Orton Hall: rough orange sandstone, an open belfry and a low pointed cap.
      const orton = R(96, 392, 66, 208, '#9a5a34') + R(90, 380, 78, 14, '#b56f42') + row(3, 104, 19, (x) => arch(x, 402, 13, 34, '#1c0a0c'))
        + P('M92 380L129 336L166 380Z', '#6e3526') + line('M129 336V320', '#d8c2a0', 3) + row(3, 108, 18, (x) => arch(x, 470, 10, 22, '#ffd9a0'))
        + R(30, 500, 66, 100, '#7e472a') + P('M26 500L63 470L100 500Z', '#6e3526') + R(162, 520, 60, 80, '#7e472a') + row(3, 40, 19, (x) => arch(x, 524, 11, 26, '#ffd9a0'));
      // The rotunda: a tall brick-and-stone front around a half dome set in a deep arch, between two square towers.
      const rot = R(726, 430, 210, 170, '#a9a294') + R(716, 400, 42, 200, '#bdb6a6') + R(904, 400, 42, 200, '#bdb6a6')
        + R(712, 390, 50, 12, '#d8d2c2') + R(900, 390, 50, 12, '#d8d2c2')
        + arch(766, 438, 130, 162, '#4a3a30') + arch(778, 452, 106, 148, '#c9a46a')
        + row(5, 786, 20, (x) => line(`M831 505L${x + 5} 462`, '#8a6a42', 1.5))
        + R(766, 512, 130, 12, '#d8d2c2') + row(4, 776, 30, (x) => arch(x, 532, 20, 68, '#2a1c18'))
        + row(3, 722, 12, (x) => lancet(x, 420, 8, 60, '#3a2a24')) + row(3, 910, 12, (x) => lancet(x, 420, 8, 60, '#3a2a24'));
      // Thompson Library: the old front with its arched windows and the stack tower rising behind.
      const thompson = R(322, 470, 96, 80, '#8c8474') + row(5, 330, 17, (x) => R(x, 478, 7, 54, '#ffd9a0', 'opacity=".55"'))
        + R(270, 526, 200, 74, '#b4ab99') + R(264, 518, 212, 10, '#d8d2c2') + row(7, 280, 27, (x) => arch(x, 540, 15, 40, '#3a2a24'));
      return thompson + orton + rot;
    }, false],
    scene(S) {
      // Script Ohio: the line writes itself out, then a gold dot drops onto the "i". Buckeyes fall around it.
      S.fall('chestnut', 18, 26, 54, [2, 3.4], 360);
      const write = S.kf('0%,6%{stroke-dashoffset:1600}52%,100%{stroke-dashoffset:0}');
      const script = 'M152 66C100 70 88 140 132 140C180 138 196 68 154 66C132 66 128 92 152 94C178 96 200 78 214 58M214 58Q204 100 196 140M199 122C212 92 240 86 238 104Q234 124 232 132Q232 146 250 134L270 100Q262 126 262 134Q266 148 288 132C296 118 308 100 326 100C346 102 340 140 314 140C292 140 294 104 326 100Q340 112 362 106';
      S.svg(`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${[['#ff4a5e', 16, 0.45], ['#fff', 7, 1]].map(([c, w, o]) => `<path d="${script}" stroke="${c}" stroke-width="${w}" opacity="${o}" pathLength="1600" stroke-dasharray="1600 1600" style="animation:${write} ${LOOP}s ease-in-out infinite"/>`).join('')}</g>`, 252, 420, 480, 160, '', true);
      act(S, svg(`${glow(60, 60, 60, 60, '#ffd23f', 0.9)}${dot(60, 60, 26, '#ffd23f')}${dot(52, 52, 8, '#fff6c8')}`, 120, 120), 90, 90, [[0, 436, -260], [54, 436, -260], [64, 436, 392], [67, 436, 376], [70, 436, 392], [90, 436, 392], [97, 436, 700], [100, 436, 700]], { ease: 'ease-in' });
      burst(S, 478, 428, ['#fff', '#ff4a5e', '#c9ced8'], 66, 18, 200);
      chant(S, ['O', 'H', 'I', 'O'], { y: 40, size: 96, colors: ['#fff', '#ff4a5e', '#fff', '#ff4a5e'], step: 9, gap: 54 });
      trim(S, '#b00', '#9a9a9a');
    },
  });
})(window.HP.fxKit);
