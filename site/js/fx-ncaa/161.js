/* Fairleigh Dickinson's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, risen, helm, plant, swordOf, W, H, LOOP, line, chant, burst } = K;
  K.college('161', {
    glow: '#7a1424', eyebrow: 'Giant killers', icon: 'helmet', neon: ['#ffb0b8', 'sword'],
    // The Georgian mansion at Florham that gives the knights their hall, and the Hackensack river bridge.
    town: ['#140608', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#4a5060' };
      return hall(10, 330, 490, { ...o, rt: 'hip', rh: 30, fl: 2, n: 12, gap: [130, 220] }) + P('M122 490L175 440L228 490Z', '#fff') + R(130, 490, 90, 110, '#a8523a') + row(4, 136, 23, (x) => R(x, 494, 9, 106, '#fff')) + row(5, 30, 76, (x) => R(x, 440, 14, 40, '#8a4230')) + R(600, 540, 380, 10, '#5c667c') + line('M620 540Q710 440 800 540Q890 440 980 540', '#5c667c', 7) + row(9, 640, 40, (x) => line(`M${x} 540V510`, '#5c667c', 3)) + [620, 800].map((x) => R(x - 6, 540, 12, 60, '#8a7a64')).join('');
    }, false],
    scene(S) {
      // The shortest team in the country walked into the building in March. The giant is the one lying down.
      S.wash('#a01a30', 1.2);
      const topple = S.kf('0%,6%{translate:0 420px;rotate:0deg}18%,36%{translate:0 0;rotate:0deg}40%{rotate:-5deg;translate:0 0}56%,80%{rotate:84deg;translate:30px 20px}92%,100%{rotate:84deg;translate:30px 460px}'), q = S.kf('0%,100%{translate:0 0}50%{translate:0 -6px}');
      S.svg(`<g style="transform-origin:690px 604px;animation:${topple} ${LOOP}s ease-in infinite">${P('M600 604L612 420Q614 380 650 376H730Q766 380 768 420L780 604Z', '#3a3a44')}${P('M730 376Q766 380 768 420L780 604H740Z', '#22222a')}${P('M646 380Q640 290 690 286Q740 290 734 380Z', '#4a4a56')}${R(654, 326, 72, 12, '#ff4a4a')}${P('M612 420L570 540L596 548L630 440ZM768 420L810 540L784 548L750 440Z', '#2e2e38')}</g>`, 0, 0, W, H, '', false);
      S.svg(`<g style="animation:${q} .5s ease-in-out infinite"><g transform="translate(330 424) scale(.76)">${helm({ kind: 'knight', crest: '#a01a30', cd: '#5a0a18' })}</g></g>`, 0, 0, W, H, risen(S, 260), true);
      plant(S, swordOf('#eef2f8', '#9aa6ba', '#c9a46a', '#7a1424'), 104, 560, { at: 28, h: 250, lean: 9 });
      burst(S, 780, 580, ['#8d98ad', '#5c667c', '#c9ced8'], 52, 26, 300);
      chant(S, ['GO', 'KNIGHTS!'], { y: 38, size: 88, colors: ['#ffb0b8', '#8fb8ff'], step: 12 });
      S.confetti(['#72293c', '#28334a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
