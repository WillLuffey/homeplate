/* Virginia Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { lancet, hall, tower, stand, arena, ground, risen, guns, svg, chant } = K;
  K.college('259', {
    glow: '#cf4420', eyebrow: 'Enter, jumping', icon: 'turkey', neon: ['#ff9a6a', 'peaks'],
    // Burruss Hall in grey Hokie stone, and Lane Stadium's south end.
    town: ['#1f0a12', '#ffe0a8', () => {
      const o = { c: '#9a958c', d: '#736e66', t: '#c9c3b6', r: '#4a4a56' };
      return hall(10, 280, 500, { ...o, rt: 'battle', win: 'l', fl: 2, n: 12, gap: [96, 190] }) + tower(100, 84, 380, { ...o, bel: 3, bh: 70, win: 'l', top: 'crown' }) + lancet(122, 530, 40, 70, '#2a2420') + arena(680, 280, 470, { c: '#8f8a80', t: '#c9c3b6', name: 'LANE STADIUM', size: 24, ink: '#6a2c3e' });
    }, false],
    scene(S) {
      // The whole valley jumps until the ground moves, and Skipper the cannon fires over the top.
      S.wash('#861f41', 0.5);
      const hop = S.kf('0%,100%{translate:0 0}50%{translate:0 -40px}');
      S.add(`<div style="position:absolute;inset:0;animation:${risen(S)}"><div style="position:absolute;inset:0;animation:${hop} .44s cubic-bezier(.3,.6,.6,1) infinite"><svg width="960" height="660" viewBox="0 0 960 660">${stand(S, -10, 970, 528, 528, ['#861f41', '#e5751f', '#fff', '#e5751f'], '#3a1a24')}</svg></div></div>`, true);
      guns(S, { c: '#c9ced8', d: '#7d889c', w: '#861f41', xs: [110, 610], whens: [16, 36, 56] });
      chant(S, ['LET’S', 'GO', 'HOKIES!'], { y: 40, size: 74, colors: ['#fff', '#ff9a6a', '#fff'], step: 10 });
      S.confetti(['#861f41', '#e5751f', '#fff'], 30);
    },
  });
})(window.HP.fxKit);
