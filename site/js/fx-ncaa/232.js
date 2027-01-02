/* Charleston's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, arch, row, cat, hall, portico, loom, W, H, LOOP, line, chant } = K;
  K.college('232', {
    glow: '#6a1a28', eyebrow: 'Under the live oaks', icon: 'evergreen-tree', neon: ['#ffb0b8', 'gate'],
    // Randolph Hall's yellow columns behind the Cistern, and the two diamond towers of the Ravenel Bridge.
    town: ['#140608', '#ffe0a8', () => hall(20, 260, 500, { c: '#e0b87a', d: '#b08a50', t: '#fff', r: '#8a4a3a', rt: 'hip', rh: 24, fl: 2, n: 9, gap: [104, 196] }) + portico(106, 88, 476, { c: '#fff', d: '#e0b87a', cols: 6, h: 32 }) + row(3, 128, 18, (x) => arch(x, 560, 12, 40, '#5a3420')) + R(560, 530, 420, 10, '#8d98ad') + [690, 860].map((x) => line(`M${x - 24} 600L${x - 30} 500L${x} 300L${x + 30} 500L${x + 24} 600`, '#dfe5ee', 9) + row(7, 1, 1, (_, i) => line(`M${x} ${316 + i * 14}L${x - 110 + i * 14} 530M${x} ${316 + i * 14}L${x + 110 - i * 14} 530`, '#aab4c8', 2))).join(''), false],
    scene(S) {
      // The moss hangs still. Then it parts, both sides at once, and there is a face in the gap.
      S.wash('#8a2a3a', 1.3);
      loom(S, (a) => cat(a, { st: '', f: ['#8a5a34', '#c9935a', '#ecc898'], ear: '#8a5a34', br: '#d8a46c', sh: '#8a5a34', ch: '#fff6e8', lidc: '#c9935a', iris: ['#f6ffd0', '#a8c04a', '#5a6a1a'] }), { scale: 0.45 });
      const part = (d) => S.kf(`0%,8%{translate:0 0}24%,84%{translate:${d * 210}px 0}96%,100%{translate:0 0}`), sway = S.kf('0%,100%{transform:skewX(-5deg)}50%{transform:skewX(5deg)}');
      S.svg([-1, 1].map((d) => `<g style="animation:${part(d)} ${LOOP}s ease-in-out infinite"><g style="transform-origin:480px 350px;animation:${sway} 3s ease-in-out infinite">${row(9, 0, 1, (_, i) => { const x = 480 + d * (14 + i * 25); return `<path d="M${x} 350Q${x - 12} ${430 + (i % 3) * 20} ${x + 6} ${520 + (i % 4) * 18}" fill="none" stroke="${i % 2 ? '#7a8a6a' : '#98a884'}" stroke-width="17" stroke-linecap="round" stroke-dasharray="22 5" opacity=".92"/>`; })}</g></g>`).join(''), 0, 0, W, H, '', true);
      chant(S, ['GO', 'COUGARS!'], { y: 40, size: 86, colors: ['#ffb0b8', '#fff'], step: 12 });
      S.confetti(['#7a2531', '#9e8959', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
