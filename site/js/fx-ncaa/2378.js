/* UMBC's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, hound, stride, W, H, LOOP, line, act, svg, chant, burst } = K;
  K.college('2378', {
    glow: '#8a6400', eyebrow: 'Sixteen over one', icon: 'paw-prints', neon: ['#ffe08a', 'bone'],
    // The Albin Kuhn Library's stepped glass tower above its pond, on the loop road outside Baltimore.
    town: ['#100c04', '#ffe0a8', () => R(40, 420, 210, 180, '#a8523a') + R(70, 360, 150, 60, '#a8523a') + R(100, 310, 90, 50, '#a8523a') + [[48, 434, 194], [78, 372, 134], [108, 322, 74]].map(([x, y, w]) => R(x, y, w, 36, '#8fb8d8')).join('') + row(7, 52, 27, (x) => R(x, 486, 18, 100, '#4a6a8a')) + P('M-20 600V588Q150 570 330 590V600Z', '#2a4a6a') + hall(740, 220, 520, { c: '#a8523a', t: '#e6dcc4', rt: 'flat', fl: 2, n: 7 }), false],
    scene(S) {
      // It had happened a hundred and thirty-five times and the One had won every single one. Then somebody let the dog out.
      S.wash('#fdb515', 1.1);
      const fall = S.kf('0%,4%{translate:0 300px;rotate:0deg}14%,34%{translate:0 0;rotate:0deg}37%{rotate:12deg;translate:0 0}50%{rotate:88deg;translate:20px 10px}80%{rotate:88deg;translate:20px 10px}92%,100%{rotate:88deg;translate:20px 300px}');
      S.svg(`<g style="transform-origin:640px 600px;animation:${fall} ${LOOP}s ease-in infinite">${P('M540 330L600 290H640V560H680V604H530V560H580V362L540 388Z', '#c9ced8')}${P('M626 290H640V560H680V604H626Z', '#8d98ad')}${line('M590 420L612 450L598 480L620 520', '#5c667c', 4)}</g>`, 0, 0, W, H, '', false);
      act(S, svg(hound(stride(S, 0.34), 'retriever', { f: '#7a5030', fd: '#4a2e19', hi: '#a0703f', ear: '#5a3820', collar: '#fdb515', eye: '#f0b43c' }), 420, 270), 400, 257, [[0, -460, 392], [14, -460, 392], [32, 120, 392], [36, 220, 372, -8], [44, 300, 340, -4], [54, 480, 392], [70, 1040, 392], [100, 1040, 392]]);
      [36, 50].forEach((a) => burst(S, 620, 500, ['#c9ced8', '#8d98ad', '#ffd23f'], a, 22, 280));
      chant(S, ['LET’S', 'GO', 'DOGS!'], { y: 40, size: 80, colors: ['#ffe08a', '#fff'], step: 10 });
      S.confetti(['#fdb515', '#15151a', '#da2128'], 16);
    },
  });
})(window.HP.fxKit);
