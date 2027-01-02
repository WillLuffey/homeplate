/* Auburn's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, portico, drift, swoop, toss, streamer, rollOf, chant } = K;
  K.college('2', {
    glow: '#f26522', eyebrow: 'War Eagle!', icon: 'eagle', neon: ['#ff9a4d', 'oak'],
    // Samford Hall with its clock tower and louvred cupola, and the two oaks at Toomer's Corner.
    town: ['#0a1226', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f0e2c6', r: '#3b4152' };
      return hall(640, 300, 486, { ...o, win: 'a', fl: 2, rh: 34, dorm: 4 }) + tower(758, 58, 310, { ...o, clk: 1, bel: 2, top: 'lantern', th: 70, slits: 1 }) + portico(742, 90, 540, { c: '#f0e2c6', d: '#7c371f', cols: 4, h: 20 })
        + [70, 250].map((x, i) => P(`M${x - 14} 600Q${x - 4} 540 ${x - 8} 490L${x - 46} 440L${x - 4} 470L${x + 2} 420L${x + 10} 470L${x + 50} 446L${x + 10} 500Q${x + 6} 550 ${x + 18} 600Z`, '#4a3324') + `<g fill="#1f4a33">${[[-60, 430, 40], [-20, 390, 50], [34, 400, 46], [66, 440, 36], [0, 430, 48]].map(([a, b, r]) => `<circle cx="${x + a}" cy="${b + i * 14}" r="${r}"/>`).join('')}</g>`).join('');
    }, false],
    scene(S) {
      // The eagle's flight round the stadium, then everyone rolls Toomer's Corner.
      S.wash('#f26522', 1.6);
      swoop(S, { hd: '#c98a3c', hdEdge: '#5a3212', brow: '#e8b060', bib: '#b8742c', fe: '#7a4a24', ed: '#2e1a0c', tip: '#24140a', c1: '#8a5a2c', c2: '#a8713a', arm: '#5e3818', armHi: '#a8713a', bars: 2, tail: '#5e3818', tailHi: '#a8713a', band: '#24140a', chest: '#6b421e', side: '#4a2c12', streak: '#a8713a', beak: '#2a2e38' }, { from: -1 });
      toss(S, rollOf('#fff', '#c9ced8'), 60, 220, 22, { lo: 34, hi: 58, every: 3 });
      drift(S, streamer('#f4f6fa'), 24, 210, 14, { lo: 14, hi: 22, tilt: 24 });
      chant(S, ['WAR', 'EAGLE!'], { y: 38, size: 88, colors: ['#ff9a4d', '#fff'], step: 12 });
    },
  });
})(window.HP.fxKit);
