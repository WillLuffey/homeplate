/* East Texas A&M's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, glow, n, cat, hall, tower, up, loom, line, dot, chant, far } = K;
  K.college('2837', {
    glow: '#0a2a6a', eyebrow: 'Blackland pride', icon: 'sunflower', neon: ['#ffe08a', 'saguaro'],
    // The Ferguson building's tower and the cotton and sorghum fields of Commerce, flat to the horizon.
    town: ['#051028', '#ffe0a8', () => hall(20, 260, 500, { c: '#c9b088', d: '#96784c', t: '#f0e4cc', r: '#a8523a', rt: 'hip', rh: 30, win: 'a', fl: 2, n: 9 }) + tower(120, 56, 390, { c: '#c9b088', d: '#96784c', t: '#f0e4cc', r: '#a8523a', clk: 1, win: 'l', top: 'pyr', th: 44 }) + R(820, 400, 50, 200, '#a8b0b8') + P('M814 400Q845 360 876 400Z', '#7a828c') + R(876, 420, 44, 180, '#98a0a8') + P('M870 420Q898 386 926 420Z', '#6a727c') + R(740, 540, 80, 60, '#8a3a2a') + P('M732 540L780 504L828 540Z', '#5a5f6a'), false],
    scene(S) {
      // The blackland goes on forever, and so does the sound of that roar.
      S.wash('#1a4ab8', 1.2);
      far(S, glow(480, 590, 460, 100, '#ffc85a', 0.6));
      loom(S, (a) => cat(a, { st: '', f: ['#9a6a1a', '#dba03a', '#f5cf7a'], ear: '#9a6a1a', br: '#e8b454', sh: '#9a6a1a', ch: '#fff6e2', lidc: '#dba03a', iris: ['#eaf4ff', '#5a9aff', '#0a2a8a'], mane: '#0a2a6a', maneD: '#051640' }), { scale: 0.4, y: 378 });
      const nod = S.kf('0%,100%{rotate:-4deg}50%{rotate:5deg}');
      up(S, row(10, 250, 50, (x, i) => { const y = 560 + Math.round(Math.sin(i * 2.1) * 12) + (Math.abs(i - 4.5) < 2.6 ? 26 : 0); return `<g style="transform-origin:${x}px 620px;animation:${nod} ${n(1.6 + (i % 3) * 0.3)}s ease-in-out infinite">${line(`M${x} 620V${y}`, '#3f7a2a', 6)}${row(12, 0, 30, (a) => `<ellipse cx="${x}" cy="${y - 21}" rx="6" ry="13" fill="#ffd23f" transform="rotate(${a} ${x} ${y})"/>`)}${dot(x, y, 13, '#5a3418')}</g>`; }), true, 160);
      chant(S, ['GO', 'LIONS!'], { y: 38, size: 96, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#00386c', '#ffc333', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
