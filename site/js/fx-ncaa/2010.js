/* Alabama A&M's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hills, hall, portico, loom, bulldog, launch, line, chant } = K;
  K.college('2010', {
    glow: '#660000', eyebrow: 'Atop the Hill', icon: 'rocket', neon: ['#ffb0b0', 'planet'],
    // The Hill above Huntsville, and the Saturn V that stands over the whole city.
    town: ['#16060a', '#ffe0a8', () => hills([[60, 540], [180, 500], [330, 540], [620, 580], [960, 570]], '#1c3a2a') + hall(60, 210, 490, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 8, gap: [134, 196] }) + portico(136, 58, 478, { cols: 4, h: 24 }) + R(820, 300, 44, 300, '#f4f6fa') + P('M820 300L842 226L864 300Z', '#f4f6fa') + R(820, 380, 44, 22, '#15151a') + R(820, 480, 22, 50, '#15151a') + R(842, 530, 22, 40, '#15151a') + P('M820 560L800 600H820ZM864 560L884 600H864Z', '#c9ced8') + line('M842 226V204', '#c9ced8', 3) + hall(890, 90, 550, { c: '#8d98ad', rt: 'flat', fl: 1, n: 3 }), false],
    scene(S) {
      // Huntsville builds moon rockets. The bulldog on the Hill has a front row seat to every one of them.
      S.wash('#8a0a1e', 1.3);
      launch(S, [180, 700], { c: '#f4f6fa', t: '#a0101e', k: '#15151a', w: 92, at: 12, every: 24 });
      loom(S, (a) => bulldog(a, { collar: '#660000', stud: '#fff', p: '#8a5a3a' }), { scale: 0.44, hinge: 480 });
      chant(S, ['GO', 'DOGS!'], { y: 38, size: 92, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#660000', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
