/* Marquette's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, tower, swing, swoop, W, H, line, dot, chant } = K;
  K.college('269', {
    glow: '#003366', eyebrow: 'Ring out ahoya', icon: 'eagle', neon: ['#ffe08a', 'ship'],
    // Gesu Church's uneven spires, Marquette Hall's bell tower, and the Art Museum's wings on the lake.
    town: ['#061426', '#ffe0a8', (S) => {
      const o = { c: '#a8a294', d: '#75705f', t: '#c9c2b0', r: '#4a5a5a' };
      return hall(20, 130, 500, { ...o, rt: 'gable', rh: 50, win: 'l', fl: 1, n: 4 }) + tower(20, 42, 380, { ...o, bel: 2, win: 'l', top: 'spire', th: 130 }) + tower(112, 40, 410, { ...o, bel: 2, win: 'l', top: 'spire', th: 90 }) + hall(170, 110, 510, { c: '#c0ae8c', rt: 'flat', fl: 3, n: 4 }) + tower(206, 36, 420, { c: '#c0ae8c', d: '#8a7a5c', bel: 2, top: 'crown' }) + `<g style="transform-origin:810px 540px;animation:${S.kf('0%,100%{scale:1 .5}50%{scale:1 1}')} 6s ease-in-out infinite">${row(12, 0, 1, (_, i) => line(`M810 540L${810 - 150 + i * 4} ${392 + i * 9}M810 540L${810 + 150 - i * 4} ${392 + i * 9}`, '#f6f8fb', 4))}</g>` + P('M640 600Q810 520 980 600Z', '#e9eef5');
    }, false],
    scene(S) {
      // Golden wings off Lake Michigan, and every bell on Wisconsin Avenue answering.
      S.wash('#ffcc00', 0.9);
      swoop(S, { fe: '#ffd76a', ed: '#8a5a0a', tip: '#3a2a08', c1: '#e0a82a', c2: '#a87414', arm: '#6e4a10', armHi: '#e0a82a', tail: '#e0a82a', tailHi: '#ffe08a', chest: '#a87414', side: '#6e4a10', streak: '#ffd76a', hd: '#fff3cf', hdEdge: '#d8b04a', brow: '#c99a3a', bib: '#fff3cf', iris: '#f0a81e' }, { w: 540, from: -1 });
      [120, 300, 660, 840].forEach((x, i) => S.svg(`<g style="transform-origin:${x}px 10px;animation:${swing(S, 24, 1 + (i % 2) * 0.2)}">${P(`M${x - 8} 10H${x + 8}Q${x + 14} 40 ${x + 30} 66H${x - 30}Q${x - 14} 40 ${x - 8} 10Z`, '#e8b838')}${dot(x, 72, 9, '#8a6418')}</g>`, 0, 0, W, H, '', true));
      chant(S, ['WE ARE', 'MARQUETTE'], { y: 92, size: 58, colors: ['#ffe08a', '#fff'], step: 13 });
      S.confetti(['#003366', '#ffcc00', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
