/* Michigan State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, lancet, row, trees, tower, arena, helm, plant, spearOf, svg, rear, chant } = K;
  K.college('127', {
    glow: '#18713f', eyebrow: 'Go Green. Go White.', icon: 'helmet', neon: ['#5dffa8', 'laurel'],
    // Beaumont Tower, the carillon on the site of the first hall, above the Red Cedar's trees.
    town: ['#06180f', '#ffe0a8', (S) => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#e6d8b8', r: '#3b4152' };
      return tower(70, 66, 300, { ...o, bel: 2, bh: 80, win: 'l', clk: 1, top: 'pins', th: 50, slits: 2 }) + R(56, 540, 94, 60, o.c) + lancet(88, 552, 28, 48, '#3a1a12') + trees(S, [[30, 40], [180, 46], [240, 34]], '#153a26') + arena(690, 250, 490, { c: '#a5502f', t: '#e6d8b8', name: 'SPARTY ON', size: 26, ink: '#fff' });
    }, false],
    scene(S) {
      // Spears come down in a row and a Spartan helmet rises between them.
      S.wash('#18713f', 1.4);
      [250, 330, 630, 710].forEach((x, i) => plant(S, spearOf('#8a6636', '#e9eef5', '#18713f'), 62, x, { at: 8 + i * 4, h: 220, from: i < 2 ? -1 : 1, lean: 4 }));
      rear(S, svg(helm({ c: '#dfe5ee', d: '#9aa6ba', crest: '#18713f', cd: '#0c3a20' }), 240, 240), 372, 216, 216, { at: 14, top: 372 });
      chant(S, ['GO', 'GREEN'], { y: 30, size: 84, colors: ['#5dffa8'], at: 4, step: 6 });
      S.confetti(['#18453b', '#5dffa8', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
