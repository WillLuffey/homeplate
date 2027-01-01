/* Michigan's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, clock, lights, n, W, H, LOOP, line, dot, act, svg, chant, burst, text } = K;
  K.college('130', {
    glow: '#1f5fb8', eyebrow: 'Go Blue!', icon: 'trumpet',
    neon: ['#ffcb05', 'M90 340C80 160 230 70 350 80C480 90 550 200 540 300L430 310L410 400L300 390Q240 470 130 440ZM100 300C200 300 240 230 330 225C280 180 190 200 110 250M330 225C400 150 470 150 525 210M250 85C330 120 420 130 475 125M430 310L560 330V420H470L410 400M470 420L520 320M315 300a30 30 0 1 0 1 0'],
    // Burton Memorial Tower's limestone shaft and clock, and the Big House's board and lights.
    town: ['#071228', '#ffcb05', () => {
      const burton = R(108, 372, 66, 228, '#b9b2a2') + R(118, 346, 46, 28, '#cfc8b6') + R(128, 332, 26, 16, '#b9b2a2')
        + row(3, 116, 20, (x) => R(x, 384, 10, 34, '#23304d')) + clock(141, 448, 18) + row(3, 118, 18, (x) => R(x, 478, 8, 100, '#6f6a60'));
      // The stadium's big board and lights; the bowl itself is the scene's.
      const board = line('M736 600V470M884 600V470', '#8d98ad', 9) + R(700, 392, 220, 92, '#0e1a36', 'stroke="#ffcb05" stroke-width="4"') + text(812, 430, 28, '#ffcb05', 'MICHIGAN') + text(812, 464, 20, '#fff', 'THE BIG HOUSE') + lights(672, 420) + lights(946, 420);
      return burton + board;
    }, false],
    scene(S) {
      // The Big House on its feet: a bowl of shimmering maize and blue, the M Club banner over midfield and pom-poms going.
      S.spots('#ffcb05', 2.2);
      const up = S.kf('0%,2%{translate:0 200px}14%,92%{translate:0 0}100%{translate:0 200px}');
      const blink = [0.5, 0.7, 0.9].map((d) => `${S.kf('0%,100%{opacity:.35}50%{opacity:1}')} ${d}s ease-in-out infinite`);
      const rows = ['', '', ''];
      for (let r = 0; r < 8; r++) for (let i = 0; i < 74; i++) {
        const u = i / 73, x = -20 + u * 1000, y = 504 + r * 13 + Math.sin(u * Math.PI) * 26;
        rows[Math.floor(S.R(0, 3))] += dot(n(x + (r % 2) * 6), n(y), 5, ['#ffcb05', '#ffcb05', '#ffe27a', '#2f66b0', '#fff'][Math.floor(S.R(0, 5))]);
      }
      S.svg(`<path d="M-500 486H-20Q480 546 980 486H1460V620H-500Z" fill="#0a1c38"/><path d="M-20 488Q480 548 980 488" fill="none" stroke="#ffcb05" stroke-width="5"/>${rows.map((d, i) => `<g style="animation:${blink[i]}">${d}</g>`).join('')}`, 0, 0, W, H, `${up} ${LOOP}s ease-out infinite`, true);
      // The banner: cloth between two poles, rippling, jolted each time it is slapped.
      const ripple = S.kf('from{d:path("M8 16Q110 2 210 14T412 12V104Q310 116 210 104T8 108Z")}to{d:path("M8 12Q110 26 210 12T412 16V108Q310 96 210 108T8 104Z")}');
      const jolt = S.kf('0%,30%,38%,50%,58%,70%,78%,100%{translate:0 0;rotate:0deg}33%{translate:0 -12px;rotate:-1.6deg}53%{translate:0 -12px;rotate:1.6deg}73%{translate:0 -14px;rotate:-1.6deg}');
      const poles = '<path d="M8 0V240M412 0V240" stroke="#c9ced8" stroke-width="9" stroke-linecap="round"/>';
      const banner = svg(`${poles}<g style="transform-origin:210px 60px;animation:${jolt} ${LOOP}s ease-out infinite"><path d="M8 16Q110 2 210 14T412 12V104Q310 116 210 104T8 108Z" fill="#ffcb05" stroke="#00274c" stroke-width="6" style="animation:${ripple} .5s ease-in-out infinite alternate"/>${text(210, 54, 36, '#00274c', 'GO BLUE')}${text(210, 88, 24, '#00274c', 'M CLUB SUPPORTS YOU')}</g>`, 420, 240);
      act(S, banner, 420, 240, [[0, 270, 660], [8, 270, 660], [18, 270, 392], [22, 270, 402], [88, 270, 402], [98, 270, 660], [100, 270, 660]]);
      [33, 53, 73].forEach((at, i) => burst(S, 400 + i * 80, 410, ['#ffcb05', '#fff', '#5f9bff'], at, 10, 150));
      // Pom-poms shaken from below the edge of the screen.
      const pom = (c, c2) => svg(row(80, 0, 1, (_, i) => { const a = i * 2.4, r = 58 - i * 0.5; return `<path d="M${n(60 + r * 0.25 * Math.cos(a))} ${n(60 + r * 0.25 * Math.sin(a))}Q${n(60 + r * 0.8 * Math.cos(a + (i % 2 ? 0.3 : -0.3)))} ${n(60 + r * 0.8 * Math.sin(a + (i % 2 ? 0.3 : -0.3)))} ${n(60 + r * Math.cos(a))} ${n(60 + r * Math.sin(a) + 5)}" stroke="${i % 3 ? c : c2}" stroke-width="4.500" stroke-linecap="round" fill="none"/>`; }), 120, 120);
      const shake = S.kf('0%,100%{rotate:-26deg;translate:-8px 0}50%{rotate:26deg;translate:8px -16px}');
      [[-16, 520, 120], [104, 540, 96], [200, 552, 84], [676, 552, 84], [764, 540, 96], [856, 520, 120]].forEach(([x, y, w], i) => S.add(`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w}px;animation:${up} ${LOOP}s ease-out infinite"><div style="width:100%;height:100%;animation:${shake} ${(0.34 + (i % 3) * 0.05).toFixed(2)}s ease-in-out -${(i * 0.11).toFixed(2)}s infinite">${pom(i % 2 ? '#2f66b0' : '#ffcb05', i % 2 ? '#8fb8f0' : '#d99a00')}</div></div>`, true));
      chant(S, ['HAIL!', 'TO THE', 'VICTORS'], { y: 40, size: 58, colors: ['#ffcb05', '#fff', '#ffcb05'], step: 12 });
      S.confetti(['#ffcb05', '#5f9bff', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
