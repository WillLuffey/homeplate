/* Saint Anselm's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, swoop, orb, line, chant } = K;
  K.college('2830', {
    glow: '#0a2a7a', eyebrow: 'Hilltop hawks', icon: 'church', neon: ['#a8c8ff', 'candle'],
    // Alumni Hall's red brick and its white bell cupola above Goffstown, and the Abbey Church.
    town: ['#051028', '#ffe0a8', () => hall(20, 290, 490, { c: '#a8523a', t: '#f0e8d8', r: '#4a5060', rt: 'mansard', rh: 42, win: 'a', fl: 3, n: 11, gap: [134, 196] }) + tower(140, 50, 410, { c: '#a8523a', d: '#7c3826', t: '#f0e8d8', r: '#4a5060', win: 'a', top: 'flat' }) + tower(148, 34, 350, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, top: 'dome', th: 30 }) + line('M165 300V272M156 282H174', '#ffe08a', 4) + P('M770 600V510L860 440L950 510V600Z', '#b8644a') + P('M834 600V530Q834 494 860 484Q886 494 886 530V600Z', '#8fb0e8') + line('M860 484V600M834 540H886', '#f0e8d8', 4) + line('M860 440V404M846 416H874', '#ffe08a', 5), false],
    scene(S) {
      // The monks keep the candles. The hawk keeps the hill. Every four years the candidates turn up and get stared at by both.
      S.wash('#1a4ac8', 1.2);
      orb(S, 480, 420, 110, '#dfe9ff', { halo: 0.45 });
      swoop(S, { c1: '#5a8af0', c2: '#1a3a9a', fe: '#2a5ac8', ed: '#06164a', tip: '#030c2c', arm: '#102a7a', armHi: '#c9ddff', hd: '#0a2268', hdEdge: '#04103a', brow: '#8ab0ff', tail: '#fff', tailHi: '#e8f0ff', band: '#102a7a' }, { w: 620, y: 276 });
      S.rise('candle', 9, 22, 38);
      chant(S, ['GO', 'HAWKS!'], { y: 38, size: 96, colors: ['#a8c8ff', '#fff'], step: 12 });
      S.confetti(['#003087', '#c9ced8', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
