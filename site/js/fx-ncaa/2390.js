/* Miami's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, palmRow, strikes, smoke, W, H, dot, chant, far, palms, fill } = K;
  K.college('2390', {
    glow: '#f47321', eyebrow: 'It\'s all about The U', icon: 'cyclone', neon: ['#ff9a4d', 'palm'],
    // Miami's bayfront towers in the gale, and the fountain on Lake Osceola.
    town: ['#041a12', '#ffe0a8', () => [[20, 46, 400], [72, 52, 330], [130, 40, 380], [176, 56, 440], [720, 50, 420], [776, 44, 350], [826, 58, 300], [890, 60, 390]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#1f5a48', '#2a6a86', '#3a7a66', '#1f4a5a'][i % 4]) + row(4, x + 5, (w - 6) / 4, (a) => R(n(a), y + 10, 6, 580 - y, '#ffe0a8', 'opacity=".5"')) + (i % 3 === 1 ? P(`M${x} ${y}Q${x + w / 2} ${y - 50} ${x + w} ${y}Z`, '#ffb060') : '')).join(''), false],
    scene(S) {
      // The storm wheels in off the bay in orange and green, the palms bend flat and the smoke rolls.
      const turn = S.kf('to{rotate:-360deg}');
      far(S, `<g style="transform-origin:480px 300px;animation:${turn} 5s linear infinite">${row(6, 0, 60, (a) => `<path d="M480 300Q560 180 700 200Q900 240 1010 60" fill="none" stroke="${(a / 60) % 2 ? '#f47321' : '#00a06a'}" stroke-width="70" stroke-linecap="round" opacity=".55" transform="rotate(${a} 480 300)"/><path d="M480 300Q550 220 660 240Q820 270 930 130" fill="none" stroke="#e9f4ee" stroke-width="16" stroke-linecap="round" opacity=".5" transform="rotate(${a + 18} 480 300)"/>`)}${dot(480, 300, 60, '#07120e')}</g>`);
      smoke(S, ['#e9eef5', '#c9d8d0'], 18);
      const bend = S.kf('0%,100%{transform:skewX(-10deg)}50%{transform:skewX(-34deg)}');
      S.svg([[290, 200], [400, 160], [590, 180], [690, 220]].map(([x, h], i) => `<g style="transform-origin:${x}px 600px;animation:${bend} ${n(0.8 + i * 0.13)}s ease-in-out infinite">${palmRow([[x, h]], '#06291c')}</g>`).join(''), 0, 0, W, H, '', true);
      strikes(S, [180, 820], '#ffd9a0', { at: 24, every: 30 });
      K.sea(S, '#0b5a48', 0.95, 44);
      chant(S, ['IT’S', 'A', 'CANE', 'THING'], { y: 42, size: 68, colors: ['#ff9a4d', '#5dffb0', '#fff'], step: 8 });
      S.confetti(['#f47321', '#00a06a', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
