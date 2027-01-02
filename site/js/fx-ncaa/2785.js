/* Union's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, hall, gallop, embers, horse, strikes, line, dot, chant } = K;
  K.college('2785', {
    glow: '#7a0a2a', eyebrow: 'Charged up', icon: 'high-voltage', neon: ['#ffb0c8', 'horseshoe'],
    // The Nott Memorial in Schenectady: sixteen sides, rings of arches and a slate and glass dome.
    town: ['#16060e', '#ffe0a8', () => P('M60 600V450H270V600Z', '#a8866a') + P('M210 450H270V600H210Z', '#7c6048') + row(6, 70, 33, (x) => arch(x, 500, 24, 100, LIT)) + R(52, 440, 226, 14, '#e6d8c0') + P('M90 440V390H240V440Z', '#b8967a') + row(8, 96, 18, (x) => arch(x, 400, 11, 34, LIT)) + R(84, 380, 162, 12, '#e6d8c0') + P('M92 380Q100 300 165 284Q230 300 238 380Z', '#5a5f6a') + P('M165 284Q230 300 238 380H196Q200 320 165 284Z', '#3f444e') + row(7, 108, 19, (x, i) => dot(x, 360 - (3 - Math.abs(i - 3)) * 5, 4, ['#ffd23f', '#ff6a5a', '#8fd0ff'][i % 3])) + R(155, 262, 20, 24, '#b8967a') + P('M151 262L165 240L179 262Z', '#5a5f6a') + hall(740, 230, 520, { c: '#d8ccb4', d: '#a89a80', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, win: 'a', fl: 2, n: 8 }), false],
    scene(S) {
      // General Electric started in this town. The horse picked up a little of the current.
      S.wash('#b0143a', 1.2);
      strikes(S, [330, 560, 880], '#ffc0dc', { at: 10, every: 14 });
      gallop(S, (k) => horse(k, { f: '#7a0a24', fd: '#40040f', hi: '#e0506a', mane: '#ffd0e0', blaze: '#fff', sock: '#ffd0e0' }) + line('M120 90L168 76L158 104L214 82L204 112L262 88', '#ffe6f0', 6), { w: 450, y: 322, t: 0.36, dust: '#ffb0c8' });
      embers(S, 480, 560, ['#ffd0e0', '#fff'], 20, 560);
      chant(S, ['GO', 'UNION!'], { y: 38, size: 96, colors: ['#ffb0c8', '#fff'], step: 12 });
      S.confetti(['#822433', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
