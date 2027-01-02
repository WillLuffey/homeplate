/* Clarkson's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, pines, up, helm, plant, swordOf, chant } = K;
  K.college('2137', {
    glow: '#0a5a34', eyebrow: 'Golden Knights, north country', icon: 'snowman-without-snow', neon: ['#ffe08a', 'shield'],
    // Old Main's tall sandstone tower in Potsdam, and the Raquette River falls.
    town: ['#04160e', '#ffe0a8', () => hall(20, 220, 500, { c: '#b8846a', d: '#8a5a44', t: '#e6d8c0', r: '#4a5060', rt: 'hip', rh: 40, win: 'a', fl: 3, n: 7 }) + tower(104, 56, 390, { c: '#b8846a', d: '#8a5a44', t: '#e6d8c0', r: '#4a5060', bel: 2, win: 'a', top: 'pyr', th: 80 }) + pines([[730, 210], [780, 250], [850, 220], [920, 260]], '#12302a'), false],
    scene(S) {
      // Gold plate from crest to collar, and a face nobody has ever seen. He salutes the snow.
      S.wash('#0a8a44', 1.2);
      up(S, `<g transform="translate(350 330) scale(1.12)">${helm({ crest: '#0a6a3a', cd: '#043a1e', c: '#ffd75a', d: '#b8861a' })}</g>`, false, 340);
      [280, 680].forEach((x, i) => plant(S, swordOf('#fff3c0', '#c9a23a', '#0a6a3a', '#043a1e'), 72, x, { at: 14 + i * 4, h: 260 }));
      S.fall('snowflake', 26, 14, 32);
      S.fireworks([[130, 110, '#ffd75a', 0.1], [840, 110, '#8affb0', 0.9]]);
      chant(S, ['GO', 'KNIGHTS!'], { y: 38, size: 90, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#004e42', '#ffcd00', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
