/* Oakland's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, tower, loom, bear, rake, line, chant } = K;
  K.college('2473', {
    glow: '#6a5a1a', eyebrow: 'Bears down, Grizzlies up', icon: 'maple-leaf', neon: ['#ffe08a', 'paw'],
    // The Elliott Tower carillon, and Meadow Brook Hall's Tudor gables and dozens of chimneys.
    town: ['#100c04', '#ffe0a8', () => tower(60, 48, 330, { c: '#c9a878', d: '#96784c', t: '#f0e4cc', r: '#5f9a8c', clk: 1, bel: 2, win: 'l', top: 'dome', th: 40 }) + hall(120, 170, 510, { c: '#a8523a', t: '#f0e4cc', rt: 'flat', fl: 2, n: 6 }) + R(720, 500, 250, 100, '#a8523a') + [740, 810, 890].map((x) => P(`M${x - 6} 500L${x + 30} 430L${x + 66} 500Z`, '#f0e4cc') + line(`M${x + 30} 434V500M${x + 10} 470H${x + 50}M${x + 14} 500L${x + 30} 470L${x + 46} 500`, '#4a2c1a', 4)).join('') + [794, 872, 950].map((x) => R(x, 410, 14, 90, '#8a4434') + R(x - 3, 404, 20, 8, '#c9b08a')).join('') + row(9, 732, 27, (x) => R(x, 524, 15, 34, LIT)), false],
    scene(S) {
      // Grizzlies have not lived in Michigan for a very long time. This one is back and it has gold on.
      S.wash('#b8921a', 1.2);
      loom(S, (a) => bear(a, { f: '#6a5034', fd: '#3f2e1c', m: '#d8b888', hi: '#a88a5a', iris: '#ffc72c' }), { scale: 0.47 });
      S.fall('fallen-leaf', 18, 18, 36);
      rake(S, '#b59a57', '#fff');
      chant(S, ['GO', 'GRIZZLIES!'], { y: 42, size: 78, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#b59a57', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
