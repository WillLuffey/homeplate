/* Missouri's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, portico, dome, blaze, embers, chant } = K;
  K.college('142', {
    glow: '#f1b82d', eyebrow: 'M-I-Z ... Z-O-U', icon: 'tiger-face', neon: ['#ffd24d', 'M90 540H510M110 500H490M130 500V130M190 500V130M250 500V130M350 500V130M410 500V130M470 500V130M100 100H220M320 100H500M110 130H210M330 130H490'],
    // The Columns, all that fire left of Academic Hall, standing on Francis Quadrangle before Jesse Hall's dome.
    town: ['#1a1406', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#ece0c4', r: '#4a4550' };
      return hall(80, 800, 500, { ...o, fl: 2, n: 26, gap: [400, 560], rh: 24 }) + R(396, 470, 168, 130, o.c) + dome(480, 470, 62, { c: '#b9c0c8', t: o.t, drum: 44 }) + portico(420, 120, 500, { c: o.t, d: o.d, cols: 6, h: 26 })
        + [90, 210, 330, 600, 720, 840].map((x) => R(x - 3, 590, 46, 10, '#b8ab8c') + R(x + 1, 392, 38, 200, '#efe6cf') + R(x + 28, 392, 11, 200, '#c9bd9c') + [8, 15, 22].map((a) => R(x + a, 400, 2, 184, '#cfc3a4')).join('') + P(`M${x - 6} 392Q${x - 12} 372 ${x + 4} 372H${x + 36}Q${x + 52} 372 ${x + 46} 392Z`, '#efe6cf') + R(x - 8, 364, 56, 9, '#ded2b2')).join('');
    }, false],
    scene(S) {
      // The Columns catch fire light by turns while two sides of the ground call across to each other.
      S.spots('#f1b82d'); S.wash('#f1b82d', 1.4);
      blaze(S, 180, 90); blaze(S, 780, 90); embers(S, 480, 560, ['#f1b82d', '#fff'], 20, 400);
      chant(S, ['M', 'I', 'Z'], { y: 30, size: 104, colors: ['#ffd24d'], at: 4, step: 6, gap: 46 });
      chant(S, ['Z', 'O', 'U'], { y: 452, size: 120, colors: ['#fff'], at: 26, step: 6, gap: 46 });
      S.confetti(['#f1b82d', '#111', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
