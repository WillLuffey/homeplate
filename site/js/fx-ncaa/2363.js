/* Manhattan's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, tower, W, H, LOOP, line, chant, burst } = K;
  K.college('2363', {
    glow: '#0a6a2a', eyebrow: 'Named for Brother Jasper', icon: 'gem-stone', neon: ['#8fe0a0', 'loco'],
    // The Empire State Building a long way down Broadway, and the quadrangle's brick arches up in Riverdale.
    town: ['#04160a', '#ffe0a8', () => hall(20, 250, 510, { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#5f9a8c', rt: 'hip', rh: 28, win: 'a', fl: 2, n: 9 }) + tower(118, 48, 400, { c: '#a8523a', d: '#7c3826', t: '#f6f0e2', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 40 }) + P('M790 600V420H806V360H822V310H832L845 250L858 310H868V360H884V420H900V600Z', '#8d98ad') + row(5, 800, 20, (x) => R(x, 432, 7, 164, LIT, 'opacity=".6"')) + line('M845 250V214', '#c9ced8', 4) + [[700, 50, 440], [910, 50, 400]].map(([x, w, y]) => R(x, y, w, 600 - y, '#3a4a5a')).join(''), false],
    scene(S) {
      // Jasper: dull green stone on the outside. Crack it and the light inside reaches the Bronx.
      S.wash('#0a9a3c', 1.1);
      const crackL = S.kf('0%,4%{translate:0 300px;rotate:0deg}14%,30%{translate:0 0;rotate:0deg}34%{translate:-8px 0;rotate:-3deg}44%,86%{translate:-120px 10px;rotate:-24deg}96%,100%{translate:-120px 320px;rotate:-24deg}'), crackR = S.kf('0%,4%{translate:0 300px;rotate:0deg}14%,30%{translate:0 0;rotate:0deg}34%{translate:8px 0;rotate:3deg}44%,86%{translate:120px 10px;rotate:24deg}96%,100%{translate:120px 320px;rotate:24deg}'), grow = S.kf('0%,33%{scale:0}46%{scale:1.1}50%,86%{scale:1}95%,100%{scale:0}'), tw = S.kf('0%,100%{opacity:.5}50%{opacity:1}');
      const shard = (a, l, w, c, h) => `<g transform="rotate(${a} 480 590)">${P(`M${480 - w} 590V${590 - l}L480 ${560 - l}L${480 + w} ${590 - l}V590Z`, c)}${P(`M480 590V${560 - l}L${480 + w} ${590 - l}V590Z`, h)}</g>`;
      S.svg(`<g style="transform-origin:480px 596px;animation:${grow} ${LOOP}s ease-out infinite">${[[-62, 120, 18], [62, 120, 18], [-42, 160, 22], [42, 160, 22], [-20, 190, 24], [20, 190, 24], [0, 222, 28]].map(([a, l, w], i) => shard(a, l, w, i % 2 ? '#3ad870' : '#1fae54', i % 2 ? '#8affb0' : '#5ff08e')).join('')}<g style="animation:${tw} 1s ease-in-out infinite">${line('M480 400V560M440 430L462 560M520 430L498 560', '#eafff0', 4)}</g></g><g style="transform-origin:400px 600px;animation:${crackL} ${LOOP}s ease-out infinite">${P('M480 604H336Q300 540 332 470Q372 396 462 388L484 430L462 470L490 520L468 560Z', '#3f5a48')}${P('M350 560Q336 500 380 440Q350 510 372 580Z', '#5a7a64')}</g><g style="transform-origin:560px 600px;animation:${crackR} ${LOOP}s ease-out infinite">${P('M480 604H624Q660 540 628 470Q588 396 462 388L484 430L462 470L490 520L468 560Z', '#34503e')}${P('M610 560Q624 500 580 440Q610 510 588 580Z', '#4a6a54')}</g>`, 0, 0, W, H, '', true);
      burst(S, 480, 480, ['#8affb0', '#fff', '#1fae54'], 34, 30, 340);
      chant(S, ['GO', 'JASPERS!'], { y: 38, size: 88, colors: ['#8fe0a0', '#fff'], step: 12 });
      S.confetti(['#00703c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
