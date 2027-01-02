/* Florida A&M's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { rattler, P, trees, hall, tower, portico, chant, burst } = K;
  K.college('50', {
    glow: '#c45a10', eyebrow: 'Strike, strike, and strike again', icon: 'snake', neon: ['#ffb070', 'drumkit'],
    // Lee Hall on the highest of seven hills in Tallahassee, its columns and white cupola.
    town: ['#140a04', '#ffe0a8', (S) => P('M-20 600V560Q150 510 340 570L380 600Z', '#1c4a2e') + hall(30, 260, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [112, 208] }) + portico(114, 92, 470, { cols: 6, h: 34 }) + tower(142, 36, 400, { c: '#fff', d: '#cfc8b4', t: '#fff', r: '#2f6b45', clk: 1, bel: 2, top: 'dome', th: 34 }) + hall(740, 220, 510, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 26, fl: 2, n: 8 }) + trees(S, [[700, 54]], '#1c4a2e'), false],
    scene(S) {
      // First you hear the rattle. Then, as promised, it happens three times.
      S.wash('#f47a20', 1.1);
      rattler(S, { f: '#e07a1f', fd: '#0f5a34', belly: '#ffe6bf', eye: '#ffe14d' });
      [20, 42, 64].forEach((a) => burst(S, 700, 400, ['#ff8a1f', '#5dffa0', '#fff'], a, 12, 170));
      chant(S, ['STRIKE!', 'STRIKE!', 'STRIKE!'], { y: 46, size: 58, gap: 26, colors: ['#ffb070', '#fff', '#8fe0b0'], at: 16, step: 22 });
      S.confetti(['#ee7624', '#008344', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
