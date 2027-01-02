/* Furman's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, hall, tower, gallop, horse, orb, chant, far } = K;
  K.college('231', {
    glow: '#4a2a8a', eyebrow: 'F U all the time', icon: 'horse', neon: ['#d8c0ff', 'lantern'],
    // Furman's Bell Tower out on its own little point in Swan Lake, with Paris Mountain behind.
    town: ['#0c0820', '#ffe0a8', (S) => hall(20, 200, 510, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, win: 'a', fl: 2, n: 7 }) + trees(S, [[250, 46]], '#1c3a2a') + P('M730 600Q800 560 900 566T980 580V600Z', '#2a4a34') + tower(806, 52, 340, { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#4a5060', bel: 2, win: 'a', top: 'pyr', th: 80 }) + trees(S, [[910, 44]], '#1c3a2a'), false],
    scene(S) {
      // A paladin is a knight with a cause. This one rides along the lake at full tilt, in purple, by lantern light.
      S.wash('#6a3ac0', 1.3);
      far(S, P('M-20 600V510Q160 420 320 470Q480 380 640 450Q800 420 980 500V600Z', '#2e2458'));
      orb(S, 600, 400, 70, '#f0e4ff', { halo: 0.5 });
      gallop(S, (k) => horse(k, { f: '#f4f2f8', fd: '#b0a8c4', hi: '#fff', mane: '#5a2f9a', blaze: '#d8c0ff', sock: '#5a2f9a' }) + P('M136 72Q200 58 268 70L284 156Q200 180 126 158Z', '#5a2f9a') + P('M126 158Q200 180 284 156L287 168Q200 194 124 170Z', '#e8dcff') + P('M178 92H230V126Q226 148 204 156Q182 148 178 126Z', '#e8dcff') + P('M199 92H209V156H199ZM178 114H230V124H178Z', '#5a2f9a') + P('M322 60L372 32L384 58L350 84Z', '#c9ced8'), { w: 440, y: 326, t: 0.42, dust: '#c8b0f0' });
      K.sea(S, '#3a2a7a', 0.9, 34);
      chant(S, ['GO', 'PALADINS!'], { y: 40, size: 86, colors: ['#d8c0ff', '#fff'], step: 12 });
      S.confetti(['#582c83', '#a7a8aa', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
