/* Cleveland State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, water, aurora, line, dot, act, svg, chant } = K;
  K.college('325', {
    glow: '#0a5a30', eyebrow: 'Magnus returns', icon: 'guitar', neon: ['#a8ffc8', 'axes'],
    // Terminal Tower's stepped spire on Public Square, Key Tower's pyramid, and the lakefront.
    town: ['#04160c', '#ffe0a8', () => P('M60 600V440H84V370H98V320H110V286L124 250L138 286V320H150V370H164V440H188V600Z', '#d8c8a8') + P('M124 250V214', '#d8c8a8') + line('M124 252V212', '#d8c8a8', 4) + row(7, 70, 16, (x) => R(x, 452, 7, 144, '#5a4a38')) + row(3, 104, 15, (x) => R(x, 330, 6, 100, '#5a4a38')) + P('M220 600V350L256 300L292 350V600Z', '#7a8498') + row(4, 228, 16, (x) => R(x, 362, 8, 236, '#3a4458')) + line('M256 300V270', '#c9ced8', 3) + [[14, 44, 500], [194, 24, 480]].map(([x, w, y]) => R(x, y, w, 600 - y, '#26402e')).join('') + P('M790 600V470L870 380L950 470V600Z', '#8fc0e0') + line('M870 380V600M830 424V600M910 424V600M790 510H950M790 555H950', '#dff0ff', 3) + R(760, 540, 200, 60, '#c9ced8'), false],
    scene(S) {
      // The longship comes in off Lake Erie with its shields on the rail and its dragon already smiling.
      S.wash('#0a8a44', 1.2);
      aurora(S, ['#5dffa0', '#a8ffd0', '#4ad0a0']);
      const sway = S.kf('0%,100%{rotate:-3deg;translate:0 0}50%{rotate:3deg;translate:0 -12px}');
      act(S, `<div style="width:100%;height:100%;animation:${sway} 2.2s ease-in-out infinite">${svg(`${R(236, 10, 10, 200, '#5a3a22')}${P('M120 34Q240 56 362 34Q384 100 358 150Q240 172 124 150Q98 100 120 34Z', '#fff')}${row(3, 148, 76, (x) => P(`M${x} 41Q${x - 14} 96 ${x + 2} 155L${x + 38} 159Q${x + 24} 100 ${x + 38} 45Z`, '#0a7a3c'))}${P('M44 214Q24 130 54 70Q70 40 100 52Q124 62 112 84Q96 76 88 90Q78 130 96 190Q250 226 400 190Q420 130 410 90Q420 70 436 80Q456 130 440 214Q410 262 240 264T44 214Z', '#7a4a26')}${P('M100 52L134 62L118 72L132 84L112 84Z', '#7a4a26')}${dot(92, 66, 6, '#ffd23f')}${P('M54 70Q46 60 50 46Q62 50 66 58Z', '#7a4a26')}${P('M70 222Q240 250 416 222L408 238Q240 262 80 238Z', '#4a2c14')}${row(8, 110, 37, (x, i) => dot(x, 210 + 14 - Math.abs(i - 3.5) * 3, 19, '#2a1a10') + dot(x, 210 + 14 - Math.abs(i - 3.5) * 3, 16, i % 2 ? '#fff' : '#0a8a44') + dot(x, 210 + 14 - Math.abs(i - 3.5) * 3, 5, '#e8c84a'))}`, 480, 270)}</div>`, 470, 264, [[0, 1100, 342], [4, 1100, 342], [34, 290, 342], [68, 230, 342], [94, -700, 342], [100, -700, 342]]);
      water(S, '#0a5a5a', 50);
      chant(S, ['GO', 'VIKES!'], { y: 38, size: 94, colors: ['#a8ffc8', '#fff'], step: 12 });
      S.confetti(['#006a4d', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
