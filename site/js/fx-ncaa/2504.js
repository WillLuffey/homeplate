/* Prairie View A&M's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, n, cat, hall, tower, loom, strikes, W, H, chant } = K;
  K.college('2504', {
    glow: '#4a1a8a', eyebrow: 'Marching Storm', icon: 'cloud-with-lightning', neon: ['#ffd87a', 'lonestar'],
    // The Hill on the prairie west of Houston, with its chapel tower and long brick halls.
    town: ['#0e0618', '#ffe0a8', () => P('M-20 600V556Q160 530 360 580L380 600Z', '#2a3a2a') + hall(20, 130, 500, { c: '#b88a6a', t: '#f3ead6', rt: 'hip', rh: 28, r: '#a8482f', fl: 3, n: 5 }) + tower(160, 44, 370, { c: '#c9a080', d: '#987050', t: '#f3ead6', r: '#a8482f', clk: 1, bel: 2, top: 'pyr', th: 46, slits: 2 }) + hall(720, 240, 500, { c: '#b88a6a', t: '#f3ead6', rt: 'hip', rh: 30, r: '#a8482f', fl: 3, n: 9 }), false],
    scene(S) {
      // Two dark eyes, then a strike, and for one white instant you see exactly how big it is.
      S.wash('#5a2aa0', 1.3);
      strikes(S, [110, 860, 260, 700], '#ffe98a', { at: 6, every: 18 });
      loom(S, (a) => cat(a, { st: '', f: ['#120c1c', '#2c2040', '#4c3a6a'], ear: '#120c1c', br: '#3a2a54', sh: '#0c0814', ch: '#4a3c60', lidc: '#2c2040', k: '#08060c', iris: ['#fff6c0', '#ffd23f', '#a8741a'] }), { scale: 0.48 });
      const wet = S.kf('from{translate:0 -700px}to{translate:-60px 700px}'); S.svg(row(26, 0, 1, () => { const x = n(S.R(0, 1000)); return `<path d="M${x} 0l-6 60" stroke="#c8b8f0" stroke-width="3" opacity=".6" style="animation:${wet} ${n(S.R(0.7, 1.1))}s linear -${n(S.R(0, 1))}s infinite"/>`; }), 0, 0, W, H, '', true);
      chant(S, ['P-V!', 'YOU', 'KNOW!'], { y: 38, size: 84, colors: ['#ffd87a', '#fff', '#c8a8ff'], step: 12 });
      S.confetti(['#4f2d7f', '#fdb515', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
