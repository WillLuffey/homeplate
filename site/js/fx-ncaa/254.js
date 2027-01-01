/* Utah's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, columns, glow, hawk, hall, stand, peaks, pulse, swoop, chant, far } = K;
  K.college('254', {
    glow: '#cc0000', eyebrow: 'Light the U', icon: 'hawk', neon: ['#ff6a6a', 'peaks'],
    // The Park Building on Presidents Circle, with the Wasatch and the block U on its hillside above.
    town: ['#1f0505', '#ffe0a8', (S) => hall(20, 270, 490, { c: '#d8ccb2', t: '#ece2ca', r: '#8d98ad', rt: 'flat', fl: 3, n: 11, gap: [96, 206] }) + R(92, 474, 122, 126, '#e6dcc4') + columns(8, 98, 486, 15.400, 108, 8, '#fbf5e6') + R(86, 464, 134, 12, '#fbf5e6') + stand(S, 700, 965, 560, 470, ['#cc0000', '#cc0000', '#fff'], '#4a3a3a'), false],
    scene(S) {
      // The block U flashes on the mountain while a red-tailed hawk comes down the canyon.
      far(S, peaks([[120, 320, 1.2], [450, 250, 1.3], [800, 290, 1.4]], '#5a5a7a', '#3e3e5c', 0.4));
      const on = S.kf('0%,49%{fill:#ff2a2a}50%,100%{fill:#fff}');
      S.svg(`<g style="animation:${pulse(S, 0.55, 0.6)}">${glow(830, 410, 90, 70, '#ff4a4a', 0.8)}<path d="M786 366H822V382H814V420Q814 436 830 436Q846 436 846 420V382H838V366H874V382H866V424Q866 458 830 458Q794 458 794 424V382H786Z" style="animation:${on} 1.2s linear infinite"/></g>`);
      swoop(S, {}, { w: 500 });
      chant(S, ['GO', 'UTES!'], { y: 38, size: 92, colors: ['#fff', '#ff6a6a'], step: 12 });
      S.fall('snowflake', 14, 10, 22); S.confetti(['#cc0000', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
