/* Belmont's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, up, loom, bear, chant } = K;
  K.college('2057', {
    glow: '#1a2a5a', eyebrow: 'Ring the tower', icon: 'studio-microphone', neon: ['#ff9aa8', 'guitarra'],
    // The antebellum water tower that became Belmont's bell tower, and Nashville's two-eared skyscraper.
    town: ['#081024', '#ffe0a8', () => P('M104 600L112 330H156L164 600Z', '#b8806a') + P('M146 330H156L164 600H150Z', '#8a5a48') + row(4, 370, 54, (y) => arch(127, y, 14, 30, '#3a2420')) + R(104, 320, 60, 12, '#f3ead6') + row(4, 110, 14, (x) => R(x, 276, 6, 46, '#f3ead6')) + P('M102 278L134 236L166 278Z', '#8a5a48') + [[700, 46, 420], [752, 70, 320], [830, 50, 380], [886, 56, 430]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3a60') + row(4, x + 6, w / 4.3, (q) => R(q, y + 12, 7, 560 - y, LIT, 'opacity=".5"'))).join('') + P('M752 322L756 250L766 322ZM806 322L816 250L822 322Z', '#2a3a60'), false],
    scene(S) {
      // Every writer's round in town goes quiet when this one leans into the microphone.
      S.wash('#c8102e', 1.1); S.spots('#8fb0ff', 4);
      loom(S, (a) => bear(a, { f: '#8a5a38', fd: '#5e3a20', m: '#e0b88a', hi: '#aa7850', iris: '#5a90ff' }), { scale: 0.44 });
      up(S, `<g transform="translate(480 470)">${R(-5, 50, 10, 100, '#8d98ad')}${R(-34, -52, 68, 104, '#c9ced8', 'rx="34"')}${row(5, 0, 1, (_, i) => R(-34, -36 + i * 16, 68, 5, '#5c667c'))}${R(-7, -52, 14, 104, '#8d98ad')}<path d="M-46 4Q-46 66 0 66Q46 66 46 4" fill="none" stroke="#5c667c" stroke-width="8"/></g>`, true, 260);
      S.rise('musical-note', 12, 22, 42);
      chant(S, ['GO', 'BRUINS!'], { y: 38, size: 90, colors: ['#ff9aa8', '#fff'], step: 12 });
      S.confetti(['#1a2a5a', '#c8102e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
