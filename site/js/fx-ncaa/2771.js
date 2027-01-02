/* Merrimack's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, portico, pines, up, helm, swordOf, clash, chant } = K;
  K.college('2771', {
    glow: '#0a2a6a', eyebrow: 'Mack attack', icon: 'helmet', neon: ['#ffe08a', 'swords'],
    // Austin Hall on the main lawn in North Andover, and the chapel's white spire.
    town: ['#051028', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#4a5060' };
      return hall(20, 260, 490, { ...o, rt: 'hip', rh: 30, fl: 3, n: 9, gap: [108, 192] }) + portico(110, 80, 476, { cols: 4, h: 28 }) + hall(740, 130, 520, { ...o, rt: 'gable', rh: 50, win: 'a', fl: 1, n: 4 }) + tower(876, 44, 420, { ...o, bel: 2, win: 'a', clk: 1, top: 'spire', th: 130 }) + pines([[700, 190], [940, 170]], '#12302a');
    }, false],
    scene(S) {
      // The helmet comes up, the blades meet in front of it, and the snow jumps off the whole valley.
      S.wash('#1a4ab0', 1.2);
      up(S, `<g transform="translate(350 332) scale(1.12)">${helm({ crest: '#f1b82d', cd: '#a87410', c: '#c9d2de', d: '#7a88a4' })}</g>`, false, 340);
      clash(S, swordOf('#eef2f8', '#9aa6ba', '#f1b82d', '#0a2a6a'), 104, { y: 320, h: 300, front: true });
      S.fall('snowflake', 18, 12, 28);
      chant(S, ['GO', 'MACK!'], { y: 38, size: 96, colors: ['#ffe08a', '#8fb8ff'], step: 12 });
      S.confetti(['#003768', '#f1b82d', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
