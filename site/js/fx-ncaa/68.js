/* Boise State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, columns, lights, hills, hall, dome, stand, up, gallop, horse, line, chant } = K;
  K.college('68', {
    glow: '#0033a0', eyebrow: 'On the Blue', icon: 'horse', neon: ['#ff9a5a', 'horseshoe'],
    // The Idaho Capitol's sandstone dome below the Boise foothills, and the decks over the blue turf.
    town: ['#081030', '#ffe0a8', (S) => hills([[20, 500], [220, 450], [420, 520], [700, 440], [960, 480]], '#3a3a4a') + hall(20, 260, 520, { c: '#d8c8a8', t: '#ece0c4', r: '#8d98ad', rt: 'flat', fl: 2, n: 11, gap: [110, 190] }) + R(112, 480, 76, 120, '#e0d2b4') + columns(6, 116, 486, 12.500, 100, 7, '#f0e6cc') + dome(150, 480, 48, { c: '#c9b894', t: '#ece0c4', drum: 34 }) + stand(S, 690, 965, 560, 420, ['#0033a0', '#d64309', '#fff'], '#2a3350') + lights(760, 360) + lights(920, 320), false],
    scene(S) {
      // The only field of its kind: a black-maned white bronco goes flat out over blue turf.
      S.wash('#d64309', 1.4);
      up(S, `${R(-480, 540, 1920, 62, '#1450d0')}${row(12, 0, 84, (x) => P(`M${x} 540H${x + 42}L${x + 34} 602H${x - 14}Z`, '#0a3fae'))}${line('M-480 542H1440', '#fff', 5)}${row(12, 20, 84, (x) => line(`M${x} 560l-3 12`, '#fff', 4))}`, false, 120);
      gallop(S, (k) => horse(k, { f: '#f4f2ee', fd: '#bfc3cf', hi: '#fff', mane: '#15151a', tack: '#d64309' }), { w: 400, y: 334, dust: '#8fb2ff' });
      S.fireworks([[130, 120, '#d64309', 0], [830, 120, '#5f8cff', 0.9]]);
      chant(S, ['BOISE', 'STATE!'], { y: 40, size: 84, colors: ['#ff9a5a', '#fff'], step: 13 });
      S.confetti(['#0033a0', '#d64309', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
