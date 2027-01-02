/* St. Cloud State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, loom, wolf, line, chant } = K;
  K.college('2594', {
    glow: '#8a0a1a', eyebrow: 'Huskies on the granite', icon: 'rock', neon: ['#ffb8b8', 'bone'],
    // St. Cloud, the Granite City: the quarry walls, St. Mary's Cathedral tower, and the river bridge.
    town: ['#14060a', '#ffe0a8', () => tower(60, 50, 380, { c: '#c9b088', d: '#96784c', t: '#e6dcc4', r: '#a8523a', bel: 2, win: 'a', top: 'pyr', th: 50 }) + hall(110, 170, 500, { c: '#c9b088', d: '#96784c', t: '#e6dcc4', r: '#a8523a', rt: 'gable', rh: 50, win: 'a', fl: 1, n: 5 }) + P('M690 600V470H740V430H800V450H860V410H930V460H980V600Z', '#7a8090') + P('M740 430H800V450H790V600H740ZM860 410H930V460H920V600H860Z', '#9aa2b4') + line('M690 510H980M690 556H980M800 450V600M930 460V600', '#565c6c', 3) + line('M900 410V320L800 350M900 320L950 410', '#4a4f5c', 5), false],
    scene(S) {
      // The granite is a couple of billion years old. The dog on top of it has been here since warmups.
      S.wash('#d01a2a', 1.2);
      loom(S, (a) => wolf(a, { f: '#6a3038', fd: '#3a1218', m: '#fdf8f6', k: '#1a080c', iris: '#8ad8ff', ear: '#2a0c12' }), { scale: 0.45 });
      S.fall('snowflake', 24, 14, 32);
      S.fireworks([[130, 110, '#ff5a6a', 0.2], [850, 110, '#fff', 0.9]]);
      chant(S, ['GO', 'HUSKIES!'], { y: 40, size: 90, colors: ['#ffb8b8', '#fff'], step: 12 });
      S.confetti(['#a10209', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
