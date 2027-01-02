/* Cal Poly's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, peaks, palmRow, gallop, horse, orb, chant, far, text } = K;
  K.college('13', {
    glow: '#154734', eyebrow: 'Ride high', icon: 'horse', neon: ['#ffe08a', 'gearwheel'],
    // The concrete P on its hillside, Bishop Peak behind, and the clock tower by the library.
    town: ['#06180f', '#ffe0a8', () => P('M-20 600V500Q150 440 320 520L400 600Z', '#4a6a34') + text(150, 560, 80, '#f6f6f2', 'P') + tower(330, 34, 440, { c: '#c9bfa8', d: '#988f76', clk: 1, top: 'flat' }) + hall(740, 220, 510, { c: '#c9a080', d: '#9a7454', rt: 'flat', fl: 2, n: 8 }) + palmRow([[690, 170]]), false],
    scene(S) {
      // Wild horses off the Santa Lucias, green hills under them and the morning fog coming apart.
      far(S, peaks([[260, 400, 1.3], [560, 350, 1.1], [820, 410, 1.3]], '#3a5a3a', '#284428'));
      orb(S, 700, 420, 90, '#ffd28a'); S.wash('#f8e08e', 0.9);
      gallop(S, (k, i) => horse(k, [{ f: '#8a5a34', fd: '#5e3a1e', mane: '#15151c', hi: '#b88454' }, { f: '#3a2a22', fd: '#221712', mane: '#e8d8b0' }, { f: '#c9a070', fd: '#967044', mane: '#f6ecd8' }][i]), { w: 320, y: 394, count: 3, gap: 270, t: 0.42, dust: '#d8d0a0' });
      chant(S, ['GO', 'MUSTANGS!'], { y: 40, size: 82, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#154734', '#bd8b13', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
