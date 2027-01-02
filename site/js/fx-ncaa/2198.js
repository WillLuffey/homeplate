/* Eastern Kentucky's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, portico, up, gallop, horse, chant, far } = K;
  K.college('2198', {
    glow: '#660819', eyebrow: 'Big E', icon: 'horse', neon: ['#ffb0b0', 'horseshoe'],
    // The Keen Johnson Building's white steeple, and the Ravine's bandstand.
    town: ['#14060a', '#ffe0a8', () => hall(20, 270, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, win: 'a', fl: 2, n: 10, gap: [116, 194] }) + portico(118, 74, 498, { cols: 4, h: 26 }) + tower(136, 38, 410, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#f6f0e2', clk: 1, bel: 2, top: 'spire', th: 90 }) + P('M700 600Q820 520 980 560V600Z', '#1f4a2c') + R(780, 500, 120, 60, '#f6f0e2') + P('M766 502Q840 446 914 502Z', '#8d98ad'), false],
    scene(S) {
      // Bluegrass, white rails, and three Kentucky thoroughbreds who have been told to take their time and have not listened.
      S.wash('#861f41', 1.2);
      far(S, P('M-20 600V500Q200 440 460 490Q720 440 980 490V600Z', '#1f5a3a'));
      gallop(S, (k, i) => horse(k, [{ f: '#6a3418', fd: '#44200e', mane: '#15100c', hi: '#a05a30' }, { f: '#22222a', fd: '#101016', mane: '#08080c', hi: '#5a5a6a' }, { f: '#a8632e', fd: '#743f18', mane: '#f0dca8', blaze: '#fff' }][i]), { w: 340, y: 360, count: 3, gap: 290, t: 0.36, dust: '#a8c890' });
      up(S, row(9, 20, 120, (x) => R(x, 520, 14, 80, '#fff')) + R(-20, 534, 1000, 10, '#fff') + R(-20, 566, 1000, 10, '#fff'), true, 160);
      chant(S, ['GO', 'COLONELS!'], { y: 40, size: 84, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#660819', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
