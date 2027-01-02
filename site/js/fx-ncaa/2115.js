/* Central Connecticut's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, hall, tower, portico, up, LOOP, chant, far } = K;
  K.college('2115', {
    glow: '#0a3a8a', eyebrow: 'Hardware City', icon: 'telescope', neon: ['#9fc8ff', 'hammers'],
    // Davidson Hall's white cupola in New Britain, and the Copernican Observatory's dome on the science roof.
    town: ['#05102c', '#ffe0a8', () => hall(20, 260, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [108, 192] }) + portico(110, 80, 484, { cols: 4, h: 28 }) + tower(134, 32, 410, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 30 }) + hall(740, 220, 540, { c: '#a8523a', rt: 'flat', fl: 1, n: 7 }), false],
    scene(S) {
      // The dome rolls open, the big glass comes up, and the whole sky over Connecticut turns out to be blue fire.
      S.wash('#1a5ac0', 1.3);
      const open = S.kf('0%,8%{scale:0 1}20%,86%{scale:1 1}96%,100%{scale:0 1}'), aim = S.kf('0%,14%{rotate:0deg;translate:0 110px}24%{rotate:0deg;translate:0 0}44%{rotate:16deg;translate:0 0}64%{rotate:-14deg;translate:0 0}82%{rotate:0deg;translate:0 0}92%,100%{rotate:0deg;translate:0 110px}'), turn = S.kf('to{rotate:360deg}');
      far(S, `<g style="transform-origin:480px 420px;animation:${turn} 30s linear infinite">${row(40, 0, 1, (_, i) => { const r = 120 + (i % 10) * 46; return `<circle cx="480" cy="420" r="${r}" fill="none" stroke="${['#9fc8ff', '#fff', '#5a9aff'][i % 3]}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="${n(r * 0.5)} ${n(r * 5.8)}" transform="rotate(${i * 47} 480 420)"/>`; })}</g>`);
      up(S, `${P('M330 604V500A150 150 0 0 1 630 500V604Z', '#c9d2de')}${P('M560 604V372A150 150 0 0 1 630 500V604Z', '#8d98ad')}<g style="transform-origin:480px 500px;animation:${open} ${LOOP}s ease-in-out infinite">${P('M440 520V356Q480 342 520 356V520Z', '#0a1430')}</g><g style="transform-origin:480px 520px;animation:${aim} ${LOOP}s ease-in-out infinite">${R(458, 330, 44, 190, '#1a3a7a', 'rx="6"')}${R(452, 316, 56, 26, '#e8b838', 'rx="5"')}<ellipse cx="480" cy="318" rx="26" ry="8" fill="#bfe0ff"/>${R(466, 440, 28, 12, '#e8b838')}</g>${P('M330 604V520H630V604Z', '#dfe5ee')}${R(322, 512, 316, 14, '#5c667c')}${row(7, 350, 42, (x) => R(x, 544, 24, 40, LIT))}`, true, 320);
      S.rise('dizzy', 8, 24, 46);
      chant(S, ['GO', 'BLUE', 'DEVILS!'], { y: 42, size: 78, colors: ['#9fc8ff', '#fff'], step: 10 });
      S.confetti(['#1b49a2', '#d1d5d8', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
