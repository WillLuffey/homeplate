/* Augustana (SD)'s celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, tower, water, dot, act, svg, chant, far } = K;
  K.college('2043', {
    glow: '#0a2a5a', eyebrow: 'Vikings over Sioux Falls', icon: 'potable-water', neon: ['#ffe08a', 'shield'],
    // The pink quartzite falls of the Big Sioux, the old mill ruins beside them, and Old Main's arched tower.
    town: ['#051028', '#ffe0a8', () => hall(20, 200, 500, { c: '#c98a80', d: '#9a5f58', t: '#e6dcc4', r: '#4a5060', rt: 'hip', rh: 38, win: 'a', fl: 3, n: 7 }) + tower(96, 52, 400, { c: '#c98a80', d: '#9a5f58', t: '#e6dcc4', r: '#4a5060', bel: 2, win: 'a', top: 'pyr', th: 60 }) + R(860, 430, 80, 170, '#a8706a') + row(3, 870, 24, (x) => R(x, 450, 14, 26, '#1a1420') + R(x, 500, 14, 26, '#1a1420')) + P('M856 430L880 414L900 428L926 408L944 430Z', '#a8706a'), false],
    scene(S) {
      // Stone the color of a sunset, water the color of iron, and a ship that has no business being this far inland.
      S.wash('#1a4a9a', 1.2);
      const rush = S.kf('to{stroke-dashoffset:-120}');
      far(S, `${P('M560 600V450H640V480H720V450H860V600Z', '#b8746c')}${P('M560 520H700V550H860V600H560Z', '#9a5a54')}${row(18, 572, 15, (x, i) => `<path d="M${x} ${450 + (i % 3) * 14}V604" stroke="${['#dff0ff', '#a8c8e8', '#fff'][i % 3]}" stroke-width="${6 + (i % 3) * 2}" stroke-dasharray="${40 + (i % 4) * 10} 16" opacity=".85" style="animation:${rush} ${n(0.5 + (i % 4) * 0.08)}s linear infinite"/>`)}`);
      const rk = S.kf('0%,100%{rotate:-3deg;translate:0 0}50%{rotate:4deg;translate:0 -12px}');
      act(S, `<div style="width:100%;height:100%;animation:${rk} 2.2s ease-in-out infinite">${svg(`<g transform="translate(480 0) scale(-1 1)">${R(236, 10, 10, 200, '#5a3a22')}${P('M120 34Q240 56 362 34Q384 100 358 150Q240 172 124 150Q98 100 120 34Z', '#ffd23f')}${row(3, 148, 76, (x) => P(`M${x} 41Q${x - 14} 96 ${x + 2} 155L${x + 38} 159Q${x + 24} 100 ${x + 38} 45Z`, '#0a2a5a'))}${P('M44 214Q24 130 54 70Q70 40 100 52Q124 62 112 84Q96 76 88 90Q78 130 96 190Q250 226 400 190Q420 130 410 90Q420 70 436 80Q456 130 440 214Q410 262 240 264T44 214Z', '#6a4024')}${P('M100 52L134 62L118 72L132 84L112 84Z', '#6a4024')}${dot(92, 66, 6, '#ffd23f')}${P('M70 222Q240 250 416 222L408 238Q240 262 80 238Z', '#3a2210')}${row(8, 110, 37, (x, i) => dot(x, 224 - Math.abs(i - 3.5) * 3, 19, '#1a1008') + dot(x, 224 - Math.abs(i - 3.5) * 3, 16, i % 2 ? '#ffd23f' : '#1a5ab0') + dot(x, 224 - Math.abs(i - 3.5) * 3, 5, '#fff'))}</g>`, 480, 270)}</div>`, 450, 252, [[0, -700, 350], [4, -700, 350], [34, 200, 350], [68, 280, 350], [94, 1100, 350], [100, 1100, 350]]);
      water(S, '#2a5a8a', 50);
      chant(S, ['GO', 'VIKINGS!'], { y: 40, size: 90, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#002f6c', '#ffd100', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
