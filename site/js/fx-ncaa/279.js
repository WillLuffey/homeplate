/* Pacific's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, trees, cat, hall, tower, puffs, loom, toss, line, dot, act, svg, chant, burst } = K;
  K.college('279', {
    glow: '#f47820', eyebrow: 'X marks the library', icon: 'tiger-face', neon: ['#ffc890', 'stetson'],
    // Burns Tower and the ivy and brick quad that stood in for a certain archaeologist's college.
    town: ['#1a0d06', '#ffe0a8', (S) => tower(60, 64, 270, { c: '#d8cdb4', d: '#a89c80', t: '#f3ead6', bel: 3, bh: 80, win: 'l', top: 'pins', th: 30, slits: 3, r: '#a8482f' }) + hall(140, 150, 510, { c: '#a04a32', t: '#e6dcc4', r: '#4a5060', rt: 'gable', rh: 46, win: 'l', fl: 2, n: 5 }) + hall(740, 220, 510, { c: '#a04a32', t: '#e6dcc4', r: '#4a5060', rt: 'gable', rh: 50, win: 'l', fl: 2, n: 7 }) + trees(S, [[690, 54], [930, 40]], '#1f4a2c'), false],
    scene(S) {
      // Somebody lifted the idol. The floor shakes, the ceiling goes, and the tiger does not even turn round.
      S.wash('#f47820', 1.2);
      loom(S, (a) => cat(a, { iris: ['#fff', '#ffd23f', '#a86a00'] }), { scale: 0.46 });
      const roll = S.kf('to{rotate:720deg}');
      act(S, `<div style="width:100%;height:100%;animation:${roll} 2.2s linear infinite">${svg(`${dot(130, 130, 128, '#6e6454')}${dot(122, 122, 116, '#8f8470')}${P('M40 80Q80 40 130 50Q100 80 96 120Q60 120 40 80ZM150 150Q200 140 220 170Q190 220 150 214Q140 180 150 150Z', '#7a705e')}${line('M130 10Q150 70 120 120T140 250M10 130Q70 150 130 120T250 110M50 210L100 160M180 40L160 90', '#4a4238', 6)}${[[70, 170, 12], [190, 100, 16], [110, 60, 9], [170, 200, 10]].map(([x, y, r]) => dot(x, y, r, '#5a5244')).join('')}`, 260, 260)}</div>`, 210, 210, [[0, -400, 392], [8, -400, 392], [52, 1150, 392], [100, 1150, 392]]);
      puffs(S, '#c9b8a0', 70, 520, 10);
      [14, 26, 38].forEach((a, i) => burst(S, 200 + i * 260, 400, ['#8f8470', '#c9b8a0', '#6e6454'], a, 9, 130));
      toss(S, P('M18 0H42L50 20L40 34L46 60H14L20 34L10 20Z', '#ffc83a') + dot(24, 16, 3, '#8a5a0a') + dot(36, 16, 3, '#8a5a0a'), 60, 60, 5, { lo: 40, hi: 56, at: 20, every: 8 });
      chant(S, ['GO', 'TIGERS!'], { y: 38, size: 88, colors: ['#ffc890', '#fff'], step: 12 });
      S.confetti(['#f47820', '#111', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
