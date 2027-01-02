/* Campbell's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { camel, P, hall, tower, portico, pines, gallop, orb, chant, far } = K;
  K.college('2097', {
    glow: '#c45a10', eyebrow: 'Roll humps', icon: 'cactus', neon: ['#ffc08a', 'sunrise'],
    // D. Rich Hall's white columns and cupola at Buies Creek, in tall Carolina pines.
    town: ['#140a04', '#ffe0a8', () => hall(20, 260, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [106, 196] }) + portico(108, 86, 474, { cols: 4, h: 32 }) + tower(133, 36, 400, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#4a5060', clk: 1, bel: 2, top: 'spire', th: 54 }) + pines([[700, 230], [740, 270], [790, 240], [930, 250]], '#16352a') + hall(800, 110, 520, { c: '#a8523a', t: '#fff', rt: 'flat', fl: 2, n: 4 }), false],
    scene(S) {
      // Nobody can say for sure how camels came to Buies Creek. They brought the sand with them.
      orb(S, 480, 420, 140, '#ffa04a', { rays: true }); S.wash('#ea7125', 1.3);
      far(S, P('M-20 600V540Q160 480 340 540T700 530T980 520V600Z', '#a8642a') + P('M-20 600V566Q240 520 480 568T980 556V600Z', '#c98440'));
      gallop(S, (k, i) => camel(k, i ? { f: '#b07c44', fd: '#74481f', hi: '#dcb078' } : {}), { w: 390, y: 350, count: 2, gap: 430, t: 0.62, dust: '#e8c08a' });
      chant(S, ['ROLL', 'HUMPS!'], { y: 38, size: 92, colors: ['#ffc08a', '#fff'], step: 12 });
      S.confetti(['#ea7125', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
