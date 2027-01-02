/* Valparaiso's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, water, up, beacon, line, chant } = K;
  K.college('2674', {
    glow: '#4a2c08', eyebrow: 'Light of the dunes', icon: 'flashlight', neon: ['#ffe14d', 'lighthouse'],
    // The Chapel of the Resurrection's tall glass chancel and the slim Brandt Campanile beside it.
    town: ['#0e0a06', '#ffe0a8', () => P('M50 600V470L90 430L130 470L170 430L210 470V600Z', '#c9a884') + P('M110 600V360L150 320L190 360V600Z', '#d8c0a0') + row(5, 118, 15, (x, i) => R(x, 372, 10, 200, ['#5ab0ff', '#ffb02e', '#ff5a7a', '#5dffa0', '#9a7aff'][i])) + P('M250 600V300H274V600Z', '#a8785a') + P('M250 300L262 268L274 300Z', '#7c5440') + R(254, 314, 16, 50, '#2a2420') + P('M640 600Q760 520 860 560T980 540V600Z', '#d8c08a') + row(8, 700, 30, (x) => line(`M${x} 560q4 -16 12 -20M${x} 560q-2 -14 -8 -18`, '#6a8a4a', 3)), false],
    scene(S) {
      // The light comes round over Lake Michigan, finds the school, and stays there.
      S.wash('#ffcc00', 1);
      up(S, `${P('M438 600L452 410H508L522 600Z', '#f6f2e6')}${P('M494 410H508L522 600H504Z', '#c9c0ac')}${P('M446 500L449 456H511L514 500Z', '#4a2c08')}${P('M440 580L443 540H517L520 580Z', '#4a2c08')}${R(442, 398, 76, 12, '#3b4152')}${R(456, 366, 48, 34, '#fff3b0')}`, true, 260);
      beacon(S, 480, 382, '#ffe98a', { t: 3, wide: 130 }); beacon(S, 480, 382, '#fff', { t: 4, wide: 60 });
      water(S, '#2a5a7a', 42);
      K.flock(S, '#c9ced8', '#fff', 8, { y: 40, spread: 300 });
      chant(S, ['GO', 'BEACONS!'], { y: 40, size: 84, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#4a2c08', '#ffcc00', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
