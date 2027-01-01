/* Navy's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, hall, dome, water, flyover, line, chant, text } = K;
  K.college('2426', {
    glow: '#1f3f7a', eyebrow: 'Anchors aweigh', icon: 'goat', neon: ['#ffe08a', 'anchor'],
    // The Naval Academy Chapel's great copper dome above Bancroft Hall.
    town: ['#06102a', '#ffe0a8', () => hall(20, 280, 520, { c: '#c9c6ba', t: '#e6e2d4', r: '#5a6a7a', rt: 'mansard', rh: 30, fl: 1, n: 12, dorm: 7 }) + R(100, 440, 116, 160, '#d8d4c6') + arch(134, 480, 48, 120, '#3a4a6a') + dome(158, 440, 58, { c: '#5f9a8c', t: '#d8d4c6', drum: 30, pin: '#e8c474' }) + P('M620 560H930L900 600H650Z', '#8d98ad') + R(720, 524, 120, 38, '#a8b2c4') + R(756, 494, 50, 32, '#a8b2c4') + line('M780 494V430M764 450H796M880 560L900 540H860Z', '#a8b2c4', 5) + text(690, 588, 20, '#fff', '45'), false],
    scene(S) {
      // Six blue and gold jets go over in formation, and the fleet rides in under them.
      S.wash('#1f3f7a', 1.6);
      flyover(S, { c: '#1f4fa8', d: '#12336e', trail: ['#f4f7fb', '#ffd23f'], count: 6, y: 330, w: 150, at: 8, dur: 34 });
      flyover(S, { c: '#1f4fa8', d: '#12336e', trail: ['#ffd23f', '#f4f7fb'], count: 3, y: 480, w: 200, at: 48, dur: 34 });
      water(S, '#16386e', 54);
      chant(S, ['ANCHORS', 'AWEIGH'], { y: 42, size: 74, colors: ['#fff', '#ffe08a'], step: 13 });
      S.confetti(['#00205b', '#c5b783', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
