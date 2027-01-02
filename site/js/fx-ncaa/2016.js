/* Alcorn State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, glow, hall, tower, portico, W, H, LOOP, dot, chant, burst, far } = K;
  K.college('2016', {
    glow: '#46166b', eyebrow: 'Dyn-O-Mite', icon: 'firecracker', neon: ['#ffd87a', 'M60 560H540M100 520H200V120H100ZM250 520H350V120H250ZM400 520H500V120H400ZM80 120H220M230 120H370M380 120H520M80 520H220M230 520H370M380 520H520M150 130V510M300 130V510M450 130V510'],
    // Oakland Chapel, whose iron stairs came off the burned mansion at Windsor, and the columns still standing there.
    town: ['#0e0618', '#ffe0a8', () => hall(40, 210, 500, { c: '#b8684a', t: '#f6f0e2', r: '#4a5060', rt: 'gable', rh: 46, win: 'a', fl: 1, n: 6, gap: [90, 202] }) + portico(88, 114, 494, { cols: 6, h: 40 }) + tower(128, 36, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#4a5060', bel: 2, clk: 1, top: 'dome', th: 30 }) + row(7, 690, 42, (x, i) => R(x, 400 + (i % 3) * 14, 20, 200, '#c9b8a0') + R(x + 13, 400 + (i % 3) * 14, 7, 200, '#8f8068') + R(x - 5, 392 + (i % 3) * 14, 30, 12, '#8a7a62')) + R(686, 388, 74, 10, '#8a7a62'), false],
    scene(S) {
      // The band is called the Sounds of Dyn-O-Mite. Somebody took that literally and lit the fuse.
      S.wash('#6a2a9a', 1.2);
      const gone = S.kf('0%,3%{translate:0 280px;scale:1}12%,52%{translate:0 0;scale:1}55%,100%{translate:0 0;scale:0}'), fuse = S.kf('0%,14%{offset-distance:0%;opacity:0}15%{offset-distance:0%;opacity:1}52%{offset-distance:100%;opacity:1}53%,100%{offset-distance:100%;opacity:0}');
      S.svg(`<g style="transform-origin:480px 560px;animation:${gone} ${LOOP}s ease-out infinite">${row(5, 380, 42, (x, i) => R(x, 440 - (i % 2) * 16, 40, 160, i % 2 ? '#8a3ac0' : '#5a1f8a', 'rx="8"') + R(x + 28, 440 - (i % 2) * 16, 12, 160, '#2a0c48', 'rx="6" opacity=".6"'))}${R(370, 500, 226, 20, '#ffc72c')}${R(370, 560, 226, 14, '#ffc72c')}<path d="M480 424Q470 380 540 390Q640 400 650 470Q660 540 740 560" fill="none" stroke="#e6d8b8" stroke-width="7"/></g><g style="offset-path:path('M740 560Q660 540 650 470Q640 400 540 390Q470 380 480 424');animation:${fuse} ${LOOP}s linear infinite">${dot(0, 0, 20, 'rgba(255,210,63,.4)')}${dot(0, 0, 10, '#fff6c8')}</g>`, 0, 0, W, H, '', true);
      [53, 54, 55].forEach((a, i) => burst(S, 480, 500, [['#ffd23f', '#fff'], ['#c08aff', '#8a3ac0'], ['#ff8a1f', '#ffc72c']][i], a, 26, 340 + i * 70));
      const flash = S.kf('0%,52%{opacity:0}54%{opacity:1}64%,100%{opacity:0}'); far(S, `<g style="animation:${flash} ${LOOP}s linear infinite">${glow(480, 480, 460, 300, '#ffd87a', 0.9)}</g>`);
      chant(S, ['DYN-', 'O-', 'MITE!'], { y: 38, size: 92, colors: ['#ffd87a', '#fff', '#d8a0ff'], at: 50, step: 5, gap: 4 });
      S.confetti(['#46166b', '#ffc72c', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
