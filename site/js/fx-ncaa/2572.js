/* Southern Miss's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, lights, hall, portico, dome, stand, up, swoop, W, H, LOOP, dot, chant, far, text } = K;
  K.college('2572', {
    glow: '#3a2c00', eyebrow: 'To the top!', icon: 'eagle', neon: ['#ffd24d', 'rose'],
    // The Dome of the Lucas Administration Building, and the All-American Rose Garden before it.
    town: ['#14100a', '#ffe0a8', (S) => hall(20, 260, 500, { c: '#c98a5a', t: '#f6f0e2', r: '#8a5a3a', rt: 'flat', fl: 2, n: 10, gap: [100, 200] }) + portico(104, 92, 490, { cols: 6, h: 32 }) + dome(150, 452, 42, { c: '#c9ced8', t: '#f6f0e2', drum: 34, pin: '#ffc72c' }) + row(13, 16, 24, (x, i) => dot(x, 592, 10, '#1f4a30') + dot(x, 584, 6, ['#e0304a', '#ffc72c', '#ff8aa8'][i % 3])) + stand(S, 690, 980, 560, 430, ['#ffc72c', '#15171d', '#ffc72c'], '#4a4438') + lights(770, 360) + lights(900, 350), false],
    scene(S) {
      // Two words build section by section up the stands, and a golden eagle takes them literally.
      S.wash('#ffc72c', 1);
      ['SOUTHERN', 'MISS', 'TO THE TOP!'].forEach((t, i) => S.svg(text(480, 560 - i * 2, [110, 150, 100][i], '#ffd24d', t), 0, 0, W, H, `${S.kf(`0%,${4 + i * 9}%{opacity:0;translate:0 60px}${7 + i * 9}%{opacity:1;translate:0 0}${11 + i * 9}%{opacity:1;translate:0 ${i === 2 ? 0 : -40}px}${13 + i * 9}%,100%{opacity:0;translate:0 -160px}`)} ${LOOP}s linear infinite`, true));
      const rays = S.kf('to{rotate:360deg}');
      far(S, `<g style="transform-origin:480px 470px;animation:${rays} 40s linear infinite">${row(12, 0, 30, (a) => P('M480 470L440 -200H520Z', '#ffc72c', `opacity=".16" transform="rotate(${a} 480 470)"`))}</g>`);
      swoop(S, { fe: '#ffd76a', ed: '#8a5a0a', tip: '#3a2a08', c1: '#e0a82a', c2: '#a87414', arm: '#6e4a10', armHi: '#e0a82a', tail: '#e0a82a', tailHi: '#ffe08a', chest: '#a87414', side: '#6e4a10', streak: '#ffd76a', hd: '#fff3cf', hdEdge: '#d8b04a', brow: '#c99a3a', bib: '#fff3cf', iris: '#e88a0a' }, { w: 540, from: 40 });
      chant(S, ['S-M-T-T-T'], { y: 42, size: 84, colors: ['#ffd24d'], at: 44 });
      S.confetti(['#ffc72c', '#111', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
