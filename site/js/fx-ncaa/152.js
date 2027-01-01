/* NC State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, glow, hall, pines, loom, wolf, orb, eyesUp, chant, fill } = K;
  K.college('152', {
    glow: '#cc0000', eyebrow: 'Howl', icon: 'wolf', neon: ['#ff6a5a', 'pine'],
    // The Memorial Belltower, turned red for a win, and the brick halls round the Court.
    town: ['#1f0505', '#ffe0a8', () => glow(95, 400, 110, 200, '#ff2a1f', 0.45) + R(66, 270, 58, 330, '#d8b0a0') + R(110, 270, 14, 330, '#a87a6a') + row(3, 72, 14, (x) => R(x, 300, 8, 190, '#ff3b2f')) + arch(76, 510, 36, 90, '#3a1210') + R(58, 258, 74, 14, '#e6c4b4') + R(72, 210, 46, 50, '#e6c4b4') + row(3, 77, 14, (x) => arch(x, 216, 9, 42, '#ff3b2f')) + P('M68 212L95 166L122 212Z', '#d8b0a0') + hall(140, 130, 500, { rt: 'hip', fl: 3 }) + hall(700, 250, 490, { rt: 'hip', fl: 3, n: 10 }) + pines([[660, 120], [640, 90], [300, 90]], '#1c3a2c'), false],
    scene(S) {
      // The red light goes on over the moon and the pack opens its eyes.
      orb(S, 480, 420, 210, '#ffd9c0', { halo: 0.3 }); S.wash('#cc0000', 1.3);
      loom(S, (a) => wolf(a, { iris: '#ff4a3a' }), { scale: 0.44 });
      eyesUp(S, '#ff5a3a', [[250, 560, 16], [330, 530, 12], [640, 536, 13], [716, 562, 17]]);
      const ring = S.kf('0%{scale:.3;opacity:.9}100%{scale:2;opacity:0}');
      S.svg([0, 0.6, 1.2].map((d) => `<circle cx="480" cy="500" r="200" fill="none" stroke="#fff" stroke-width="5" style="transform-origin:480px 500px;animation:${ring} 1.8s ease-out ${d}s infinite"/>`).join(''));
      chant(S, ['A-', 'OOOO', 'OOO!'], { y: 38, size: 92, colors: ['#fff', '#ff6a5a'], step: 8, gap: 4 });
      S.confetti(['#cc0000', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
