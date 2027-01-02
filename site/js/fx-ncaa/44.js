/* American University's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, portico, dome, swoop, chant } = K;
  K.college('44', {
    glow: '#8a0a1e', eyebrow: 'Clawed Z. Eagle', icon: 'cherry-blossom', neon: ['#8fb8ff', 'wings'],
    // The flame-topped Kay chapel on the quad, McKinley's columns, and the Capitol across town.
    town: ['#14060c', '#ffe0a8', () => hall(20, 220, 510, { c: '#e6e0d0', d: '#b4ae9c', t: '#fff', r: '#8d98ad', rt: 'flat', fl: 2, n: 8, gap: [90, 170] }) + portico(92, 76, 498, { c: '#fff', d: '#e6e0d0', cols: 4, h: 26 }) + R(210, 480, 90, 120, '#d8d0bc') + P('M240 480Q232 440 256 410Q282 440 272 480Z', '#e8b838') + hall(700, 260, 530, { c: '#f4f6fa', d: '#c9ced8', t: '#fff', rt: 'flat', fl: 1, n: 10 }) + dome(830, 510, 54, { c: '#f4f6fa', t: '#fff', drum: 48 }) + R(828, 400, 5, 24, '#c9ced8'), false],
    scene(S) {
      // Peak bloom lasts about four days. An eagle with this wingspan clears the trees in four seconds.
      S.wash('#c8102e', 1.2);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', tail: '#fff', tailHi: '#dfe6f0' }, { w: 600, y: 300 });
      S.fall('cherry-blossom', 20, 18, 36);
      chant(S, ['GO', 'EAGLES!'], { y: 38, size: 92, colors: ['#ff9aa8', '#8fb8ff'], step: 12 });
      S.confetti(['#c41130', '#004fa3', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
