/* Robert Morris's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, W, H, LOOP, line, chant } = K;
  K.college('2523', {
    glow: '#1a2a6a', eyebrow: 'Revolution\'s bankroll', icon: 'scroll', neon: ['#ffb0b8', 'feather'],
    // Downtown Pittsburgh's glass castle and its yellow bridge, just down the Ohio from Moon Township.
    town: ['#060a20', '#ffe0a8', () => hall(20, 250, 510, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 28, win: 'a', fl: 2, n: 9, gap: [102, 186] }) + portico(104, 80, 492, { cols: 4, h: 30 }) + tower(128, 32, 410, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, clk: 1, top: 'dome', th: 28 }) + P('M800 600V370L812 330L824 370V350L842 300L860 350V370L872 330L884 370V600Z', '#5a7a9a') + row(5, 806, 16, (x) => R(x, 384, 7, 212, '#a8d0ec', 'opacity=".5"')) + [[740, 48, 440], [900, 60, 420]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2a2c4a')).join('') + P('M640 560Q720 460 800 560L800 548Q720 442 640 548Z', '#ffcf3a') + R(620, 556, 200, 8, '#ffcf3a'), false],
    scene(S) {
      // Robert Morris signed for the whole war. Here comes the signature, and then the interest.
      S.wash('#2a3ac0', 1.2);
      const unroll = S.kf('0%,5%{scale:0 1}18%{scale:1 1}88%{scale:1 1}97%,100%{scale:0 1}'), pen = S.kf('0%,20%{stroke-dashoffset:1000}58%,100%{stroke-dashoffset:0}'), qx = S.kf('0%,14%{translate:-40px -260px;opacity:0}20%{translate:0 0;opacity:1}28%{translate:70px -22px}36%{translate:150px 16px}44%{translate:220px -14px}52%{translate:300px 8px}58%{translate:340px 0;opacity:1}66%,100%{translate:420px -300px;opacity:0}');
      S.svg(`<g style="transform-origin:480px 480px;animation:${unroll} ${LOOP}s ease-in-out infinite">${P('M250 392Q480 376 710 392L716 590Q480 574 244 590Z', '#f6e8c4')}${P('M250 392Q480 376 710 392L711 408Q480 392 249 408Z', '#d8c08a')}${row(3, 424, 22, (y, i) => line(`M284 ${y}Q480 ${y - 12} ${676 - i * 40} ${y}`, '#b89a66', 4))}<path pathLength="1000" d="M300 548Q316 470 334 490Q340 516 310 522Q340 524 350 548Q370 530 380 546T410 540Q430 490 424 548Q440 530 450 546Q470 500 488 486Q486 520 490 548Q504 500 522 486Q520 530 530 548Q546 530 556 546Q570 530 580 546Q596 520 604 546Q620 530 650 540M300 566Q480 546 660 562" fill="none" stroke="#1a2a6a" stroke-width="7" stroke-linecap="round" stroke-dasharray="1000" style="animation:${pen} ${LOOP}s linear infinite"/></g>${P('M226 384Q226 372 246 372T266 384V598Q246 610 226 598Z', '#a8743a')}${P('M694 384Q694 372 714 372T734 384V598Q714 610 694 598Z', '#a8743a')}<g style="animation:${qx} ${LOOP}s ease-in-out infinite">${P('M304 540L326 470Q340 380 420 330Q410 420 346 476Z', '#fff')}${P('M326 470Q370 420 420 330Q410 420 346 476Z', '#d8dfec')}${line('M304 540L400 360', '#8a93a8', 3)}</g>`, 0, 0, W, H, '', false);
      S.fall('coin', 20, 30, 50);
      chant(S, ['GO', 'BOBBY', 'MO!'], { y: 42, size: 84, colors: ['#ffb0b8', '#fff'], step: 10 });
      S.confetti(['#14234b', '#a6192e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
