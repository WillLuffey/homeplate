/* Chicago State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, cat, LIT, pass, loom, strikes, W, H, line, dot, chant } = K;
  K.college('2130', {
    glow: '#0a5a1a', eyebrow: 'South Side', icon: 'black-cat', neon: ['#8fe08f', 'bridge'],
    // The Chicago skyline up the Dan Ryan: two stepped black boxes with white antennas and the lake in front.
    town: ['#041404', '#ffe0a8', () => [[40, 54, 420], [100, 46, 360]].map(([x, w, y]) => R(x, y, w, 600 - y, '#22382a') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 12, 7, 570 - y, LIT, 'opacity=".45"'))).join('') + R(156, 380, 90, 220, '#141c18') + R(170, 320, 62, 60, '#141c18') + R(184, 270, 36, 50, '#141c18') + line('M192 270V200M212 270V200', '#e9eef5', 5) + row(5, 164, 17, (x) => R(x, 390, 8, 200, LIT, 'opacity=".4"')) + P('M760 600L778 320H842L860 600Z', '#1a2620') + line('M764 540L852 460M856 540L770 460M772 450L846 380M848 450L776 380', '#3f5a4a', 4) + line('M796 320V256M824 320V256', '#e9eef5', 5) + R(880, 440, 70, 160, '#22382a'), false],
    scene(S) {
      // The Red Line ends at 95th Street, right here, where the cougar gets on.
      S.wash('#0a8a2a', 1.2);
      loom(S, (a) => cat(a, { st: '', f: ['#4a4a40', '#8a8a78', '#c4c4ae'], ear: '#4a4a40', br: '#9a9a88', sh: '#4a4a40', ch: '#fff', lidc: '#8a8a78', iris: ['#e6ffd8', '#4fd05a', '#0a6a1a'] }), { scale: 0.44, y: 300 });
      S.svg(R(-20, 566, 1000, 12, '#3a4a3e') + row(9, 20, 115, (x) => R(x, 578, 12, 30, '#2a382e')), 0, 0, W, H, '', true);
      const car = (x) => `<g transform="translate(${x} 0)">${R(0, 6, 236, 64, '#c9ced8', 'rx="8"')}${R(0, 48, 236, 7, '#c8202c')}${row(6, 12, 37, (q) => R(q, 16, 27, 24, LIT, 'rx="3"'))}${[40, 190].map((q) => dot(q, 72, 9, '#22262f')).join('')}</g>`;
      pass(S, `<svg viewBox="0 0 740 82" width="100%" height="100%">${car(0)}${car(248)}${car(496)}</svg>`, 740, 82, 490, { from: 4, to: 92 });
      strikes(S, [300, 660], '#bfffc0', { at: 20, every: 26, front: false });
      chant(S, ['GO', 'COUGARS!'], { y: 38, size: 86, colors: ['#8fe08f', '#fff'], step: 12 });
      S.confetti(['#006700', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
