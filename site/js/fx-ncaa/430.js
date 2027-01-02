/* Post's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, clock, hall, swoop, W, H, line, dot, chant } = K;
  K.college('430', {
    glow: '#4a1a7a', eyebrow: 'First class, air mail', icon: 'postbox', neon: ['#ffd0a0', 'M60 160H540V460H60ZM60 160L300 340L540 160M60 460L230 290M540 460L370 290'],
    // Waterbury's Union Station clock tower, copied from the Palazzo Pubblico in Siena, and the campus halls.
    town: ['#0c0620', '#ffe0a8', () => hall(20, 260, 510, { c: '#b8745a', d: '#8a4a34', t: '#e6dcc4', rt: 'flat', win: 'a', fl: 1, n: 7, gap: [176, 232] }) + R(182, 340, 42, 260, '#b8745a') + R(210, 340, 14, 260, '#8a4a34') + R(174, 322, 58, 22, '#c98468') + row(5, 174, 13, (x) => R(x, 314, 8, 10, '#c98468')) + R(188, 280, 30, 36, '#b8745a') + row(3, 186, 12, (x) => R(x, 272, 8, 9, '#c98468')) + clock(203, 366, 17) + hall(750, 220, 520, { c: '#a8523a', t: '#f0e8d8', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 8 }), false],
    scene(S) {
      // Neither snow nor rain nor gloom of night. The letter arrives with talons on it.
      S.wash('#7a2ac0', 1.2);
      S.fall('envelope', 16, 24, 44);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#ff9a4a', c2: '#d8601a', fe: '#6a3ab0', ed: '#260a4c', tip: '#16042e', arm: '#4a2288', armHi: '#ffb07a', tail: '#fff', tailHi: '#ffe0c8', band: '#f47b20' }, { w: 600, y: 270 });
      S.svg(`<g transform="rotate(-5 480 556)">${R(414, 516, 132, 82, '#fff6e6')}${line('M414 516L480 566L546 516M414 598L462 552M546 598L498 552', '#d8c4a0', 4)}${dot(480, 560, 13, '#c8102e')}${R(520, 522, 20, 22, '#6a3ab0')}</g>`, 0, 0, W, H, '', false);
      chant(S, ['GO', 'EAGLES!'], { y: 38, size: 92, colors: ['#ffd0a0', '#d8b8ff'], step: 12 });
      S.confetti(['#4f2d7f', '#f47b20', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
