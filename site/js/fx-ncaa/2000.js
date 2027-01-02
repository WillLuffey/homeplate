/* Abilene Christian's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, cat, LIT, hall, pass, loom, beacon, line, svg, chant } = K;
  K.college('2000', {
    glow: '#4f2170', eyebrow: 'Tower of Light', icon: 'lion', neon: ['#d8b0ff', 'lonestar'],
    // The Tower of Light, 109 feet of steel and white glow, and the Onstead dome in Abilene.
    town: ['#0c0618', '#ffe0a8', () => P('M120 600L132 250H160L172 600Z', '#dfe3f0') + P('M150 250H160L172 600H156Z', '#a8acc8') + row(7, 270, 46, (y) => line(`M130 ${y}L164 ${y + 40}M164 ${y}L130 ${y + 40}`, '#8a8eb0', 3)) + P('M132 250L146 200L160 250Z', '#fff') + hall(190, 120, 510, { c: '#b88a6a', rt: 'flat', fl: 2, n: 5 }) + P('M680 600V530Q820 440 960 530V600Z', '#c9b8a0') + P('M680 530Q820 440 960 530Q820 486 680 530Z', '#efe6d4') + row(7, 700, 37, (x) => R(x, 550, 18, 50, LIT)), false],
    scene(S) {
      // The tower goes purple when they win. You can see it from forty miles out on the plain, and so can this.
      S.wash('#6a2a9a', 1.4);
      beacon(S, 146, 226, '#d8a8ff', { wide: 90 });
      loom(S, (a) => cat(a, { st: 'bob', f: ['#7a5a3a', '#b48a5a', '#dab888'], ear: '#7a5a3a', br: '#c0986a', sh: '#7a5a3a', ch: '#fbf2e0', tuft: '#15151c', lidc: '#b48a5a', iris: ['#fff', '#b06aff', '#4a1a8a'] }), { scale: 0.48 });
      pass(S, svg(`<g style="transform-origin:60px 60px;animation:${S.kf('to{rotate:360deg}')} 1s linear infinite">${row(14, 0, 26, (a) => `<ellipse cx="60" cy="60" rx="${n(24 + (a % 5) * 6)}" ry="52" fill="none" stroke="#c9a46a" stroke-width="3" transform="rotate(${a} 60 60)"/>`)}</g>`, 120, 120), 120, 120, 470, { bob: 60, hop: 0.7 });
      chant(S, ['GO', 'WILDCATS!'], { y: 40, size: 82, colors: ['#d8b0ff', '#fff'], step: 12 });
      S.confetti(['#4f2170', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
