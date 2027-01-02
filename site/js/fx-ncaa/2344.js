/* Longwood's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, portico, dome, gallop, horse, W, H, LOOP, chant } = K;
  K.college('2344', {
    glow: '#0a2a7a', eyebrow: 'Lancers, charge', icon: 'racing-car', neon: ['#a8c8ff', 'shield'],
    // The Rotunda's green-grey dome and white columns on High Street in Farmville.
    town: ['#051028', '#ffe0a8', () => hall(20, 340, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 26, fl: 3, n: 13, gap: [126, 250] }) + portico(126, 124, 470, { cols: 6, h: 40 }) + R(146, 400, 84, 34, '#fff') + dome(188, 402, 44, { c: '#9aa6b8', t: '#fff', drum: 22 }) + hall(760, 210, 520, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'gable', rh: 46, win: 'a', fl: 1, n: 7 }), false],
    scene(S) {
      // Two lances drop level across the whole field. Somewhere behind them, hooves.
      S.wash('#1a4ac0', 1.2);
      gallop(S, (k) => horse(k, { f: '#3a4050', fd: '#1c2230', hi: '#7a86a0', mane: '#0a1020', blaze: '#fff', sock: '#fff' }) + P('M140 74Q200 60 264 70L278 150Q200 172 132 152Z', '#1a4ac0') + P('M132 152Q200 172 278 150L280 162Q200 186 130 164Z', '#fff') + P('M170 92L236 88L242 134L208 156L168 138Z', '#fff') + P('M202 92L210 92L212 150L204 150ZM170 110L238 106L239 114L169 118Z', '#1a4ac0'), { w: 420, y: 330, t: 0.42, dust: '#a8c0f0' });
      const level = S.kf('0%,10%{rotate:-90deg;opacity:0}14%{opacity:1}26%,84%{rotate:0deg;opacity:1}96%,100%{rotate:-90deg;opacity:0}');
      const lance = (i) => P('M0 20L420 24V32L0 38Z', i ? '#1a4ac0' : '#fff') + row(5, 30, 70, (x) => P(`M${x} 20L${x + 24} 21L${x + 44} 37L${x + 20} 38Z`, i ? '#fff' : '#1a4ac0')) + P('M70 4Q96 28 70 54Q84 28 70 4Z', '#c9ced8') + P('M420 16L470 28L420 40Z', '#dfe6f2');
      [0, 1].forEach((i) => S.svg(`<g transform="${i ? 'translate(960 0) scale(-1 1)' : ''}"><g style="transform-origin:0px 545px;animation:${level} ${LOOP}s cubic-bezier(.4,1.4,.5,1) infinite"><g transform="translate(-20 ${530 - i * 34}) scale(.8)">${lance(i)}</g></g></g>`, 0, 0, W, H, '', false));
      chant(S, ['GO', 'WOOD!'], { y: 38, size: 96, colors: ['#a8c8ff', '#fff'], step: 12 });
      S.confetti(['#041e42', '#9ea2a2', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
