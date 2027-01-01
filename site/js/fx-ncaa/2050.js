/* Ball State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, glow, n, hall, up, drift, line, dot, chant } = K;
  K.college('2050', {
    glow: '#ba0c2f', eyebrow: 'Chirp, chirp', icon: 'cardinal', neon: ['#ffd0a0', 'M190 120H410V60H190ZM200 120Q200 170 160 200V500Q160 550 210 550H390Q440 550 440 500V200Q400 170 400 120M210 300Q300 250 390 300M230 420v1M300 360v1M370 430v1M290 480v1'],
    // Shafer Tower, the slim carillon in the middle of campus.
    town: ['#1f060a', '#ffe0a8', (S) => R(70, 260, 12, 340, '#a04a32') + R(118, 260, 12, 340, '#7c371f') + [330, 410, 490].map((y) => R(82, y, 36, 9, '#a04a32')).join('') + R(62, 248, 76, 14, '#e6d8b8') + [90, 106].map((x) => P(`M${x - 4} 274h8l5 18h-18Z`, '#d8b04a')).join('') + P('M64 248L100 204L136 248Z', '#3b4152') + hall(150, 130, 510, { rt: 'hip', fl: 2, win: 'a' }) + hall(700, 250, 500, { rt: 'hip', fl: 3, n: 10, r: '#3b4152' }) + trees(S, [[30, 40], [670, 44]], '#1c3a2c'), false],
    scene(S) {
      // Glass jars from the family that built the place, full of Indiana fireflies, and redbirds overhead.
      S.wash('#ba0c2f', 1.6);
      const blink = S.kf('0%,100%{opacity:.15}50%{opacity:1}');
      const jar = (x, k, i) => `<g transform="translate(${x} 600) scale(${k})">${glow(0, -90, 80, 80, '#ffe14d', 0.5)}${P('M-62 0Q-76 0 -76 -16V-142Q-74 -164 -52 -172V-190H52V-172Q74 -164 76 -142V-16Q76 0 62 0Z', '#a8d8e0', 'opacity=".34"')}<path d="M-62 0Q-76 0 -76 -16V-142Q-74 -164 -52 -172V-190H52V-172Q74 -164 76 -142V-16Q76 0 62 0Z" fill="none" stroke="#d0f0f4" stroke-width="5"/>${R(-58, -212, 116, 24, '#b8bfcc')}${line('M-58 -204H58M-58 -196H58', '#8d98ad', 3)}${line('M-56 -140V-30', '#fff', 6)}${row(8, 0, 1, (_, j) => `<circle cx="${-44 + ((j * 37) % 92)}" cy="${-24 - ((j * 53) % 118)}" r="6" fill="#fff27a" style="animation:${blink} ${n(0.7 + (j % 4) * 0.25)}s ease-in-out -${n(j * 0.23 + i * 0.1)}s infinite"/>`)}</g>`;
      up(S, jar(310, 0.9, 0) + jar(480, 1.15, 1) + jar(650, 0.9, 2), true, 300);
      drift(S, glow(12, 12, 10, 10, '#ffe14d', 0.7) + dot(12, 12, 5, '#fff27a'), 24, 24, 22, { lo: 14, hi: 24, rise: true, dur: [4, 8] });
      K.cross(S, 'cardinal', { y: 40, w: 84, count: 5, gap: 9, start: 4, dur: 44, bob: 44 });
      chant(S, ['CHIRP', 'CHIRP'], { y: 38, size: 86, colors: ['#fff', '#ff7a86'], at: 30, step: 12 });
      S.confetti(['#ba0c2f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
