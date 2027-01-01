/* Washington State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, glow, cat, hall, tower, arena, risen, loom, chant } = K;
  K.college('265', {
    glow: '#a60f2d', eyebrow: 'Ol\' Crimson', icon: 'sheaf-of-rice', neon: ['#ff8a9a', 'flag'],
    // Bryan Hall's clock tower, glowing crimson, in the rolling wheat of the Palouse.
    town: ['#1f060c', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#ece0c8', r: '#3b4152' };
      return P('M-20 600V540Q180 490 380 550Q560 500 760 545Q880 510 980 535V600Z', '#a8882e') + P('M-20 600V570Q220 530 460 575Q700 535 980 572V600Z', '#c9a63c') + hall(30, 220, 510, { ...o, win: 'a', fl: 2, rt: 'hip' }) + tower(104, 62, 330, { ...o, clk: 1, bel: 2, top: 'pyr', th: 80, slits: 1 }) + glow(135, 300, 90, 90, '#ff3a5a', 0.5) + arena(720, 230, 500, { c: '#5a1422', t: '#c9ced8', name: 'GO COUGS', size: 24 });
    }, false],
    scene(S) {
      // The flag that turns up at every kickoff in America, rain or shine, flies over a cougar's head.
      S.wash('#a60f2d', 1.3);
      loom(S, (a) => cat(a, { st: '', f: ['#6a5a4e', '#a08a76', '#c4b09a'], ear: '#6a5a4e', br: '#b09a84', sh: '#6a5a4e', lidc: '#a08a76', iris: ['#ffe9ec', '#ff6a7f', '#8a0a22'] }), { scale: 0.45 });
      K.flag(S, 250, 372, '#a60f2d', 'COUGS', { size: 36, anim: risen(S, 300) }); K.flag(S, 620, 372, '#a60f2d', 'COUGS', { size: 36, anim: risen(S, 300) });
      chant(S, ['GO', 'COUGS!'], { y: 38, size: 92, colors: ['#fff', '#ff8a9a'], step: 12 });
      S.confetti(['#a60f2d', '#c9ced8', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
