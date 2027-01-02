/* UT Rio Grande Valley's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, arch, row, hall, tower, palmRow, gallop, horse, orb, chant, far } = K;
  K.college('292', {
    glow: '#a03a0a', eyebrow: 'Vaqueros al Valle', icon: 'cactus', neon: ['#ffd0a0', 'M300 120A170 90 0 1 1 299 120M300 300Q340 380 260 440T320 560'],
    // The Spanish-style white arches and red tile of the Brownsville and Edinburg campuses, palms all the way down.
    town: ['#160a06', '#ffe0a8', () => hall(20, 290, 510, { c: '#f0e4cc', d: '#c9b690', t: '#fff8e8', r: '#b8442e', rt: 'hip', rh: 26, win: 'a', fl: 1, n: 11 }) + row(8, 30, 34, (x) => arch(x, 560, 24, 40, '#5a3424')) + tower(120, 58, 400, { c: '#f0e4cc', d: '#c9b690', t: '#fff8e8', r: '#b8442e', bel: 2, win: 'a', top: 'pyr', th: 44 }) + palmRow([[60, 200], [250, 210], [720, 190], [790, 230], [870, 200], [940, 220]]), false],
    scene(S) {
      // The first cowboys were vaqueros, and the first ranches were right here. Everybody else is doing an impression.
      S.wash('#d8601a', 1.3);
      orb(S, 480, 430, 130, '#ffc86a', { halo: 0.5 });
      far(S, P('M-20 600V560Q240 536 480 552T980 548V600Z', '#3a1a14'));
      const loop2 = S.kf('0%{rotate:0deg}100%{rotate:360deg}');
      gallop(S, (k) => horse(k, { f: '#b8743a', fd: '#7a4618', hi: '#e8a860', mane: '#f4e6c8', blaze: '#fff', sock: '#fff' }) + P('M170 70Q196 46 214 66Q240 56 252 70L246 90H174Z', '#4a2414') + P('M150 82Q200 72 262 84L268 140Q200 156 146 138Z', '#e05a1a') + row(4, 158, 28, (x) => P(`M${x} 90L${x + 12} 110L${x} 130L${x - 12} 110Z`, '#fff')) + P('M206 50L212 66H200Z', '#4a2414') + `<path d="M210 54Q270 -10 330 -40" stroke="#f0d8a0" stroke-width="5" fill="none"/><g style="transform:translate(350px,-52px) scaleY(.4)"><g style="animation:${loop2} .7s linear infinite"><circle r="86" fill="none" stroke="#f0d8a0" stroke-width="9" stroke-dasharray="18 5"/></g></g>`, { w: 430, y: 336, t: 0.42, dust: '#f0c890' });
      chant(S, ['¡VAMOS,', 'VAQUEROS!'], { y: 46, size: 66, colors: ['#ffd0a0', '#fff'], step: 12 });
      S.confetti(['#f05023', '#828a8f', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
