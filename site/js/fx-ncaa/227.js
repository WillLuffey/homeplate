/* Rhode Island's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, gallop, beast, beacon, breaker, W, H, chant } = K;
  K.college('227', {
    glow: '#002147', eyebrow: 'Ocean State', icon: 'ram', neon: ['#9fd0f4', 'lighthouse'],
    // Green Hall's granite on the Quad, and the Newport Bridge.
    town: ['#06142a', '#ffe0a8', () => hall(20, 200, 510, { c: '#a8a8a8', d: '#787880', t: '#d0d0d0', r: '#4a5060', rt: 'hip', rh: 34, win: 'a', fl: 2, n: 7 }) + K.suspension(640, 980, 360, 530, '#a8d8c8'), false],
    scene(S) {
      // Head down into the breakers off Point Judith, one ram, no hesitation.
      S.wash('#75b2dd', 1.2);
      S.svg(P('M96 600L110 380H150L164 600Z', '#f6f0e2') + P('M104 480L106 440H154L156 480Z', '#8a4a2a') + R(104, 366, 52, 14, '#3b4152') + R(112, 334, 36, 34, '#ffe9a0') + P('M106 336L130 308L154 336Z', '#3b4152'), 0, 0, W, H, '', false);
      beacon(S, 130, 350, '#fff3b0', { wide: 80 });
      breaker(S, { c: '#2a6a9a', hi: '#a8e0ff' });
      gallop(S, (k) => beast(k, { kind: 'ram', f: '#f0e9da', fd: '#b8ae98', hi: '#fff', horn: '#c9a46a' }), { w: 420, y: 356, dust: '#dff4ff', t: 0.42 });
      chant(S, ['GO', 'RHODY!'], { y: 38, size: 92, colors: ['#9fd0f4', '#fff'], step: 12 });
      S.confetti(['#002147', '#75b2dd', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
