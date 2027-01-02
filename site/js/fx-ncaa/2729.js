/* William & Mary's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, trees, glow, n, hall, tower, up, line, dot, chant, far } = K;
  K.college('2729', {
    glow: '#0f4a34', eyebrow: 'By royal charter', icon: 'feather', neon: ['#f0d890', 'scales'],
    // The Wren Building, oldest college building in the country, brick with a white cupola and tall chimneys.
    town: ['#04140e', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f3ead6', r: '#4a4a56' };
      return hall(20, 300, 470, { ...o, rt: 'hip', rh: 50, fl: 3, n: 11, gap: [136, 204] }) + P('M128 470L170 424L212 470Z', o.c) + line('M128 470L170 424L212 470', o.t, 5) + R(136, 470, 68, 130, o.c) + row(3, 142, 20, (x) => arch(x, 540, 14, 60, '#2a1c1c')) + tower(152, 36, 386, { c: '#f6f0e2', d: '#cfc8b4', t: '#fff', r: '#4a5060', bel: 2, top: 'dome', th: 36 }) + [46, 274].map((x) => R(x, 400, 20, 60, o.d) + R(x - 3, 394, 26, 8, o.t)).join('') + hall(770, 190, 500, { ...o, rt: 'hip', rh: 40, fl: 2, n: 7 }) + trees(S, [[720, 60]], '#16402a');
    }, false],
    scene(S) {
      // In 1693 a king and a queen signed a piece of paper. The crown has been keeping an eye on things ever since.
      S.wash('#b9975b', 1.3); far(S, glow(480, 480, 300, 150, '#f0d890', 0.5));
      const shine = S.kf('0%,100%{opacity:.15}50%{opacity:1}'), turn = S.kf('to{rotate:360deg}');
      S.svg(`<g style="transform-origin:480px 470px;animation:${turn} 24s linear infinite" opacity=".3">${row(18, 0, 20, (a) => P('M470 470L458 40H502L490 470Z', '#f0d890', `transform="rotate(${a} 480 470)"`))}</g>`);
      up(S, `${P('M330 590L300 420Q360 470 390 440Q410 360 480 350Q550 360 570 440Q600 470 660 420L630 590Z', '#c99a2e')}${P('M352 590L340 470Q390 500 420 440Q440 390 480 384Q520 390 540 440Q570 500 620 470L608 590Z', '#14624a')}${P('M462 356H498L504 590H456Z', '#e8c45a')}${R(322, 550, 316, 54, '#e8c45a')}${row(13, 330, 25, (x, i) => dot(x, 577, 9, ['#e0303f', '#fff', '#3aa0ff'][i % 3]))}${dot(480, 338, 20, '#e8c45a')}${R(472, 290, 16, 46, '#f0d890')}${R(458, 302, 44, 14, '#f0d890')}${[[300, 414], [660, 414]].map(([x, y]) => dot(x, y, 14, '#f0d890')).join('')}${[[360, 470], [600, 470], [480, 336], [420, 577], [540, 577]].map(([x, y], i) => `<path d="M${x} ${y - 26}L${x + 5} ${y - 5}L${x + 26} ${y}L${x + 5} ${y + 5}L${x} ${y + 26}L${x - 5} ${y + 5}L${x - 26} ${y}L${x - 5} ${y - 5}Z" fill="#fff" style="animation:${shine} 1.5s ease-in-out -${n(i * 0.3)}s infinite"/>`).join('')}`, true, 360);
      S.fall('feather', 12, 20, 38);
      chant(S, ['GO', 'TRIBE!'], { y: 38, size: 92, colors: ['#f0d890', '#fff'], step: 12 });
      S.confetti(['#115740', '#b9975b', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
