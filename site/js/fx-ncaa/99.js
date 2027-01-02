/* LSU's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, clock, trees, cat, loom, line, dot, chant } = K;
  K.college('99', {
    glow: '#461d7c', eyebrow: 'Saturday night in Death Valley', icon: 'tiger-face',
    neon: ['#c79bff', 'M300 150Q345 165 345 230Q345 300 325 320H275Q255 300 255 230Q255 165 300 150ZM275 320H325L330 355H270ZM272 355H328L332 390H268ZM274 390H326L328 425H272ZM300 425L270 440L225 520Q275 530 300 470Q325 530 375 520L330 440L300 425ZM300 470V545M262 200L200 190L165 130M338 200L400 190L435 130M165 130Q90 120 95 20Q120 50 135 75Q140 40 175 25Q205 85 165 130ZM435 130Q510 120 505 20Q480 50 465 75Q460 40 425 25Q395 85 435 130ZM256 245L185 250L150 290M255 275L190 295L160 345M262 300L205 335L190 385M344 245L415 250L450 290M345 275L410 295L440 345M338 300L395 335L410 385M288 155Q270 90 235 60M312 155Q330 90 365 60M282 185a5 5 0 1 0 1 0M317 185a5 5 0 1 0 1 0'],
    // Memorial Tower (tan stucco, a clock on each face, paired belfry arches, an octagonal lantern and dome) and the State Capitol, stepped
    // limestone over a wide low base. Both are from photographs. The Tiger behind them is the scene's own.
    town: ['#150b26', '#fdd023', (S) => {
      const t = '#d9b678', d = '#a8824a', o = '#2a1c3a';
      const memorial = R(58, 470, 62, 130, t) + R(108, 470, 12, 130, d) + R(66, 478, 42, 122, '#b9855a') + R(52, 462, 74, 9, '#f0d9a4') + clock(87, 500, 15) + R(84, 540, 7, 24, o)
        + R(63, 418, 52, 45, t) + R(105, 418, 10, 45, d) + arch(72, 428, 14, 35, o) + arch(90, 428, 14, 35, o) + R(56, 410, 66, 9, '#f0d9a4') + [60, 118].map((x) => dot(x, 405, 5, d)).join('')
        + P('M70 410V384L77 378H101L108 384V410Z', t) + arch(77, 388, 9, 22, o) + arch(93, 388, 9, 22, o) + R(66, 374, 46, 6, '#f0d9a4') + P('M70 374Q72 352 89 349Q106 352 108 374Z', d) + line('M89 349V338', '#f0d9a4', 3);
      const c = '#cdc6b4', e = '#9c94a0';
      const capitol = R(776, 556, 176, 44, e) + R(808, 544, 112, 56, c) + row(5, 782, 9, (x) => R(x, 566, 4, 28, '#3a3450')) + row(5, 922, 6, (x) => R(x, 566, 3, 28, '#3a3450'))
        + R(838, 400, 52, 200, c) + R(880, 400, 10, 200, e) + row(5, 844, 9, (x) => row(13, 0, 1, (_, j) => R(x, 410 + j * 10, 4, 6, '#3a3450'))) + R(844, 384, 40, 18, c) + P('M850 384V354L864 338L878 354V384Z', c) + R(858, 356, 12, 24, '#5a5470') + P('M858 342L864 322L870 342Z', e) + line('M864 322V308', '#fdd023', 3) + P('M852 600V566H876V600Z', '#3a3450');
      return memorial + capitol + trees(S, [[18, 30], [150, 22], [758, 24], [956, 26]], '#12291a');
    }, false],
    scene(S) {
      // Saturday night in Death Valley: a tiger bigger than the campus opens its eyes under the card, looks around and roars.
      S.wash('#461d7c', 1.8);
      loom(S, cat);
      chant(S, ['GEAUX', 'TIGERS!'], { y: 40, size: 80, colors: ['#fdd023', '#fff'], step: 9 });
      S.confetti(['#461d7c', '#fdd023', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
