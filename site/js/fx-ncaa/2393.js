/* Middle Tennessee's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, portico, gallop, horse, strikes, dot, chant } = K;
  K.college('2393', {
    glow: '#0066cc', eyebrow: 'Lightning strikes', icon: 'high-voltage', neon: ['#9fd0ff', 'horseshoe'],
    // Kirksey Old Main's columns, and the Blue Horseshoe people rub for luck.
    town: ['#061a33', '#ffe0a8', (S) => hall(20, 250, 490, { c: '#c98a5a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, fl: 3, n: 10, gap: [98, 196] }) + portico(102, 90, 476, { cols: 6, d: '#a06a40', h: 32 }) + `<path d="M800 590Q740 520 756 460Q776 410 820 410Q866 410 884 460Q900 520 840 590" fill="none" stroke="#2f7ad8" stroke-width="26"/>${row(6, 0, 1, (_, i) => dot([772, 762, 782, 858, 878, 868][i], [530, 480, 436, 436, 480, 530][i], 4, '#0a2f66'))}` + R(780, 586, 84, 14, '#c9ced8') + trees(S, [[700, 50], [930, 48]], '#173a3a'), false],
    scene(S) {
      // A winged blue horse comes down the sky with the storm at its heels.
      S.wash('#0066cc', 1.4);
      strikes(S, [120, 850, 480], '#cfe6ff', { at: 6, every: 20 });
      const flap = S.kf('0%,100%{rotate:16deg;scale:1 1}50%{rotate:-26deg;scale:1 .8}');
      const wing = (c, e, dx) => `<g style="transform-origin:${190 + dx}px 100px;animation:${flap} .7s ease-in-out infinite"><g transform="translate(${dx} 0)">${[[-130, -60], [-120, -100], [-96, -136], [-60, -160], [-20, -170]].map(([a, b]) => P(`M210 104Q${180 + a * 0.5} ${60 + b * 0.5} ${190 + a} ${100 + b}Q${200 + a * 0.3} ${100 + b * 0.5} 176 112Z`, c)).join('')}${P('M214 106Q190 30 150 10Q160 60 172 112Z', e)}</g></g>`;
      gallop(S, (k) => wing('#a8c8f0', '#7fa8dc', 24) + horse(k, { f: '#3a86e0', fd: '#1a56a8', hi: '#8fc4ff', mane: '#f4f8ff', hoof: '#dfe9f6' }) + wing('#f4f8ff', '#c9defa', 0), { w: 430, y: 372, dust: '#bcd8ff', t: 0.5 });
      chant(S, ['GO', 'RAIDERS!'], { y: 40, size: 84, colors: ['#9fd0ff', '#fff'], step: 12 });
      S.confetti(['#0066cc', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
