/* Seton Hall's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, glow, hall, tower, up, toss, LOOP, dot, chant, text } = K;
  K.college('2550', {
    glow: '#004488', eyebrow: 'Hazard zet forward', icon: 'coin', neon: ['#9fc8ff', 'compass'],
    // President's Hall in brownstone Gothic, and the chapel beside it.
    town: ['#061630', '#ffe0a8', () => {
      const o = { c: '#8a6a5a', d: '#604a3e', t: '#b89a84', r: '#3b4152' };
      return hall(20, 200, 490, { ...o, rt: 'gable', rh: 50, win: 'l', fl: 3, n: 8 }) + tower(40, 44, 400, { ...o, bel: 2, win: 'l', top: 'pins', th: 30 }) + hall(740, 130, 510, { ...o, rt: 'gable', rh: 70, win: 'l', fl: 1, n: 4 }) + tower(860, 40, 430, { ...o, bel: 2, win: 'l', top: 'spire', th: 110 });
    }, false],
    scene(S) {
      // X marks the spot. The lid flies open and it rains doubloons over South Orange.
      S.wash('#004488', 1.4);
      const lid = S.kf('0%,18%{translate:0 0;rotate:0deg}20%{rotate:-3deg}22%{rotate:3deg}24%{translate:0 0;rotate:-3deg;scale:1 1}26%{rotate:0deg}34%,84%{translate:0 -24px;scale:1 .8}92%,100%{translate:0 0;rotate:0deg;scale:1 1}');
      up(S, `${glow(480, 470, 190, 90, '#ffd23f', 0.6)}<g style="transform-origin:480px 480px;animation:${lid} ${LOOP}s ease-in-out infinite">${P('M344 480Q344 390 480 388Q616 390 616 480Z', '#7a4a2a')}${row(3, 380, 84, (x) => P(`M${x} 480V404H${x + 20}V480Z`, '#c9ced8'))}${R(462, 462, 36, 34, '#e8b838')}</g>${`<ellipse cx="480" cy="480" rx="126" ry="24" fill="#ffd23f"/>`}${row(9, 370, 27, (x, i) => dot(x, 474 - (i % 3) * 8, 14, i % 2 ? '#ffe98a' : '#e8a81e'))}${R(344, 482, 272, 118, '#8a5632')}${R(344, 482, 272, 12, '#c9ced8')}${row(3, 380, 84, (x) => R(x, 482, 20, 118, '#c9ced8'))}${dot(480, 528, 14, '#e8b838')}${R(476, 528, 8, 22, '#15171d')}`, true, 280);
      toss(S, `${dot(30, 30, 28, '#e8a81e')}${dot(30, 30, 22, '#ffd23f')}${text(30, 42, 34, '#b07a10', 'S')}`, 60, 60, 24, { lo: 28, hi: 54, at: 32, every: 2, peak: 30 });
      S.fall('coin', 14, 24, 44);
      chant(S, ['HALL', 'IN!'], { y: 38, size: 94, colors: ['#9fc8ff', '#fff'], step: 13 });
      S.confetti(['#004488', '#c9ced8', '#ffd23f'], 14);
    },
  });
})(window.HP.fxKit);
