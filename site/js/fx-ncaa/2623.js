/* Missouri State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, portico, loom, bear, act, svg, chant, far } = K;
  K.college('2623', {
    glow: '#5e0009', eyebrow: 'Bear up', icon: 'bear', neon: ['#ffb0a8', 'guitarra'],
    // Carrington Hall, 1908, under Springfield's old limestone skyline.
    town: ['#1a0608', '#ffe0a8', () => hall(20, 270, 490, { c: '#d0c6ac', d: '#9a917a', t: '#ece6d6', r: '#8a4a34', rt: 'flat', fl: 3, n: 11, gap: [106, 206], win: 'a' }) + portico(110, 92, 476, { c: '#ece6d6', d: '#b0a688', cols: 4, h: 30 }) + R(720, 330, 90, 270, '#8fa8b8') + P('M720 330H810V600H790V344Z', '#5a7488') + row(7, 346, 36, (y) => R(720, y, 90, 4, '#dfe9f0')) + hall(830, 140, 500, { c: '#a04a32', rt: 'flat', fl: 3, n: 5 }), false],
    scene(S) {
      // Out of an Ozark cave with a growl that shakes the stalactites loose.
      S.wash('#8a1020', 1.3);
      far(S, P('M200 600Q200 380 480 366Q760 380 760 600Z', '#3a2a2e') + P('M240 600Q250 410 480 396Q710 410 720 600Z', '#120a10'));
      loom(S, (a) => bear(a, { f: '#5a3422', fd: '#3a1f14', m: '#c9a078', hi: '#7a4a30', iris: '#ffb02e' }), { scale: 0.42 });
      [[270, 60], [330, 84], [620, 80], [684, 56], [410, 44], [552, 48]].forEach(([x, h], i) => act(S, svg(P(`M0 0H30L15 ${h}Z`, '#8a7a72') + P(`M18 0H30L15 ${h}Z`, '#5a4c48'), 30, h), 30, h, [[0, x, 390], [20 + i * 8, x, 390], [22 + i * 8, x - 3, 392, 6], [29 + i * 8, x, 660, 30], [99, x, 660], [100, x, 390]], { ease: 'ease-in' }));
      S.rise('musical-note', 6, 20, 36);
      chant(S, ['GO', 'MO-STATE', 'BEARS'], { y: 42, size: 68, colors: ['#ffb0a8', '#fff', '#ffb0a8'], step: 9 });
      S.confetti(['#5e0009', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
