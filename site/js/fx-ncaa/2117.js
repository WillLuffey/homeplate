/* Central Michigan's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { arch, lights, hall, tower, stand, embers, cardStunt, pyro, chant } = K;
  K.college('2117', {
    glow: '#6a0032', eyebrow: 'Fire up, Chips', icon: 'fire', neon: ['#ffd27a', 'oak'],
    // Warriner Hall's central tower.
    town: ['#1f060f', '#ffe0a8', (S) => {
      const o = { c: '#a04a32', d: '#76331f', t: '#ece0c8', r: '#3b4152' };
      return hall(20, 260, 490, { ...o, rt: 'hip', rh: 24, fl: 3, n: 10, gap: [112, 186] }) + tower(112, 72, 350, { ...o, bel: 3, bh: 60, win: 'l', top: 'crown', slits: 2 }) + arch(130, 540, 36, 60, '#2a1410') + stand(S, 700, 965, 560, 420, ['#6a0032', '#ffc82e', '#6a0032'], '#3a2a30') + lights(760, 360);
    }, false],
    scene(S) {
      // Two words, spelled out tile by tile, and everything along the front row goes up.
      S.wash('#ff8a1f', 0.9);
      cardStunt(S, 'FIRE UP', '#6a0032', '#ffc82e', { cs: ['#ffc82e', '#6a0032'] });
      pyro(S, [60, 240, 720, 900], ['#ff6a1f', '#ffc82e', '#fff6c8'], 240);
      embers(S, 480, 440, ['#ffc82e', '#ff6a1f'], 28, 440);
      S.fireworks([[130, 120, '#ffc82e', 0], [830, 110, '#ff7a9a', 0.7], [480, 70, '#fff', 1.3]]);
      chant(S, ['FIRE', 'UP!'], { y: 38, size: 92, colors: ['#ffd27a', '#fff'], step: 12 });
      S.confetti(['#6a0032', '#ffc82e'], 14);
    },
  });
})(window.HP.fxKit);
