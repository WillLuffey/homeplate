/* St. John's's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, LIT, hall, tower, twister, strikes, dot, chant, far } = K;
  K.college('2599', {
    glow: '#ba0c2f', eyebrow: 'Storm warning', icon: 'cloud-with-lightning', neon: ['#ff9aa8', 'M110 540V340H170V260H220V420H270V180H285V100L300 50L315 100V180H330V420H380V300H440V380H490V540Z'],
    // St. Augustine's tower in Queens, and Manhattan under the weather.
    town: ['#1a060c', '#ffe0a8', () => hall(20, 170, 520, { c: '#a04a32', rt: 'flat', fl: 2, n: 7 }) + tower(70, 50, 390, { c: '#c9bfa4', d: '#988f76', bel: 2, top: 'pyr', th: 40, clk: 1 }) + [[640, 46, 430], [692, 56, 360], [834, 50, 390], [890, 60, 340]].map(([x, w, y]) => R(x, y, w, 600 - y, '#33283a') + row(3, x + 6, w / 3.3, (q) => R(q, y + 12, 8, 560 - y, LIT, 'opacity=".4"'))).join('') + P('M756 600V330H766V290H776V256H782L790 190L798 256H804V290H814V330H824V600Z', '#4a3a50') + row(4, 764, 14, (x) => R(x, 340, 7, 250, LIT, 'opacity=".5"')), false],
    scene(S) {
      // The sky over the city goes red, then it goes white.
      S.wash('#ba0c2f', 1.5);
      const roll = S.kf('from{translate:-60px 0}to{translate:60px 0}');
      far(S, `<g style="animation:${roll} 3s ease-in-out infinite alternate">${row(14, -60, 84, (x, i) => dot(x, 20 + (i % 3) * 20, 70 + (i % 4) * 12, ['#4a0c1a', '#6a1022', '#380814'][i % 3]))}</g>`);
      strikes(S, [790, 150, 480, 640, 300, 860], '#ffe0e4', { at: 6, every: 13 });
      twister(S, { c: ['#e0304a', '#8a1024', '#ff8a9a'], debris: '#ffb0b8', x: 400, w: 0.8 });
      S.fall('droplet', 30, 8, 14, [0.4, 0.7], 0);
      chant(S, ['WE ARE', 'ST. JOHN’S'], { y: 42, size: 70, colors: ['#ff9aa8', '#fff'], step: 13 });
      S.confetti(['#ba0c2f', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
