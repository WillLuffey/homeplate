/* Saint Louis's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, line, dot, act, svg, chant, far, text } = K;
  K.college('139', {
    glow: '#003da5', eyebrow: 'Under the Arch', icon: 'saxophone', neon: ['#9fd0ff', 'M90 540Q100 60 300 60Q500 60 510 540H460Q450 120 300 120Q150 120 140 540Z'],
    // DuBourg Hall's tower and Cupples House, in red stone.
    town: ['#071430', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d8b8', r: '#4a5060' };
      return hall(20, 220, 490, { ...o, rt: 'mansard', rh: 40, win: 'l', fl: 3, n: 8, dorm: 3 }) + tower(60, 46, 400, { ...o, bel: 2, win: 'l', clk: 1, top: 'pyr', th: 70 }) + hall(780, 120, 510, { c: '#a85a5a', d: '#7a3c3e', t: '#c98a84', r: '#4a3a44', rt: 'gable', rh: 60, win: 'a', fl: 2, n: 4 }) + tower(890, 40, 440, { c: '#a85a5a', d: '#7a3c3e', t: '#c98a84', r: '#4a3a44', bel: 2, win: 'a', top: 'pyr', th: 60 });
    }, false],
    scene(S) {
      // A small silver monoplane, the one that crossed the ocean alone, banks clean through the Gateway.
      S.wash('#003da5', 1.4);
      far(S, P('M330 600Q350 372 480 366Q610 372 630 600H602Q586 396 480 388Q374 396 358 600Z', '#dfe7f0') + P('M480 366Q610 372 630 600H618Q600 380 480 374Z', '#8d9db5'));
      const prop = S.kf('0%,100%{scale:1 1}50%{scale:1 .1}');
      const plane = `${P('M6 60L0 18Q20 14 34 30L60 56Z', '#c9d2de')}${P('M4 66Q120 40 250 40Q300 44 312 62Q312 84 290 92Q160 104 4 78Z', '#dfe5ee')}${P('M4 78Q160 104 290 92Q312 84 312 68Q160 92 4 72Z', '#9aa6ba')}${P('M110 34H236L244 46H104Z', '#f6f8fb')}${line('M130 46L170 86M216 46L190 88', '#9aa6ba', 4)}${R(196, 48, 26, 16, '#3a5a8a')}${row(6, 240, 9, (x) => R(x, 48, 4, 34, '#b8c2d0'))}${line('M200 92L190 122M170 92L180 122', '#9aa6ba', 5)}${dot(186, 126, 15, '#15171d')}${dot(186, 126, 6, '#c9ced8')}${text(80, 72, 15, '#1f3f7a', 'SPIRIT')}${R(312, 20, 5, 92, '#e8b838', `style="transform-origin:314px 66px;animation:${prop} .12s linear infinite"`)}`;
      act(S, svg(plane, 320, 144), 320, 144, [[0, -400, 300, 6, 0.6], [5, -400, 300, 6, 0.6], [30, 300, 430, -4, 1], [44, 420, 410, -8, 1.05], [62, 1200, 160, -18, 1.2], [63, 1200, 160, 0, 0], [99, -400, 300, 0, 0], [100, -400, 300, 6, 0.6]]);
      S.rise('saxophone', 5, 34, 56);
      S.fireworks([[170, 110, '#9fd0ff', 0], [800, 110, '#fff', 0.8]]);
      chant(S, ['GO', 'BILLS!'], { y: 38, size: 92, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#003da5', '#c9ced8', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
