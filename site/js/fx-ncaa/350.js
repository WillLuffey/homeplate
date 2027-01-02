/* UNC Wilmington's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hawk, hall, tower, portico, water, leap, finned, line, act, svg, chant, burst } = K;
  K.college('350', {
    glow: '#0a5a54', eyebrow: 'Cape Fear', icon: 'hawk', neon: ['#ffe08a', 'sundial'],
    // Hoggard Hall's white columns and cupola, and the battleship North Carolina across the river.
    town: ['#041614', '#ffe0a8', () => hall(20, 270, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [110, 200] }) + portico(112, 86, 474, { cols: 4, h: 32 }) + tower(137, 36, 400, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 30 }) + P('M600 600L622 548H980V600Z', '#5c7088') + R(780, 480, 110, 70, '#7a8ea6') + R(806, 420, 46, 62, '#8fa4bc') + line('M829 420V370M808 392H850', '#c9ced8', 5) + [670, 724].map((x, i) => R(x, 522 - i * 20, 46, 26 + i * 20, '#6a7e96') + line(`M${x} ${530 - i * 20}H${x - 70}`, '#4a5c72', 8)).join(''), false],
    scene(S) {
      // A seahawk folds up at four hundred feet and hits the water like a dropped anchor. The fish never finds out.
      S.wash('#0c8a7c', 1.2);
      leap(S, finned({ f: '#4a9aa4', belly: '#eafff8' }), 300, 160, { size: 130, count: 3, c: '#9fffe8', y: 580, reach: 110 });
      const beat = S.kf('0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.5)}');
      act(S, svg(`<g transform="translate(330 200)">${hawk((w) => `<g style="animation:${beat} .34s ease-in-out infinite">${w}</g>`, { hd: '#fff', hdEdge: '#c9ced8', brow: '#3a4a4a', fe: '#0c7a6e', ed: '#04423c', tip: '#04423c', c1: '#12a090', c2: '#0a6a5e', arm: '#08564c', armHi: '#7fffe4', tail: '#ffd600', tailHi: '#fff6a0', band: '#08564c' })}</g>`, 660, 420), 560, 356, [[0, 900, -500, -50], [8, 900, -500, -50], [22, 220, 300, -24], [26, 190, 330, 0], [48, 200, 300], [64, 200, 306, 4], [84, -700, -300, 14], [100, -700, -300, 14]], { ease: 'ease-in-out' });
      burst(S, 470, 580, ['#dffff8', '#fff'], 22, 24, 320);
      water(S, '#0c6a60', 60);
      chant(S, ['GO', 'SEAHAWKS!'], { y: 40, size: 82, colors: ['#ffe08a', '#9fffe8'], step: 12 });
      S.confetti(['#006666', '#ffd600', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
