/* UTSA's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, n, up, puffs, orb, roadrunner, line, act, svg, chant } = K;
  K.college('2636', {
    glow: '#f15a22', eyebrow: 'Birds up', icon: 'cactus', neon: ['#ff9a6a', 'boot'],
    // The Tower of the Americas, and the mission front every San Antonian knows by its curve.
    town: ['#0a1426', '#ffe0a8', () => R(872, 280, 16, 320, '#c9ced8') + R(884, 280, 4, 320, '#8d98ad') + P('M836 290H924L912 318H848Z', '#dfe5ee') + P('M846 290Q880 250 914 290Z', '#8d98ad') + line('M880 262V210', '#ff6a4a', 4) + R(30, 500, 230, 100, '#d8c49c') + P('M100 500V470Q104 460 118 458Q122 430 145 426Q168 430 172 458Q186 460 190 470V500Z', '#d8c49c') + R(100, 480, 90, 120, '#e0cea8') + arch(130, 540, 30, 60, '#4a3424') + [[108], [172]].map(([x]) => R(x, 496, 10, 30, '#b8a47c') + R(x, 548, 10, 52, '#b8a47c')).join('') + R(138, 490, 14, 20, '#4a3424') + [[690, 130], [780, 110], [320, 90]].map(([x, h]) => line(`M${x} 600V${600 - h}M${x} ${600 - h * 0.4}h-20v-${n(h * 0.3)}M${x} ${600 - h * 0.55}h20v-${n(h * 0.24)}`, '#1f5a3a', 14)).join(''), false],
    scene(S) {
      // A roadrunner, legs a blur, gone before the dust has settled.
      S.wash('#f15a22', 1.2); orb(S, 480, 470, 150, '#ffb060');
      const bird = svg(roadrunner(S), 340, 240), zip = [[0, -900, 352], [5, -900, 352], [26, 200, 352], [29, 300, 352, -8], [44, 310, 352], [47, 290, 352, 6], [55, 1500, 352], [56, 1500, 372], [60, 1500, 372]];
      act(S, `<div style="position:absolute;inset:0">${puffs(S, '#e8b080', 130, 160, 10)}</div>${bird}`, 350, 247, [...zip, [61, -900, 372], [68, -900, 372], [80, 1500, 372], [100, 1500, 372]]);
      up(S, `${R(0, 594, 960, 8, '#5a3a22')}${row(13, 20, 76, (x) => R(x, 596, 40, 4, '#ffd23f'))}`, true, 40);
      chant(S, ['BIRDS', 'UP!'], { y: 38, size: 92, colors: ['#ff9a6a', '#fff'], step: 12 });
      S.confetti(['#f15a22', '#0c2340', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
