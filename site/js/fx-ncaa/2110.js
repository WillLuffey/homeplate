/* Central Arkansas's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, trees, LIT, hall, loom, bear, W, H, LOOP, line, chant } = K;
  K.college('2110', {
    glow: '#4f2d7f', eyebrow: 'Purple and gray', icon: 'bear', neon: ['#d8c0ff', 'paw'],
    // Old Main and McAlister Hall in Conway.
    town: ['#0c0618', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#4a5060' };
      return hall(20, 250, 490, { ...o, rt: 'hip', rh: 34, win: 'a', fl: 3, n: 9, gap: [106, 184] }) + R(108, 450, 76, 150, o.c) + P('M100 452L146 410L192 452Z', o.t) + arch(128, 540, 36, 60, '#2a2420') + row(3, 116, 22, (x) => arch(x, 474, 16, 44, LIT)) + hall(740, 220, 510, { ...o, rt: 'hip', rh: 30, fl: 2, n: 8 }) + trees(S, [[690, 56]], '#1c3a2c');
    }, false],
    scene(S) {
      // The only striped field in football rolls out like a carpet, and something heavy walks up it.
      S.wash('#4f2d7f', 1.5);
      const rollK = S.kf('0%,4%{scale:0 1}20%,90%{scale:1 1}100%{scale:0 1}');
      S.svg(`<g style="transform-origin:0 600px;animation:${rollK} ${LOOP}s ease-out infinite">${row(12, 0, 1, (_, i) => { const t = (q) => 480 + (q - 6) * 62, b = (q) => 480 + (q - 6) * 190; return P(`M${t(i)} 540L${t(i + 1)} 540L${b(i + 1)} 640L${b(i)} 640Z`, i % 2 ? '#9aa0aa' : '#5a2a9a'); })}${line('M108 540H852', '#fff', 5)}</g>`, 0, 0, W, H, '', true);
      loom(S, (a) => bear(a, { f: '#3a3040', fd: '#221a28', m: '#c9b0a0', hi: '#5c4e66', iris: '#c08aff', k: '#0c0810' }), { scale: 0.44, y: 300 });
      chant(S, ['BEAR', 'CLAWS', 'UP!'], { y: 40, size: 78, colors: ['#d8c0ff', '#fff', '#d8c0ff'], step: 10 });
      S.confetti(['#4f2d7f', '#9aa0aa', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
