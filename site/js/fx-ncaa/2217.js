/* Fairfield's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, trees, hall, gallop, orb, deer, line, chant, far } = K;
  K.college('2217', {
    glow: '#a00a20', eyebrow: 'Stags by the Sound', icon: 'deer', neon: ['#ffb0b8', 'antlers'],
    // Bellarmine Hall, the old Lashar mansion, and the Egan Chapel's tall glass front above Long Island Sound.
    town: ['#14060a', '#ffe0a8', (S) => hall(20, 250, 490, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a3a34', rt: 'gable', rh: 56, fl: 2, n: 8 }) + [50, 200].map((x) => R(x, 410, 18, 50, '#6c675c')).join('') + P('M760 600V480L860 380L960 480V600Z', '#c9bfa8') + P('M820 600V480L860 430L900 480V600Z', '#8fc0e0') + line('M860 430V600M820 520H900', '#f6f0e2', 5) + line('M860 380V330M846 346H874', '#f6f0e2', 5) + trees(S, [[720, 60]], '#1c3a2a'), false],
    scene(S) {
      // One set of antlers against the moon, perfectly still. Then the whole ridge starts to run.
      S.wash('#c8102e', 1.3);
      orb(S, 480, 420, 140, '#fff3d8', { halo: 0.5 });
      far(S, P('M-20 600V540Q200 500 420 520T980 510V600Z', '#2a1a24'));
      gallop(S, (k, i) => deer(k, { f: ['#b0744a', '#94603a'][i % 2], fd: '#6a3f22', belly: '#f4e6cf', horn: '#f4ead2' }), { w: 400, y: 356, count: 2, gap: 420, t: 0.44, dust: '#e0b0a0' });
      chant(S, ['GO', 'STAGS!'], { y: 38, size: 94, colors: ['#ffb0b8', '#fff'], step: 12 });
      S.confetti(['#e0143e', '#15151a', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
