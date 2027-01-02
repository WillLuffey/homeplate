/* Montana State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { cat, hall, tower, peaks, pines, stars, loom, chant, far, text } = K;
  K.college('147', {
    glow: '#003875', eyebrow: 'Big Sky, big cat', icon: 'star', neon: ['#ffd88a', 'antlers'],
    // Montana Hall's brick and cupola, and the M on the Bridgers.
    town: ['#051226', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6d8b8', r: '#4a5060' };
      return hall(30, 230, 490, { ...o, rt: 'mansard', rh: 44, win: 'a', fl: 3, n: 8, dorm: 3 }) + tower(124, 40, 420, { c: '#f3ead6', d: '#cfc4a8', t: '#f3ead6', r: '#4a5060', bel: 2, top: 'dome', th: 24 }) + pines([[690, 160], [730, 200], [900, 190], [940, 160]], '#14304a');
    }, false],
    scene(S) {
      // More stars than you have ever seen at once, and two of them blink.
      far(S, peaks([[240, 380, 1.3], [480, 340, 1.1], [780, 360, 1.4]], '#33507a', '#22385a', 0.5) + text(700, 520, 50, '#ffd88a', 'M'));
      stars(S, 90); S.wash('#003875', 1.5);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6a5440', '#a8865e', '#d0b088'], ear: '#6a5440', br: '#b8946a', sh: '#6a5440', ch: '#fbf2e0', tuft: '#15151c', lidc: '#a8865e', iris: ['#fff6c0', '#ffc72c', '#a86a00'] }), { scale: 0.48 });
      S.fireworks([[120, 110, '#ffd88a', 0.2], [850, 110, '#8fc4ff', 1]]);
      chant(S, ['GO', 'CATS', 'GO!'], { y: 38, size: 90, colors: ['#ffd88a', '#fff', '#ffd88a'], step: 10 });
      S.confetti(['#003875', '#b9975b', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
