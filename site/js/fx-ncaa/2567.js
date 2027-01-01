/* SMU's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, portico, dome, gallop, horse, line, dot, chant } = K;
  K.college('2567', {
    glow: '#cc0035', eyebrow: 'Pony up', icon: 'horse', neon: ['#ff7a8a', 'horseshoe'],
    // Dallas Hall's copper-green dome and portico on the Hilltop, and the Reunion ball among downtown's towers.
    town: ['#0a1030', '#ffe0a8', () => hall(20, 250, 500, { c: '#a5502f', t: '#ece2ca', r: '#7c371f', rt: 'flat', fl: 3, n: 11, gap: [96, 194] }) + portico(94, 102, 494, { c: '#ece2ca', d: '#7c371f', cols: 6, h: 32 }) + dome(145, 470, 46, { c: '#b9784a', t: '#ece2ca', drum: 28 }) + [[720, 44, 410], [770, 50, 340], [826, 40, 300], [872, 48, 380]].map(([x, w, y], i) => R(x, y, w, 600 - y, i % 2 ? '#3a4a86' : '#2c3766') + row(3, x + 6, (w - 6) / 3, (a) => R(n(a), y + 10, 6, 580 - y, '#ffe0a8', 'opacity=".45"'))).join('') + line('M940 600V380', '#8fa0c8', 8) + dot(940, 366, 24, '#ffd98a') + line('M846 300V262', '#5dffa8', 4), false],
    scene(S) {
      // Peruna, a small black stallion with no idea he is small, at a flat gallop.
      S.wash('#cc0035', 1.2);
      gallop(S, (k) => `<g transform="translate(20 46) scale(.9)">${horse(k, { f: '#1d1a20', fd: '#0e0c10', hi: '#4a4450', mane: '#050507', tack: '#cc0035' })}${P('M110 84Q160 78 214 82L218 122Q160 128 106 120Z', '#cc0035')}${P('M108 112Q160 120 217 114L218 122Q160 128 106 120Z', '#0033a0')}</g>`, { w: 340, y: 390, dust: '#ff9aa8', t: 0.32 });
      S.stripes('#cc0035', '#0033a0', 22);
      chant(S, ['PONY', 'UP!'], { y: 42, size: 92, colors: ['#fff', '#ff7a8a'], step: 12 });
      S.confetti(['#cc0035', '#0033a0', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
