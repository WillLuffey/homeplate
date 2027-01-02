/* Drake's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, lights, hall, tower, up, loom, bulldog, line, dot, chant } = K;
  K.college('2181', {
    glow: '#004477', eyebrow: 'Beautiful Bulldog', icon: 'dog-face', neon: ['#9fd0ff', 'M90 300A210 120 0 0 1 300 180A210 120 0 0 1 510 300A210 120 0 0 1 300 420A210 120 0 0 1 90 300ZM170 300A130 62 0 0 1 300 238A130 62 0 0 1 430 300A130 62 0 0 1 300 362A130 62 0 0 1 170 300Z'],
    // Old Main's tall brick tower, and the blue oval the Relays run on.
    town: ['#051428', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6d8b8', r: '#4a5060' };
      return hall(20, 250, 490, { ...o, rt: 'mansard', rh: 44, win: 'a', fl: 3, n: 9 }) + tower(110, 56, 370, { ...o, bel: 3, win: 'a', clk: 1, top: 'pyr', th: 70, slits: 1 }) + P('M640 600L720 540H980V600Z', '#1f6ab8') + row(4, 0, 1, (_, i) => line(`M${664 + i * 24} 600L${734 + i * 20} 540`, '#fff', 3)) + lights(800, 380) + lights(920, 380);
    }, false],
    scene(S) {
      // They hold a pageant here for the best-looking bulldog in Iowa. The reigning champion would like a word.
      S.wash('#0a6ab8', 1.3); S.spots('#fff', 3);
      loom(S, (a) => bulldog(a, { f: '#fff6ea', p: '#c98a5a', collar: '#004477', stud: '#ffe14d' }), { scale: 0.44, hinge: 480 });
      up(S, `<g transform="translate(480 372)">${P('M-80 18L-92 -44L-50 -14L-28 -62L0 -20L28 -62L50 -14L92 -44L80 18Z', '#ffd23f')}${R(-80, 14, 160, 16, '#d8982a')}${[[-92, -48], [-28, -66], [28, -66], [92, -48]].map(([x, y]) => dot(x, y, 8, '#fff')).join('')}${[-44, 0, 44].map((x) => dot(x, 22, 6, '#0a6ab8')).join('')}</g>`, true, 300);
      S.fall('rose', 10, 24, 40);
      chant(S, ['GO', 'BULLDOGS!'], { y: 40, size: 82, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#004477', '#fff', '#9fd0ff'], 14);
    },
  });
})(window.HP.fxKit);
