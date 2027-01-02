/* Tarleton State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, blaze, embers, bassDrum, chant } = K;
  K.college('2627', {
    glow: '#4f2170', eyebrow: 'Beat the drum', icon: 'oil-drum', neon: ['#d8b0ff', 'stetson'],
    // Tarleton's clock tower and the brick of the Administration Building in Stephenville.
    town: ['#0c0618', '#ffe0a8', () => hall(20, 250, 500, { c: '#a8523a', t: '#e6d8b8', r: '#4a5060', rt: 'flat', fl: 3, n: 9 }) + tower(118, 46, 400, { c: '#c9a080', d: '#987050', t: '#f3ead6', clk: 1, bel: 2, top: 'pyr', th: 50 }) + hall(740, 220, 510, { c: '#a8523a', t: '#e6d8b8', rt: 'flat', fl: 2, n: 8 }), false],
    scene(S) {
      // They beat one drum without stopping, day and night, for a week. Then they light the fire.
      S.wash('#6a2a9a', 1.2);
      blaze(S, 200, 260, { front: false }); blaze(S, 760, 260, { front: false });
      bassDrum(S, { c: '#4f2170', rim: '#c9ced8', head: '#fffaf0', ink: '#4f2170', label: ['TEXANS'] });
      embers(S, 480, 540, ['#ffd23f', '#ff8a1f', '#d8b0ff'], 28, 440);
      chant(S, ['BLEED', 'PURPLE!'], { y: 40, size: 86, colors: ['#d8b0ff', '#fff'], step: 12 });
      S.confetti(['#4f2170', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
