/* Eastern Illinois's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, lancet, row, n, cat, LIT, loom, W, H, LOOP, line, chant } = K;
  K.college('2197', {
    glow: '#0a2a6a', eyebrow: 'Eyes in the corn', icon: 'castle', neon: ['#a8c8ff', 'corn'],
    // Old Main, the Livingston C. Lord building: a limestone castle with turrets on the Illinois prairie.
    town: ['#051028', '#ffe0a8', () => {
      const c = '#c9b890', keep = (x, w, y) => R(x, y, w, 600 - y, c) + row(Math.floor(w / 12), x, 12, (q) => R(q, y - 9, 8, 10, c));
      return keep(20, 290, 490) + keep(136, 60, 400) + keep(128, 18, 380) + keep(188, 18, 380) + keep(14, 30, 450) + keep(290, 30, 450) + arch(150, 540, 32, 60, '#3a2a1a') + row(2, 152, 18, (x) => lancet(x, 420, 11, 40, LIT)) + row(11, 52, 22, (x, i) => i > 3 && i < 7 ? '' : lancet(x, 504, 11, 30, LIT) + lancet(x, 552, 11, 30, LIT)) + P('M870 600V470H930V600Z', '#a8b0b8') + P('M866 470Q900 436 934 470Z', '#7a828c') + R(820, 520, 50, 80, '#8a3a2a') + P('M814 520L845 490L876 520Z', '#5a5f6a');
    }, false],
    scene(S) {
      // Corn that high, a night that quiet, and one pair of blue eyes that was not there a second ago.
      S.wash('#1a4ab8', 1.2);
      loom(S, (a) => cat(a, { st: 'plain', f: ['#0e1220', '#222a40', '#3c4866'], ear: '#0e1220', sh: '#070a14', br: '#2e3850', ch: '#6a7898', lidc: '#222a40', k: '#050810', iris: ['#eaf6ff', '#4aa0ff', '#0a3a9a'], mz: '#5a6888', chin: '#5a6888', nose: '#15182a' }), { scale: 0.43 });
      const rustle = S.kf('0%,100%{rotate:-3deg}50%{rotate:3deg}'), grow = S.kf('0%,3%{translate:0 200px}12%,90%{translate:0 0}98%,100%{translate:0 200px}');
      S.svg(`<g style="animation:${grow} ${LOOP}s ease-out infinite">${row(19, 210, 32, (x, i) => { const h = 90 + (i % 3) * 22 - (Math.abs(i - 9) < 5 ? 40 : 0); return `<g style="transform-origin:${x}px 610px;animation:${rustle} ${n(1.2 + (i % 4) * 0.2)}s ease-in-out infinite">${line(`M${x} 610V${600 - h}`, '#3f7a2a', 7)}${P(`M${x} ${580 - h * 0.4}Q${x - 30} ${560 - h * 0.6} ${x - 36} ${590 - h * 0.4}Q${x - 18} ${570 - h * 0.5} ${x} ${596 - h * 0.4}ZM${x} ${560 - h * 0.5}Q${x + 30} ${540 - h * 0.7} ${x + 36} ${570 - h * 0.5}Q${x + 18} ${552 - h * 0.6} ${x} ${576 - h * 0.5}Z`, '#5a9a3a')}<ellipse cx="${x + 5}" cy="${596 - h * 0.72}" rx="8" ry="19" fill="#ffd23f"/></g>`; })}</g>`, 0, 0, W, H, '', true);
      chant(S, ['GO', 'PANTHERS!'], { y: 40, size: 86, colors: ['#a8c8ff', '#fff'], step: 12 });
      S.confetti(['#004b83', '#8a8d8f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
