/* Minnesota's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, columns, hall, water, up, line, dot, act, svg, chant } = K;
  K.college('135', {
    glow: '#7a0019', eyebrow: 'Row the boat', icon: 'chipmunk', neon: ['#ffc94d', 'axe'],
    // Northrop's long colonnade and the crumpled steel of the Weisman, with Minneapolis beyond the river.
    town: ['#1c0509', '#ffe0a8', () => hall(10, 250, 500, { c: '#a04a32', t: '#e6d8b8', r: '#3b4152', rt: 'flat', fl: 1, n: 12, gap: [40, 232] }) + R(34, 480, 204, 120, '#8a3c28') + R(28, 470, 216, 12, '#e6d8b8') + columns(10, 42, 490, 20.500, 106, 9, '#e6d8b8')
      + P('M720 600V470L752 430L776 462L800 400L836 440L862 392L900 452L930 420L950 600Z', '#b8c2d2') + P('M752 430L776 462L768 600H736ZM836 440L862 392L868 600H824Z', '#e9eef5') + P('M900 452L930 420L950 600H908Z', '#8d98ad') + [[600, 40, 420], [648, 30, 460], [566, 28, 480]].map(([x, w, y]) => R(x, y, w, 600 - y, '#33415e') + row(2, x + 6, w / 2, (a) => R(a, y + 10, 6, 580 - y, '#ffe0a8', 'opacity=".5"'))).join(''), false],
    scene(S) {
      // A longboat comes up the Mississippi on twelve sweeping oars, through the snow.
      S.wash('#7a0019', 1.5);
      const sweep = S.kf('0%,100%{rotate:32deg}50%{rotate:-32deg}'), surge = S.kf('0%,100%{translate:-14px 0;rotate:-1deg}50%{translate:14px -5px;rotate:1deg}');
      const oar = (x, z) => `<g style="transform-origin:${x}px 96px;animation:${sweep} .9s ease-in-out infinite">${line(`M${x} 60V${z ? 176 : 168}`, z ? '#ffc94d' : '#b88a2a', 7)}${P(`M${x - 9} 160H${x + 9}L${x + 11} 200H${x - 11}Z`, z ? '#ffc94d' : '#b88a2a')}</g>`;
      act(S, `<div style="width:100%;height:100%;animation:${surge} .9s ease-in-out infinite">${svg(`${row(6, 130, 60, (x) => oar(x + 18, 0))}${P('M10 40Q-8 10 16 4Q34 8 30 30Q46 86 110 92H450Q520 86 536 34Q534 8 556 8Q576 16 560 44Q540 140 470 150H100Q30 140 10 40Z', '#7a0019')}${P('M30 62Q56 98 110 100H450Q506 98 532 62L528 78Q506 114 450 116H110Q56 112 34 78Z', '#ffc94d')}${row(6, 130, 60, (x) => dot(x, 128, 11, '#ffc94d') + dot(x, 128, 5, '#7a0019') + oar(x, 1))}`, 570, 200)}</div>`, 560, 196, [[0, -1100, 388], [4, -1100, 388], [34, 180, 388], [66, 230, 388], [96, 1500, 388], [100, 1500, 388]], { ease: 'ease-in-out' });
      water(S, '#3a2a4a', 52);
      S.fall('snowflake', 14, 14, 26);
      chant(S, ['SKI-U', 'MAH!'], { y: 40, size: 84, colors: ['#fff', '#ffc94d'], step: 13 });
      S.confetti(['#7a0019', '#ffc94d'], 14);
    },
  });
})(window.HP.fxKit);
