/* Purdue Fort Wayne's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, portico, dome, puffs, line, dot, act, svg, chant } = K;
  K.college('2870', {
    glow: '#4a3a0a', eyebrow: 'Hearts of the Summit City', icon: 'elephant', neon: ['#ffe08a', 'tusks'],
    // Fort Wayne's Allen County Courthouse dome, and the bridge over the St. Joseph on campus.
    town: ['#100c04', '#ffe0a8', () => hall(20, 270, 490, { c: '#d8ccb0', d: '#a89a7c', t: '#f6f0e2', rt: 'flat', win: 'a', fl: 2, n: 10, gap: [106, 204] }) + portico(106, 98, 478, { cols: 6, h: 30 }) + R(118, 420, 74, 40, '#d8ccb0') + dome(155, 430, 46, { c: '#5f9a8c', t: '#f6f0e2', drum: 32 }) + R(620, 548, 360, 8, '#c9ced8') + P('M800 600L812 350H820L832 600Z', '#dfe6f2') + row(7, 1, 1, (i) => line(`M816 ${352 + i * 10}L${816 - i * 26} 548M816 ${352 + i * 10}L${816 + i * 23} 548`, '#dfe6f2', 2)), false],
    scene(S) {
      // They dug one up on a farm near here. It has been dead eleven thousand years and it is still the biggest thing in town.
      S.wash('#a8821a', 1.2);
      const stomp = S.kf('0%,100%{translate:0 0;rotate:-1deg}50%{translate:0 -10px;rotate:1deg}'), trunk = S.kf('0%,100%{rotate:7deg}50%{rotate:-16deg}'), walk = [[0, -700, 272], [5, -700, 272], [30, 190, 272], [72, 300, 272], [96, 1100, 272], [100, 1100, 272]];
      act(S, `<div style="width:100%;height:100%;animation:${stomp} .8s ease-in-out infinite">${svg(`${[[96, 1], [150, 0], [272, 1], [320, 0]].map(([x, b]) => P(`M${x} 220H${x + 54}L${x + 50} 330H${x + 2}Z`, b ? '#3a2818' : '#5a4028') + row(3, x + 10, 15, (q) => dot(q, 326, 6, '#d8ccb0'))).join('')}${P('M52 250Q30 150 90 96Q150 50 230 70Q270 20 340 36Q410 50 412 130Q414 190 380 216Q350 260 300 256Q180 290 52 250Z', '#6a4a2e')}${P('M52 250Q30 150 90 96Q120 72 160 64Q90 140 120 262Q84 262 52 250Z', '#4a321e')}${row(20, 60, 17, (x, i) => line(`M${x} ${232 + (i % 3) * 8}q-6 24 -2 44`, ['#8a6440', '#4a321e'][i % 2], 9))}${row(13, 120, 21, (x, i) => line(`M${x} ${110 + (i % 3) * 14}q-8 18 -4 36`, '#8a6440', 6))}<g style="transform-origin:400px 130px;animation:${trunk} 1.6s ease-in-out infinite">${P('M378 90Q440 110 440 190Q438 250 470 270Q486 276 490 262L502 268Q500 298 466 294Q410 286 404 214Q400 180 374 170Z', '#5a4028')}</g>${P('M362 176Q380 250 450 252Q500 250 512 206Q524 272 456 284Q366 290 342 190Z', '#f6ecd0')}${P('M300 90Q260 110 268 170Q290 190 312 168Q326 130 300 90Z', '#4a321e')}${dot(366, 112, 8, '#ffc23a')}${dot(367, 112, 4, '#0a0806')}${row(7, 306, 14, (x, i) => line(`M${x} ${46 + (i % 2) * 6}q4 -14 10 -22`, '#8a6440', 6))}`, 530, 340)}</div>`, 500, 320, walk);
      S.svg(puffs(S, '#e8d8a8', 760, 110), 100, 490, 760, 110);
      chant(S, ['GO', "'DONS!"], { y: 38, size: 98, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#15151a', '#cfb991', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
