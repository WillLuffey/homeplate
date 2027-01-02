/* Samford's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, dome, loom, bulldog, chant, far } = K;
  K.college('2535', {
    glow: '#8a0a2a', eyebrow: 'Pack the library', icon: 'dog-face', neon: ['#a8c8ff', 'book'],
    // Samford's Hodges Chapel with its copper dome, and the white spire of Reid Chapel in Homewood.
    town: ['#14060c', '#ffe0a8', () => hall(20, 240, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 28, win: 'a', fl: 2, n: 9, gap: [88, 178] }) + portico(90, 86, 484, { cols: 4, h: 34 }) + R(98, 430, 70, 40, '#a8523a') + dome(133, 440, 44, { c: '#5f9a8c', t: '#f6f0e2', drum: 26 }) + hall(760, 180, 520, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'gable', rh: 50, win: 'a', fl: 1, n: 6 }) + tower(838, 44, 420, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#e8ecf2', bel: 2, clk: 1, top: 'spire', th: 120 }), false],
    scene(S) {
      // One bark from up on Shades Mountain and every window in Homewood lights up.
      S.wash('#c01a3a', 1.2);
      far(S, P('M-20 600V500Q200 430 480 450T980 480V600Z', '#3a1a30'));
      loom(S, (a) => bulldog(a, { f: '#f4ead8', fd: '#d0bc9a', p: '#7a4a2a', collar: '#0c2340', stud: '#ba0c2f' }), { scale: 0.46, hinge: 480 });
      const ringK = S.kf('0%{scale:.3;opacity:0}20%{opacity:.8}100%{scale:1.6;opacity:0}');
      far(S, row(4, 0, 1, (_, i) => `<circle cx="480" cy="500" r="330" fill="none" stroke="${i % 2 ? '#a8c8ff' : '#ff9ab0'}" stroke-width="12" style="transform-origin:480px 500px;animation:${ringK} 2s ease-out -${i * 0.5}s infinite"/>`));
      chant(S, ['GO', 'BULLDOGS!'], { y: 40, size: 84, colors: ['#a8c8ff', '#fff'], step: 12 });
      S.confetti(['#0c2340', '#ba0c2f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
