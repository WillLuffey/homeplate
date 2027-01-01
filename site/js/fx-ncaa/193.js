/* Miami (Ohio)'s celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, columns, n, hawk, line, dot, act, svg, chant } = K;
  K.college('193', {
    glow: '#c41230', eyebrow: 'Love and Honor', icon: 'hawk',
    neon: ['#ff5468', 'M300 90a190 190 0 1 0 1 0M300 90C190 130 190 430 300 470M300 90C410 130 410 430 300 470M118 245C180 330 420 330 482 245M118 245C180 190 420 190 482 245M168 420L440 130M440 130L470 60M440 130L395 72M440 130L508 128M440 130L380 128M440 130L446 190M440 130L505 180M260 470H340L370 560H230Z'],
    // Pulley Tower (tapering brick under a cream, louvred belfry and lantern) and MacCracken Hall, the long Georgian hall with
    // dormers, a white portico and a white cupola. Both from photographs.
    town: ['#22060a', '#ffe0a8', (S) => {
      const b = '#a8482f', bd = '#7e3322', w = '#f3ead6', wd = '#cdbf9f', sl = '#3b4152';
      const pulley = P('M84 600L97 398H151L164 600Z', b) + P('M138 398H151L164 600H146Z', bd) + row(9, 0, 1, (_, i) => line(`M${95 - i * 1.3} ${420 + i * 21}H${153 + i * 1.3}`, '#8c3a27', 1.5))
        + [107, 130].map((x) => arch(x, 406, 13, 34, w) + arch(x + 2.5, 410, 8, 27, '#4a2a20')).join('') + R(90, 388, 68, 11, w) + R(95, 378, 58, 11, wd) + R(99, 352, 50, 27, w) + R(95, 347, 58, 6, wd)
        + R(105, 306, 38, 42, w) + arch(110, 314, 11, 33, '#3a1c14') + arch(127, 314, 11, 33, '#3a1c14') + line('M115.5 332V346M132.500 332V346', '#e8b838', 6) + R(101, 300, 46, 7, wd) + P('M107 300Q110 284 124 282Q138 284 141 300Z', '#5f9a8c') + line('M124 282V262', wd, 3);
      const hall = R(604, 522, 352, 78, b) + P('M596 522L620 486H940L964 522Z', sl) + row(7, 634, 46, (x) => (x > 740 && x < 820 ? '' : R(x, 494, 16, 18, w) + P(`M${x - 3} 494L${x + 8} 484L${x + 19} 494Z`, w) + R(x + 4, 498, 8, 12, '#ffe0a8')))
        + row(13, 616, 26.4, (x) => (x > 740 && x < 816 ? '' : R(x, 532, 11, 20, w) + R(x + 2, 534, 7, 16, '#ffe0a8') + R(x, 566, 11, 22, w) + R(x + 2, 568, 7, 18, '#4a2a20')))
        + R(736, 500, 88, 100, b) + P('M728 502L780 474L832 502Z', w) + P('M744 498L780 479L816 498Z', bd) + R(732, 502, 96, 7, w) + columns(6, 742, 512, 15, 84, 6, w) + row(5, 752, 15, (x) => R(x, 524, 6, 20, '#ffe0a8'))
        + R(764, 448, 32, 30, w) + R(760, 444, 40, 5, wd) + R(768, 420, 24, 25, w) + arch(773, 425, 6, 19, '#3a1c14') + arch(782, 425, 6, 19, '#3a1c14') + R(765, 416, 30, 5, wd) + P('M770 416Q772 400 780 396Q788 400 790 416Z', w) + line('M780 396V374', '#e8b838', 3);
      // Redbuds, which bloom over the red brick each spring.
      const bud = (x, r) => `<g fill="#c2477f">${dot(x, 600 - r, r)}${dot(x - r * 0.7, 600 - r * 0.6, r * 0.7)}${dot(x + r * 0.7, 600 - r * 0.6, r * 0.7)}</g><g fill="#ef8fb8">${row(7, 0, 1, (_, i) => dot(x - r + ((i * 37) % (2 * r)), 600 - r * 0.5 - ((i * 23) % r), 3))}</g>`.replace(/fill="undefined"/g, '');
      return hall + pulley + bud(46, 30) + bud(190, 26) + bud(604, 24);
    }, false],
    scene(S) {
      // Love and Honor: a red-tailed hawk drops out of the night over the red brick, talons first, hangs there and climbs away.
      S.wash('#c41230', 1.6);
      const beat = S.kf('0%,100%{rotate:-9deg;scale:1 1}50%{rotate:15deg;scale:.97 .86}');
      const bird = svg(`<g transform="translate(330 200)">${hawk((w) => `<g style="animation:${beat} .7s ease-in-out infinite">${w}</g>`)}</g>`, 660, 360);
      act(S, bird, 560, 306, [[0, 900, -460, -24, 0.4], [6, 900, -460, -24, 0.4], [20, 330, 330, -8, 0.96], [25, 200, 318, 0, 1.08], [30, 200, 304], [45, 190, 292, -2], [60, 210, 300, 2], [74, 200, 292], [80, 200, 318, 0, 1.06], [95, -760, -420, 20, 1.2], [100, -760, -420, 20, 1.2]], { ease: 'ease-in-out', front: false });
      // Its moulted tail feathers drift down.
      const plume = svg('<path d="M20 4Q40 40 32 92Q26 112 20 118Q12 110 8 92Q0 40 20 4Z" fill="#c8331f"/><path d="M8.500 84Q20 92 32.500 84L31 95Q20 102 10 95Z" fill="#2c1710"/><path d="M20 10V136" stroke="#f3dcc0" stroke-width="2.500" stroke-linecap="round"/>', 40, 140);
      const fall = S.kf('from{translate:0 -700px}to{translate:0 760px}');
      const rockIt = S.kf('from{rotate:-70deg;transform:translateX(-46px)}to{rotate:60deg;transform:translateX(46px)}');
      for (let i = 0; i < 12; i++) { const w = Math.round(S.R(16, 26)), d = S.R(3.6, 5.4); S.add(`<div style="position:absolute;left:${Math.round(S.R(0, 930))}px;top:0;width:${w}px;height:${n(w * 3.5)}px;animation:${fall} ${d.toFixed(2)}s linear -${S.R(0, d).toFixed(2)}s infinite"><div style="height:100%;animation:${rockIt} ${S.R(1, 1.5).toFixed(2)}s ease-in-out -${S.R(0, 1).toFixed(2)}s infinite alternate">${plume}</div></div>`, false); }
      chant(S, ['LOVE', 'AND', 'HONOR'], { y: 40, size: 74, colors: ['#ff5468', '#fff', '#ff5468'], step: 11 });
      S.confetti(['#c41230', '#fff', '#ff8a96'], 16);
    },
  });
})(window.HP.fxKit);
