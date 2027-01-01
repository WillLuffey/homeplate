/* Hawai'i's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, palmRow, drift, breaker, W, H, LOOP, line, dot, chant, far, fill } = K;
  K.college('62', {
    glow: '#0a6b4a', eyebrow: 'Aloha', icon: 'rainbow', neon: ['#8fffd0', 'pineapple'],
    // Diamond Head over Waikiki's hotels.
    town: ['#04201c', '#ffe0a8', () => P('M560 600Q600 560 640 530L690 470Q720 440 760 452L850 470Q890 470 910 500L980 560V600Z', '#2f5a40') + P('M760 452L850 470Q890 470 910 500L980 560V600H800Z', '#1f4432') + line('M700 500L660 560M740 490L720 570M790 490L800 570M850 500L880 570', '#3f7454', 5) + [[20, 46, 420], [74, 40, 380], [122, 52, 440], [182, 44, 400]].map(([x, w, y]) => R(x, y, w, 600 - y, '#f0dcd0') + row(5, 0, 1, (_, r) => R(x + 4, y + 14 + r * 30, w - 8, 9, '#ffe0a8') + R(x + 4, y + 24 + r * 30, w - 8, 4, '#c9a898'))).join(''), false],
    scene(S) {
      // A rainbow over the Pali, and a North Shore set rolling in under it.
      const arc = S.kf('0%,6%{stroke-dashoffset:1000}32%,88%{stroke-dashoffset:0;opacity:.9}98%,100%{stroke-dashoffset:0;opacity:0}');
      far(S, ['#ff5a5a', '#ff9a3c', '#ffe14d', '#4ddb7a', '#4da6ff', '#a06aff'].map((c, i) => `<path d="M${20 + i * 20} 640A${460 - i * 20} ${460 - i * 20} 0 0 1 ${940 - i * 20} 640" fill="none" stroke="${c}" stroke-width="21" pathLength="1000" stroke-dasharray="1000" style="animation:${arc} ${LOOP}s ease-out infinite"/>`).join(''));
      S.wash('#0a6b4a', 1.6);
      breaker(S, { c: '#0f8a8a', hi: '#a8fff0' });
      S.svg(palmRow([[40, 230], [930, 250], [880, 180]], '#04281e'), 0, 0, W, H, '', true);
      drift(S, `${row(5, 0, 72, (a) => P('M30 30Q16 6 30 0Q44 6 30 30Z', '#ff8ab0', `transform="rotate(${a} 30 30)"`))}${dot(30, 30, 6, '#ffe14d')}`, 60, 60, 14, { lo: 24, hi: 44 });
      chant(S, ['GO', '’BOWS!'], { y: 38, size: 92, colors: ['#8fffd0', '#fff'], step: 12 });
      S.confetti(['#0a6b4a', '#fff'], 10);
    },
  });
})(window.HP.fxKit);
