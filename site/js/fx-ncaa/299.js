/* Long Beach State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, water, leap, orb, breaker, finned, line, chant } = K;
  K.college('299', {
    glow: '#2a2206', eyebrow: 'Go Beach', icon: 'beach-with-umbrella', neon: ['#ffe14d', 'M300 90L540 500H60ZM300 90L390 500M140 364H460M210 244H390'],
    // The Walter Pyramid, all eighteen storeys of it in cobalt steel, and the old liner in the harbour.
    town: ['#06121e', '#ffe0a8', () => P('M20 600L160 320L300 600Z', '#1f5fd0') + P('M160 320L300 600H200Z', '#0f3f9a') + row(5, 0, 1, (_, i) => line(`M${160 - 28 * (i + 1) + 4} ${320 + 56 * (i + 1) - 8}H${160 + 28 * (i + 1) - 4}`, '#5a90f0', 3)) + line('M160 320L110 600M160 320L64 600M160 320L230 600M160 320L270 600', '#5a90f0', 2) + P('M640 540H980L950 590H670Z', '#15151c') + R(690, 510, 250, 30, '#f6f2ea') + R(720, 490, 180, 22, '#f6f2ea') + [[740], [800], [860]].map(([x]) => R(x, 436, 26, 56, '#d8452a') + R(x, 436, 26, 12, '#15151c')).join(''), false],
    scene(S) {
      // Surf's up, sun's down, and the biggest blue triangle in California is glowing at both.
      orb(S, 480, 470, 150, '#ffb04a', { rays: true }); S.wash('#ffc72a', 1);
      breaker(S, { c: '#0f6a8a', hi: '#8ff0ff' });
      S.fall('beach-with-umbrella', 5, 50, 80);
      leap(S, finned({ f: '#6a8aa4', kind: 'shark' }), 300, 160, { size: 210, count: 2, c: '#bfe8ff', y: 560, reach: 180, hops: 2 });
      water(S, '#0f6a8a', 44);
      chant(S, ['GO', 'BEACH!'], { y: 38, size: 94, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#ffc72a', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
