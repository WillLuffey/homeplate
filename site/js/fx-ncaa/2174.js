/* Detroit Mercy's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, embers, strikes, forge, line, chant } = K;
  K.college('2174', {
    glow: '#8a0a2a', eyebrow: 'Gold rush in the Motor City', icon: 'automobile', neon: ['#a8c8ff', 'crown'],
    // Detroit Mercy's tall gothic clock tower on McNichols, and the Renaissance Center's round glass.
    town: ['#14060c', '#ffe0a8', () => hall(20, 230, 510, { c: '#c9b088', d: '#96784c', t: '#f0e4cc', r: '#a8523a', rt: 'hip', rh: 32, win: 'a', fl: 2, n: 8 }) + tower(100, 52, 340, { c: '#d8c09a', d: '#a88a5c', t: '#f0e4cc', r: '#a8523a', clk: 1, bel: 2, win: 'l', top: 'crown', th: 30 }) + [[760, 46, 420], [880, 46, 420]].map(([x, w, y]) => R(x, y, w, 600 - y, '#2f5a80') + row(6, y + 10, 28, (q) => line(`M${x} ${q}H${x + w}`, '#8fc0e0', 1.5))).join('') + R(812, 340, 62, 260, '#3f729c') + row(9, 352, 28, (q) => line(`M812 ${q}H874`, '#a8d8f4', 1.5)) + R(818, 328, 50, 12, '#a8d8f4'), false],
    scene(S) {
      // The forge under the river is still lit. Every blow sends another bolt up over the city that builds things.
      S.wash('#c0143a', 1.2);
      forge(S, { base: P('M380 600L400 540H560L580 600Z', '#2a2e38') + P('M350 500H610V516Q580 540 540 544H420Q380 540 350 516Z', '#4a5060') + P('M350 500H610V508H350Z', '#8a93a8'), cs: ['#ffd23f', '#ff8a3a', '#fff'], tool: `${P('M-10 90H170V104H-10Z', '#8a5a34')}${P('M110 50H190V144H110Z', '#c9ced8')}${P('M150 50H190V144H150Z', '#8a93a8')}` });
      embers(S, 480, 500, ['#ffd23f', '#ff5a3a', '#fff'], 24, 260);
      strikes(S, [330, 640], '#a8c8ff', { at: 20, every: 20 });
      chant(S, ['GO', 'TITANS!'], { y: 38, size: 92, colors: ['#a8c8ff', '#fff'], step: 12 });
      S.confetti(['#a5093e', '#002d72', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
