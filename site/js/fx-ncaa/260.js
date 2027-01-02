/* Saint Michael's's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, pines, gallop, horse, line, chant, far } = K;
  K.college('260', {
    glow: '#4a1a8a', eyebrow: 'Knights of the Green Mountains', icon: 'maple-leaf', neon: ['#ffe08a', 'horseshoe'],
    // The chapel's tall brick and glass bell tower in Colchester, with Mount Mansfield's long profile behind.
    town: ['#0c0620', '#ffe0a8', () => hall(20, 220, 510, { c: '#a8523a', t: '#f0e8d8', r: '#4a5060', rt: 'gable', rh: 46, win: 'a', fl: 2, n: 7 }) + R(250, 340, 12, 260, '#a8523a') + R(286, 340, 12, 260, '#7c3826') + R(262, 352, 24, 248, '#8fb0e0') + R(246, 330, 56, 12, '#f0e8d8') + line('M274 330V286M262 300H286', '#ffe08a', 5) + hall(760, 200, 520, { c: '#a8523a', t: '#f0e8d8', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 7 }) + pines([[725, 190]], '#12302a'), false],
    scene(S) {
      // A purple knight, a snowed-in valley, and a horse that has done this hill before.
      S.wash('#6a2ac8', 1.3);
      far(S, P('M-20 600V500Q160 440 280 420L330 396L380 410L440 380L520 372L580 396L680 410Q820 450 980 480V600Z', '#3a4a7a') + P('M280 420L330 396L380 410L440 380L520 372L580 396L560 404L510 392L450 400L390 424L336 412Z', '#eef2fc') + P('M-20 600V550Q240 510 500 544T980 540V600Z', '#1c2a44'));
      gallop(S, (k) => horse(k, { f: '#1e1a2a', fd: '#0c0a14', hi: '#6a5a9a', mane: '#0a0810', blaze: '#fff', sock: '#fff' }) + P('M136 72Q200 58 268 70L284 156Q200 180 126 158Z', '#6a2ac8') + P('M126 158Q200 180 284 156L287 168Q200 194 124 170Z', '#ffd23f') + P('M200 88L212 110L236 112L218 128L224 152L200 138L176 152L182 128L164 112L188 110Z', '#ffd23f') + P('M322 60L372 32L384 58L350 84Z', '#c9ced8') + P('M352 34L374 -6L380 34Z', '#ffd23f'), { w: 440, y: 326, t: 0.42, dust: '#eef2fc' });
      S.fall('snowflake', 22, 14, 32);
      chant(S, ['GO', 'KNIGHTS!'], { y: 38, size: 90, colors: ['#ffe08a', '#d8b8ff'], step: 12 });
      S.confetti(['#4b2683', '#ffc425', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
