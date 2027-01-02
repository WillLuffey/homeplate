/* Austin Peay's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, hall, tower, portico, up, toss, LOOP, dot, chant } = K;
  K.college('2046', {
    glow: '#8e0b0b', eyebrow: 'Let\'s go Peay', icon: 'top-hat', neon: ['#ffb0a0', 'riverboat'],
    // The Browning Building's columns and lantern, where a castle-walled college once stood.
    town: ['#17060a', '#ffe0a8', (S) => hall(20, 260, 490, { c: '#a8523a', t: '#f6f0e2', r: '#3b4152', rt: 'hip', rh: 26, fl: 3, n: 10, gap: [106, 194] }) + portico(108, 84, 474, { cols: 4, h: 30 }) + tower(134, 32, 410, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#3b4152', bel: 2, top: 'spire', th: 50 }) + hall(750, 210, 510, { c: '#a8523a', rt: 'hip', fl: 2, n: 7 }) + trees(S, [[700, 50]], '#1c3a2a'), false],
    scene(S) {
      // The Governor tips his hat, and the thing he keeps under it gets loose all over Clarksville.
      S.wash('#c41e3a', 1.2);
      const tip = S.kf('0%,24%{rotate:0deg;translate:0 0}30%,66%{rotate:-38deg;translate:-70px -50px}76%,100%{rotate:0deg;translate:0 0}');
      up(S, `<g style="transform-origin:380px 560px;animation:${tip} ${LOOP}s ease-in-out infinite">${P('M392 400Q480 376 568 400L556 556H404Z', '#1c1c24')}${P('M540 394L568 400L556 556H528Z', '#0c0c12')}<ellipse cx="480" cy="396" rx="88" ry="16" fill="#2c2c38"/>${P('M401 516H559L556 556H404Z', '#c41e3a')}<ellipse cx="480" cy="560" rx="152" ry="24" fill="#22222c"/><ellipse cx="480" cy="555" rx="140" ry="17" fill="#2c2c38"/></g>`, true, 300);
      toss(S, `${dot(30, 30, 28, '#5a9a2a')}${dot(22, 22, 10, '#a8e06a')}`, 60, 60, 44, { lo: 18, hi: 40, at: 28, every: 1, peak: 20 });
      chant(S, ['LET’S', 'GO', 'PEAY!'], { y: 40, size: 84, colors: ['#fff', '#ffb0a0', '#a8e06a'], step: 10 });
      S.confetti(['#8e0b0b', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
