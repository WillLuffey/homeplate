/* The Citadel's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, n, LIT, clash, guns, line, chant, far } = K;
  K.college('2643', {
    glow: '#1a4a8a', eyebrow: 'Long grey line', icon: 'chess-pawn', neon: ['#a8d0ff', 'sabres'],
    // Bond Hall's white Moorish castle, towers and battlements, over the checkered barracks of Charleston.
    town: ['#051230', '#ffe0a8', () => {
      const wallb = (x, w, y) => R(x, y, w, 600 - y, '#eeeae0') + row(Math.floor(w / 16), x, 16, (q) => R(q, y - 12, 10, 13, '#eeeae0'));
      return wallb(20, 290, 470) + wallb(120, 90, 400) + wallb(12, 40, 430) + wallb(280, 40, 430) + P('M140 600V530Q140 500 165 494Q190 500 190 530V600Z', '#2a3040') + row(3, 134, 24, (x) => arch(x, 420, 14, 40, LIT)) + row(10, 62, 24, (x, i) => i > 1 && i < 6 ? '' : arch(x, 496, 13, 30, LIT) + arch(x, 544, 13, 30, LIT)) + line('M165 400V340', '#c9ced8', 4) + P('M167 342Q190 334 212 344V368Q190 358 167 366Z', '#3a8ae0') + wallb(760, 200, 500) + row(4, 778, 46, (x) => arch(x, 522, 32, 78, '#2a3040'));
    }, false],
    scene(S) {
      // The checkerboard floor, the crossed sabres, and then the evening gun.
      S.wash('#2a6ac0', 1.2);
      far(S, `<g>${row(5, 430, 38, (y, r) => row(14, -20, 76, (x, i) => P(`M${n(480 + (x - 480) * (0.6 + r * 0.2))} ${y}H${n(480 + (x + 76 - 480) * (0.6 + r * 0.2))}L${n(480 + (x + 76 - 480) * (0.8 + r * 0.2))} ${y + 38}H${n(480 + (x - 480) * (0.8 + r * 0.2))}Z`, (i + r) % 2 ? '#c03a3a' : '#e8eef6', 'opacity=".55"')))}</g>`);
      const sabre = `${P('M30 96Q-6 240 52 420Q80 290 62 96Z', '#e9eef5')}${P('M46 96Q20 250 52 420Q80 290 62 96Z', '#aab4c8')}${P('M22 84H78V98H22Z', '#e8b838')}${line('M76 90Q110 50 62 12', '#e8b838', 9)}${R(40, 10, 18, 78, '#232d4b')}`;
      clash(S, sabre, 110, { h: 320, y: 262, sparks: ['#fff', '#a8d0ff'] });
      guns(S, { c: '#3a4250', d: '#1c222c', w: '#8a9ab0', xs: [330, 500] });
      chant(S, ['GO', 'DOGS!'], { y: 38, size: 98, colors: ['#a8d0ff', '#fff'], step: 12 });
      S.confetti(['#1f5fae', '#6a98c8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
