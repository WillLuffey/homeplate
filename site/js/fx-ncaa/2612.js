/* Saint Peter's's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, clock, n, LIT, hall, up, LOOP, line, dot, chant } = K;
  K.college('2612', {
    glow: '#0a3aa8', eyebrow: 'Strut up', icon: 'peacock', neon: ['#8fc0ff', 'feather'],
    // The Hudson side of Jersey City: the big octagonal clock, the glass tower at Goldman's pier, and the brick of Kennedy Boulevard.
    town: ['#050f2c', '#ffe0a8', () => hall(20, 230, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'flat', fl: 3, n: 9 }) + P('M806 600V330Q806 280 846 264Q886 280 886 330V600Z', '#4a7aa8') + P('M850 266Q886 282 886 330V600H850Z', '#2f5a84') + row(9, 330, 30, (y) => line(`M806 ${y}H886`, '#9fd0f0', 1.5)) + [[740, 56, 420], [896, 60, 440]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a3a5a') + row(3, x + 8, w / 3.4, (q) => R(n(q), y + 12, 8, 570 - y, LIT, 'opacity=".45"'))).join('') + dot(290, 530, 42, '#15151a') + clock(290, 530, 36), false],
    scene(S) {
      // March 2022, a school most brackets had never heard of. The feathers have not gone down since.
      S.wash('#1a5ae0', 1.2);
      const fan = S.kf('0%,8%{scale:.05 .3;opacity:0}12%{opacity:1}26%{scale:1.08}30%,84%{scale:1}94%{scale:.05 .3;opacity:1}96%,100%{scale:.05 .3;opacity:0}'), shim = S.kf('0%,100%{opacity:.7}50%{opacity:1}'), bobK = S.kf('0%,100%{rotate:-2deg}50%{rotate:2deg}');
      const plume = (a, l, i) => `<g transform="rotate(${a} 480 590)">${line(`M480 590V${600 - l}`, i % 2 ? '#1f9a7a' : '#2ab88a', 7)}<g style="animation:${shim} ${n(0.8 + (i % 5) * 0.13)}s ease-in-out -${n(i * 0.17)}s infinite"><ellipse cx="480" cy="${590 - l}" rx="25" ry="35" fill="#1f8a6a"/><ellipse cx="480" cy="${587 - l}" rx="18" ry="25" fill="#e8b838"/><ellipse cx="480" cy="${589 - l}" rx="13" ry="18" fill="#2aa8e0"/><ellipse cx="480" cy="${593 - l}" rx="8" ry="10" fill="#0a1a6a"/></g></g>`;
      up(S, `<g style="transform-origin:480px 590px;animation:${bobK} 1.8s ease-in-out infinite"><g style="transform-origin:480px 596px;animation:${fan} ${LOOP}s ease-out infinite">${row(17, -88, 11, (a, i) => plume(a, 250, i))}${row(15, -84, 12, (a, i) => plume(a, 186, i + 3))}${row(11, -75, 15, (a, i) => plume(a, 124, i + 1))}</g></g>${P('M444 604Q440 540 458 500Q462 460 456 436Q456 408 482 406Q508 408 508 436L506 500Q524 540 518 604Z', '#1f5ae0')}${P('M484 406Q508 408 508 436L506 500Q524 540 518 604H484Z', '#143fa8')}${P('M506 428L540 438L506 446Z', '#e8c46a')}${dot(490, 430, 9, '#fff')}${dot(492, 430, 5, '#0a1030')}${row(5, 462, 9, (x, i) => line(`M482 408L${x} ${376 - (i % 2) * 6}`, '#2ab88a', 3) + dot(x, 374 - (i % 2) * 6, 5, '#2aa8e0'))}`, true, 330);
      chant(S, ['STRUT', 'UP!'], { y: 38, size: 96, colors: ['#8fc0ff', '#8fffd0'], step: 12 });
      S.confetti(['#004cc2', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
