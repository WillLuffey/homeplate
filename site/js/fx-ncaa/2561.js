/* Siena's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, portico, peaks, pines, up, loom, bulldog, W, H, chant, far } = K;
  K.college('2561', {
    glow: '#0a5a44', eyebrow: 'Saint Bernard to the rescue', icon: 'snow-capped-mountain', neon: ['#ffe08a', 'shield'],
    // Siena Hall's long front and green-roofed lantern on the Loudonville quad, with the chapel's tall cross.
    town: ['#04160f', '#ffe0a8', () => hall(20, 280, 490, { c: '#a8523a', t: '#f6f0e2', r: '#5f9a8c', rt: 'hip', rh: 32, fl: 3, n: 10, gap: [120, 200] }) + portico(122, 76, 478, { cols: 4, h: 28 }) + tower(144, 32, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 30 }) + hall(740, 220, 510, { c: '#a8523a', t: '#f6f0e2', rt: 'flat', fl: 2, n: 8 }) + pines([[700, 180], [940, 170]], '#12302a'), false],
    scene(S) {
      // Deep snow, no visibility, hope fading. Then, in the distance, a very large dog with a very small barrel.
      S.wash('#0a8a64', 1.3);
      far(S, peaks([[200, 390, 1.3], [480, 330, 1.2], [780, 380, 1.3]], '#4a6a7a', '#33505f', 0.6));
      loom(S, (a) => bulldog(a, { f: '#fffaf0', fd: '#e0ccb0', p: '#a8582a', iris: '#7a4a22', collar: '#006b54', stud: '#eea60f' }), { scale: 0.45, hinge: 480 });
      const sway = S.kf('0%,100%{rotate:-7deg}50%{rotate:7deg}');
      up(S, `<g style="transform-origin:480px 560px;animation:${sway} 1.2s ease-in-out infinite">${P('M436 566Q430 588 436 612H524Q530 588 524 566Z', '#8a5a34')}${R(446, 564, 8, 50, '#eea60f')}${R(506, 564, 8, 50, '#eea60f')}${R(474, 556, 12, 12, '#3a2414')}</g>`, true, 300);
      S.svg(P('M-20 620V586Q120 566 260 584T560 582T980 576V620Z', '#f4f8fc'), 0, 0, W, H, '', true);
      S.fall('snowflake', 26, 14, 34);
      chant(S, ['GO', 'SAINTS!'], { y: 38, size: 92, colors: ['#ffe08a', '#8fe0c0'], step: 12 });
      S.confetti(['#006b54', '#eea60f', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
