/* Georgetown's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, up, LOOP, dot, act, chant } = K;
  K.college('46', {
    glow: '#041e42', eyebrow: 'Hoya Saxa', icon: 'alarm-clock', neon: ['#b8c8e8', 'scales'],
    // Healy Hall's dark Flemish spires above the Potomac, and Key Bridge's arches.
    town: ['#060d1c', '#ffe0a8', () => {
      const o = { c: '#7d8290', d: '#565b6a', t: '#a8adba', r: '#3b4152' };
      return hall(10, 270, 500, { ...o, rt: 'mansard', rh: 50, win: 'a', fl: 3, n: 11, dorm: 5 }) + tower(110, 64, 360, { ...o, clk: 1, bel: 2, win: 'a', top: 'spire', th: 130, slits: 1 }) + tower(222, 36, 430, { ...o, bel: 2, top: 'spire', th: 74 }) + R(640, 520, 340, 14, '#c9bfa4') + row(4, 640, 84, (x) => P(`M${x} 600V534H${x + 84}V600H${x + 72}Q${x + 42} 530 ${x + 12} 600Z`, '#c9bfa4'));
    }, false],
    scene(S) {
      // Sooner or later somebody always climbs the tower and makes off with the hands of the clock.
      S.wash('#3a5a9a', 1.3);
      const hands = (d, len, w2) => P(`M${-w2} 0L0 ${-len}L${w2} 0Q0 ${w2 * 2} ${-w2} 0Z`, '#15171d', d);
      const turn = (k) => S.kf(`0%{rotate:0deg}14%{rotate:${k}deg}18%,46%{rotate:${k}deg}47%,100%{rotate:${k}deg}`);
      up(S, `<g transform="translate(480 486)">${dot(0, 0, 116, '#565b6a')}${dot(0, 0, 104, '#fff3d0')}${row(12, 0, 30, (a) => R(-3, -98, 6, a % 90 ? 12 : 22, '#15171d', `transform="rotate(${a})"`))}</g>`, true, 300);
      [[-60, 84, 7, 6, 0], [60, 56, 9, 12, 1]].forEach(([a, len, w2, d, i]) => { const spin = turn(1080 + a); act(S, `<svg width="200" height="200" viewBox="-100 -100 200 200" style="overflow:visible"><g style="animation:${spin} ${LOOP}s ease-in-out infinite">${hands('', len, w2)}</g></svg>`, 200, 200, [[0, 380, 686], [3, 380, 686], [15, 380, 376], [19, 380, 386], [44 + d, 380, 386], [48 + d, i ? 420 : 330, 340, i ? 40 : -40], [70 + d, i ? 1100 : -300, -240, i ? 500 : -500], [100, i ? 1100 : -300, -240, i ? 500 : -500]]); });
      K.cross(S, 'dog-face', { y: 500, w: 96, count: 1, start: 46, dur: 40, bob: 50, tilt: 10 });
      chant(S, ['HOYA', 'SAXA!'], { y: 38, size: 94, colors: ['#b8c8e8', '#fff'], step: 13 });
      S.confetti(['#041e42', '#8d98ad', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
