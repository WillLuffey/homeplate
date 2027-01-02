/* Alaska Anchorage's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, LIT, peaks, pines, water, loom, wolf, aurora, W, H, LOOP, line, chant } = K;
  K.college('1', {
    glow: '#0a5a3a', eyebrow: 'Seawolf, rising', icon: 'mountain-railway', neon: ['#ffe08a', 'spruce'],
    // Anchorage's ConocoPhillips tower under the Chugach, and the aurora doing what it likes.
    town: ['#04160f', '#ffe0a8', () => peaks([[90, 430, 1.1], [250, 450, 1]], '#3a5a6a', '#28424e', 0.5) + [[30, 50, 470], [90, 56, 430], [156, 44, 490], [210, 60, 460]].map(([x, w, y], i) => R(x, y, w, 600 - y, ['#2a4a50', '#8a7a6a', '#34565c', '#22404a'][i]) + row(3, x + 7, w / 3.5, (q) => R(n(q), y + 12, 7, 580 - y, LIT, 'opacity=".5"'))).join('') + pines([[720, 190], [770, 240], [840, 210], [910, 250]], '#12302a'), false],
    scene(S) {
      // Out in Cook Inlet something long comes up for air. Half of it is whale. The other half howls.
      S.wash('#0a8a54', 1.2);
      aurora(S, ['#5dffa8', '#ffe08a', '#4ad0ff']);
      loom(S, (a) => wolf(a, { f: '#2f6a54', fd: '#123a2c', m: '#e8f6ee', k: '#081c14', iris: '#ffd23f', ear: '#0e2a20' }), { scale: 0.44, y: 372 });
      const flk = S.kf('0%,8%{translate:0 260px;rotate:-20deg}22%{translate:0 0;rotate:0deg}40%{translate:0 10px;rotate:8deg}60%{translate:0 0;rotate:-4deg}80%,100%{translate:0 280px;rotate:20deg}');
      S.svg([250, 712].map((x, i) => `<g style="transform-origin:${x}px 600px;animation:${flk} ${LOOP}s ease-in-out -${n(i * -0.25)}s infinite">${P(`M${x - 16} 620Q${x - 12} 540 ${x - 4} 500Q${x - 50} 500 ${x - 70} 450Q${x - 30} 450 ${x} 476Q${x + 30} 450 ${x + 70} 450Q${x + 50} 500 ${x + 4} 500Q${x + 12} 540 ${x + 16} 620Z`, '#123a2c')}${line(`M${x - 56} 460Q${x - 20} 470 ${x} 488Q${x + 20} 470 ${x + 56} 460`, '#3a8a6a', 4)}</g>`).join(''), 0, 0, W, H, '', false);
      water(S, '#0a4a4a', 46);
      chant(S, ['GO', 'SEAWOLVES!'], { y: 42, size: 80, colors: ['#ffe08a', '#8affc0'], step: 12 });
      S.confetti(['#00583d', '#ffc425', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
