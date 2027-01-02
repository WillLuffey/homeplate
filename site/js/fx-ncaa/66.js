/* Iowa State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { trees, hall, tower, portico, dome, twister, strikes, chant } = K;
  K.college('66', {
    glow: '#c8102e', eyebrow: 'Cyclone warning', icon: 'tornado', neon: ['#ffd24d', 'M170 540Q60 420 170 330Q300 260 270 160Q250 90 320 60Q390 50 400 120L470 140L400 160Q390 250 330 310Q480 300 560 400Q540 540 380 540ZM360 100v1M230 430Q330 480 470 420M30 580q67 -40 135 0t135 0t135 0t135 0'],
    // The Campanile on central campus, and Beardshear Hall's dome.
    town: ['#1f0a08', '#ffe0a8', (S) => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d8b8', r: '#a8482f' };
      return tower(60, 58, 260, { ...o, clk: 1, bel: 2, bh: 60, top: 'pyr', th: 84, slits: 3 }) + trees(S, [[30, 34], [160, 40]], '#1c3a2c') + hall(690, 260, 500, { c: '#d8ccb2', t: '#ece2ca', r: '#8d98ad', rt: 'flat', fl: 2, n: 11, gap: [770, 870] }) + portico(772, 96, 490, { c: '#ece2ca', d: '#b0a386', cols: 6, h: 24 }) + dome(820, 470, 42, { c: '#b8a06a', t: '#ece2ca', drum: 24 });
    }, false],
    scene(S) {
      // A funnel in cardinal and gold comes in off the prairie and will not leave.
      S.wash('#c8102e', 0.9);
      twister(S, { c: ['#9a1b2f', '#6a0f1f', '#ffc72a'], debris: '#ffc72a', w: 1.1 });
      strikes(S, [140, 830], '#ffe9a0', { at: 18, every: 34 });
      chant(S, ['CYCLONE', 'POWER!'], { y: 40, size: 72, colors: ['#ffd24d', '#fff'], step: 14 });
      S.confetti(['#c8102e', '#ffc72a'], 20);
    },
  });
})(window.HP.fxKit);
