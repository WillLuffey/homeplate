/* Binghamton's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hills, hall, up, horse, line, dot, chant } = K;
  K.college('2066', {
    glow: '#0a5a42', eyebrow: 'Carousel capital', icon: 'carousel-horse', neon: ['#8fe0b0', 'oak'],
    // The Bartle Library tower at the centre of the brain-shaped campus, and the hills across the Susquehanna.
    town: ['#04160e', '#ffe0a8', () => hills([[80, 540], [260, 510], [440, 580], [700, 560], [940, 520]], '#16402a') + R(60, 330, 110, 270, '#c9b8a0') + row(6, 68, 17, (x) => R(x, 346, 9, 240, '#3a4a4a')) + R(54, 322, 122, 12, '#e6dcc4') + hall(180, 110, 530, { c: '#a8523a', rt: 'flat', fl: 2, n: 4 }) + hall(760, 200, 520, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', fl: 2, n: 7 }), false],
    scene(S) {
      // Six hand-carved carousels, all free, all still running. This one has come loose and it is speeding up.
      S.wash('#0a8a5a', 1.1);
      const ride = S.kf('from{translate:-150px 0}to{translate:150px 0}'), bobK = S.kf('0%,100%{translate:0 -14px}50%{translate:0 18px}'), bulb = S.kf('0%,49%{fill:#fff6c8}50%,100%{fill:#ffb02e}');
      const mount = (c, c2) => `<g transform="scale(.44)">${horse(null, { f: c, fd: c2, hi: '#fff', mane: '#ffd23f', hoof: '#ffd23f', tack: '#e0303f' })}</g>`;
      up(S, `${P('M240 400L480 300L720 400Z', '#006747')}${row(6, 0, 1, (_, i) => P(`M480 300L${240 + i * 80} 400H${280 + i * 80}Z`, '#fff'))}${R(232, 398, 496, 26, '#e8b838')}${row(17, 246, 29, (x, i) => `<circle cx="${x}" cy="411" r="6" style="animation:${bulb} .5s linear ${i % 2 ? '-.25s' : '0s'} infinite"/>`)}${dot(480, 296, 11, '#ffd23f')}<clipPath id="c2066-ride"><path d="M240 424H720V600H240Z"/></clipPath><g clip-path="url(#c2066-ride)">${R(440, 424, 80, 176, '#0a4a34')}<g style="animation:${ride} 1.4s linear infinite">${row(6, 120, 150, (x, i) => `${line(`M${x + 74} 420V600`, '#e8b838', 6)}<g style="animation:${bobK} 1.4s ease-in-out ${i % 2 ? '-.7s' : '0s'} infinite"><g transform="translate(${x} 462)">${mount('#f4f6fa', '#c9ced8')}</g></g>`)}</g></g>${R(226, 582, 508, 24, '#e8b838')}`, true, 320);
      S.rise('musical-note', 10, 22, 42);
      chant(S, ['GO', 'BEARCATS!'], { y: 40, size: 82, colors: ['#8fe0b0', '#fff'], step: 12 });
      S.confetti(['#005a43', '#8dc63f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
