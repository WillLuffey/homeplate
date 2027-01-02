/* Texas's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, clock, columns, glow, volley, loom, horned, W, H, line, dot, chant } = K;
  K.college('251', {
    glow: '#bf5700', eyebrow: 'Light the Tower', icon: 'drum',
    neon: ['#ff8a2a', 'M200 580V430C150 390 130 330 150 270L150 70Q180 40 210 70L220 260Q250 235 280 265Q310 230 345 265Q370 240 390 255L420 70Q450 40 480 70L450 330Q440 390 400 430V580M150 300Q200 350 290 330Q330 320 330 280M200 520H400'],
    // The UT Tower lit burnt orange, with its clock and columned crown, the pink granite Capitol and the Frost Bank's glass crown.
    town: ['#1c0e05', '#ffb25a', () => {
      const t = '#e8811f';
      const tower = glow(132, 440, 84, 190, '#bf5700', 0.5) + R(48, 520, 172, 80, '#c9b18a') + P('M42 520L72 500H196L226 520Z', '#a4502a') + row(6, 60, 27, (x) => arch(x, 534, 14, 40, '#3a2210'))
        + R(104, 352, 60, 150, t) + row(3, 114, 16, (x) => row(9, 0, 1, (_, j) => R(x, 366 + j * 15, 8, 9, '#fff0c8')))
        + R(98, 318, 72, 36, '#f2941f') + clock(134, 336, 14) + R(94, 310, 80, 10, '#ffb347')
        + R(108, 276, 52, 36, '#a85a10') + columns(5, 111, 280, 11, 28, 4, '#ffd08a') + R(102, 270, 64, 8, '#ffb347')
        + P('M110 270L134 248L158 270Z', '#f2941f') + line('M134 248V226', '#ffd08a', 3);
      const pink = '#c9867a';
      const capitol = R(700, 528, 250, 72, pink) + R(770, 496, 110, 36, '#d6968a') + row(9, 710, 27, (x) => arch(x, 544, 12, 34, '#3a1c18'))
        + R(794, 456, 62, 42, '#d6968a') + columns(6, 798, 462, 11, 30, 4, '#f4cfc4') + P('M794 456Q794 408 825 402Q856 408 856 456Z', pink)
        + line('M825 404V454M808 412Q802 434 802 454M842 412Q848 434 848 454', '#f4cfc4', 2) + R(817, 386, 16, 18, '#f4cfc4') + dot(825, 378, 6, '#ffd873') + line('M825 374V362', '#ffd873', 3);
      const frost = R(884, 420, 52, 110, '#3f7f9a') + P('M884 420L897 392L910 406L923 392L936 420Z', '#9fe0f0') + row(3, 894, 14, (x) => line(`M${x} 428V520`, '#bff0ff', 2));
      return frost + tower + capitol;
    }, false],
    scene(S) {
      // The Tower goes orange: searchlights, Bevo's horns fill the sky, and Smokey the cannon fires.
      S.wash('#bf5700', 1.6);
      const sweep = S.kf('from{rotate:-14deg}to{rotate:14deg}');
      [134, 250].forEach((x, i) => S.add(`<div style="position:absolute;left:${x - 60}px;bottom:0;width:120px;height:700px;transform-origin:50% 100%;background:linear-gradient(to top,rgba(255,138,42,.75),transparent);clip-path:polygon(45% 100%,55% 100%,100% 0,0 0);animation:${sweep} 2.4s ease-in-out -${i * 1.2}s infinite alternate"></div>`));
      loom(S, (a) => horned(a, { horn: 'long', f: '#c0601c', fd: '#86400f', m: 'M0 -10Q40 -10 50 90Q40 240 60 420H0Z', iris: '#ffcf5a' }), { scale: 0.42, x: 278, y: 352, roar: false });
      S.svg(`<image href="${S.src('cannon')}" x="40" y="476" width="180" height="123"/>`, 0, 0, W, H, '', true);
      volley(S, 170, 450, [24, 52, 76]);
      S.fireworks([[200, 120, '#ff8a2a', 0], [800, 110, '#fff', 0.5], [640, 60, '#ff8a2a', 1.2], [360, 60, '#fff', 1.8]]);
      chant(S, ['HOOK', '’EM', 'HORNS!'], { y: 40, size: 66, colors: ['#ff8a2a', '#fff', '#ff8a2a'], step: 12 });
      S.confetti(['#bf5700', '#fff', '#333f48'], 24);
    },
  });
})(window.HP.fxKit);
