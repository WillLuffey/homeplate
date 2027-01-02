/* Holy Cross's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, portico, belfry, beacon, chant } = K;
  K.college('107', {
    glow: '#5a2a8a', eyebrow: 'Mount St. James', icon: 'church', neon: ['#d8b0ff', 'bell'],
    // Fenwick Hall's two spires over Worcester, and the chapel steps going straight up the hill.
    town: ['#0e0618', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#4a5060' };
      return P('M-20 600V550Q170 500 400 580L420 600Z', '#1c3a2a') + hall(50, 240, 470, { ...o, rt: 'mansard', rh: 40, win: 'a', fl: 3, n: 8 }) + tower(40, 50, 400, { ...o, bel: 2, win: 'a', top: 'spire', th: 120 }) + tower(252, 50, 400, { ...o, bel: 2, win: 'a', top: 'spire', th: 120 }) + hall(740, 220, 510, { c: '#d8d0bc', d: '#a8a08c', t: '#fff', rt: 'flat', win: 'a', fl: 1, n: 6, gap: [810, 890] }) + portico(812, 76, 496, { c: '#fff', d: '#d8d0bc', cols: 6, h: 28 });
    }, false],
    scene(S) {
      // The hill is steep, the bell is huge, and it rings purple all the way down to the city.
      S.wash('#6a2aa8', 1.2);
      beacon(S, 65, 300, '#d8b0ff', { wide: 60, t: 5 }); beacon(S, 277, 300, '#d8b0ff', { wide: 60, t: 5 });
      belfry(S, 530, { c: '#8a5ac0', d: '#4a1f7a', wood: '#c9ced8', ring: '#d8b0ff' });
      chant(S, ['GO', 'CROSS', 'GO!'], { y: 40, size: 84, colors: ['#d8b0ff', '#fff', '#d8b0ff'], step: 12 });
      S.confetti(['#602d89', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
