/* Jackson State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, cat, hall, portico, dome, loom, chant, burst, far } = K;
  K.college('2296', {
    glow: '#0a2a6a', eyebrow: 'Sonic boom', icon: 'collision', neon: ['#8fb8ff', 'horn'],
    // The Mississippi capitol with the gold eagle on its dome, and Ayer Hall, oldest on the yard.
    town: ['#061230', '#ffe0a8', () => {
      const w = '#e6e0d0';
      return hall(10, 300, 500, { c: w, d: '#b4ae9c', t: '#fff', rt: 'flat', fl: 2, n: 12, gap: [112, 208] }) + portico(114, 92, 490, { c: '#fff', d: w, cols: 6, h: 26 }) + dome(160, 460, 58, { c: '#b4ae9c', t: w, drum: 52, pin: '#ffd23f' }) + P('M136 366L160 356L184 366L160 374Z', '#ffd23f') + hall(740, 210, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'mansard', rh: 40, fl: 3, n: 7 });
    }, false],
    scene(S) {
      // You can see this one before you hear it: a tiger roars and the shock wave takes the windows with it.
      S.wash('#1a4ab0', 1);
      const ringK = S.kf('0%{scale:.15;opacity:1}100%{scale:2.4;opacity:0}');
      far(S, [0, 0.35, 0.7, 1.05].map((z) => `<ellipse cx="480" cy="470" rx="330" ry="210" fill="none" stroke="${z % 0.7 ? '#fff' : '#8fb8ff'}" stroke-width="12" style="transform-origin:480px 470px;animation:${ringK} 1.4s ease-out -${z}s infinite"/>`).join(''));
      loom(S, (a) => cat(a, { f: ['#1a3a7a', '#4a7ac8', '#a8c8f8'], ear: '#1a3a7a', br: '#5a8ad8', sh: '#1a3a7a', lidc: '#4a7ac8', iris: ['#fff', '#8fd0ff', '#1a5a9a'] }), { scale: 0.46 });
      [24, 48, 70].forEach((a) => burst(S, 480, 480, ['#fff', '#8fb8ff', '#ffe14d'], a, 16, 330));
      chant(S, ['SONIC', 'BOOM!'], { y: 38, size: 88, colors: ['#8fb8ff', '#fff'], step: 16 });
      S.confetti(['#002147', '#8fb8ff', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
