/* Long Island University's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, hall, water, leap, finned, W, H, line, chant } = K;
  K.college('110133', {
    glow: '#0a5a8a', eyebrow: 'Fins up', icon: 'shark', neon: ['#9fe8ff', 'bridge'],
    // The Brooklyn Bridge's stone towers, and Winnick House, the cereal heiress's Tudor mansion out at Post.
    town: ['#041826', '#ffe0a8', () => R(-20, 500, 380, 9, '#8d98ad') + [90, 250].map((x) => R(x, 340, 54, 260, '#b08a64') + R(x + 42, 340, 12, 260, '#7c5e40') + R(x - 4, 332, 62, 10, '#d8b88a') + [x + 7, x + 27].map((q) => lancet(q, 380, 14, 110, '#0a2434')).join('')).join('') + line('M-20 420Q40 470 117 344Q190 560 277 344Q320 440 370 480', '#c9ced8', 4) + hall(740, 220, 510, { c: '#a8684a', d: '#7c4a30', t: '#5a3a28', r: '#5a4038', rt: 'gable', rh: 50, fl: 2, n: 7 }) + [790, 900].map((x) => R(x, 430, 16, 50, '#7c4a30')).join(''), false],
    scene(S) {
      // One fin in the East River. Then three. Then the biggest one decides the surface is optional.
      S.wash('#1f9ad0', 1.3);
      const cruise = (a, b) => S.kf(`0%{translate:${a}px 0}50%{translate:${b}px 0}50.1%{translate:${b}px 0}100%{translate:${a}px 0}`);
      S.svg([[520, 0, 900, 11], [550, 700, -100, 13]].map(([y, a, b, t]) => `<g style="animation:${cruise(a, b)} ${t}s linear infinite">${P(`M0 ${y + 20}Q14 ${y - 30} 50 ${y - 44}Q40 ${y} 60 ${y + 20}Z`, '#4a6a84')}</g>`).join(''), 0, 0, W, H, '', false);
      leap(S, finned({ kind: 'shark', f: '#5c8aa8', belly: '#eef6fb' }), 300, 160, { size: 380, count: 1, c: '#bff0ff', y: 580, reach: 220, hops: 2 });
      water(S, '#1f7ab0', 66);
      chant(S, ['FINS', 'UP!'], { y: 38, size: 96, colors: ['#9fe8ff', '#ffe08a'], step: 12 });
      S.confetti(['#69b3e7', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
