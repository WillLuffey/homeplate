/* UC San Diego's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, LIT, water, strikes, tridentOf, leap, breaker, finned, act, svg, chant, burst } = K;
  K.college('28', {
    glow: '#062b49', eyebrow: 'Tritons rising', icon: 'trident-emblem', neon: ['#ffe14d', 'book'],
    // Geisel Library, glass and concrete fists holding it up over the eucalyptus.
    town: ['#041828', '#ffe0a8', (S) => P('M130 600L150 530L60 470V460H300V470L210 530L230 600H200L192 540H168L160 600Z', '#b8b2a4') + [[60, 440, 240, 22], [44, 412, 272, 26], [56, 386, 248, 24], [84, 362, 192, 22], [116, 342, 128, 18]].map(([x, y, w, h]) => R(x, y, w, h, '#3a6a8a') + row(Math.floor(w / 16), x + 3, 16, (q) => R(q, y + 3, 11, h - 7, LIT, 'opacity=".75"')) + R(x - 4, y + h - 4, w + 8, 5, '#c9c2b4')).join('') + trees(S, [[20, 30], [330, 40]], '#1f4a3a') + P('M700 600Q840 520 980 510V600Z', '#a8885a') + row(5, 760, 40, (x, i) => R(x, 500 - i * 10, 24, 40, '#dcd6c8')), false],
    scene(S) {
      // Scripps's own ocean stands up in the canyon and a golden trident comes up through the middle of it.
      S.wash('#00a0c8', 1.3);
      breaker(S, { c: '#006a96', hi: '#8ff0ff' });
      act(S, svg(`<g transform="rotate(180 61 210)">${tridentOf('#ffcd00', '#a8841a')}</g>`, 122, 420), 122, 420, [[0, 420, 760], [10, 420, 760], [24, 420, 330], [28, 420, 350], [74, 420, 340], [90, 420, 760], [100, 420, 760]], { ease: 'ease-out' });
      burst(S, 480, 560, ['#bfe8ff', '#fff', '#ffe98a'], 18, 26, 320);
      strikes(S, [480], '#ffe98a', { at: 30, every: 20 });
      leap(S, finned({ f: '#3a7a9a' }), 300, 160, { size: 160, count: 3, c: '#9fe0ff', y: 570, reach: 170 });
      water(S, '#006a96', 54);
      chant(S, ['GO', 'TRITONS!'], { y: 40, size: 86, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#00629b', '#ffcd00', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
