/* Louisiana's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, tower, up, blaze, toss, smoke, line, dot, svg, chant } = K;
  K.college('309', {
    glow: '#ce181e', eyebrow: 'Geaux Cajuns', icon: 'hot-pepper', neon: ['#ffb08a', 'M110 170H210V430H110ZM390 170H490V430H390ZM210 180L240 200L270 180L300 200L330 180L360 200L390 180M210 420L240 400L270 420L300 400L330 420L360 400L390 420M240 200V400M300 200V400M360 200V400M270 180V420M330 180V420M140 220h40M140 260h40M140 300h40M140 340h40M140 380h40M420 220v1M460 220v1M420 280v1M460 280v1M420 340v1M460 340v1'],
    // St. John Cathedral's red and white brick, and Cypress Lake in the middle of campus.
    town: ['#1f0608', '#ffe0a8', () => {
      const o = { c: '#b0523a', d: '#843424', t: '#f6f0e2', r: '#4a5060' };
      return hall(20, 180, 500, { ...o, rt: 'gable', rh: 60, win: 'a', fl: 1, n: 5 }) + tower(60, 66, 360, { ...o, bel: 2, clk: 1, win: 'a', top: 'spire', th: 130, slits: 1 }) + [[700, 200], [770, 250], [850, 220], [920, 190]].map(([x, h]) => P(`M${x - 14} 600Q${x - 5} 560 ${x - 4} ${600 - h}H${x + 4}Q${x + 5} 560 ${x + 14} 600Z`, '#4a3a34') + P(`M${x - 60} ${640 - h}Q${x} ${560 - h} ${x + 60} ${640 - h}Q${x} ${620 - h} ${x - 60} ${640 - h}Z`, '#1f4a34') + row(6, x - 44, 17, (q) => line(`M${q} ${632 - h}v34`, '#7d9a80', 3))).join('');
    }, false],
    scene(S) {
      // A boil the size of a house: fire under it, cayenne over it, and crawfish going in whether they like it or not.
      S.wash('#ce181e', 1.3);
      const claw = (d) => `<g transform="translate(60 0) scale(${d} 1)">${P('M14 40Q34 30 36 14Q30 2 40 -10Q42 4 48 6Q52 -6 60 -4Q62 16 46 26Q38 42 20 50Z', '#e8331e')}${line('M14 66l26 -4M14 78l28 4M12 90l24 12', '#b81f10', 4)}</g>`;
      const craw = `${claw(1)}${claw(-1)}${P('M44 40Q60 24 76 40L80 86Q76 100 72 120L84 138Q60 150 36 138L48 120Q44 100 40 86Z', '#e8331e')}${row(4, 0, 1, (_, i) => line(`M44 ${88 + i * 11}Q60 ${94 + i * 11} 76 ${88 + i * 11}`, '#a01808', 3))}${dot(52, 38, 4, '#15171d')}${dot(68, 38, 4, '#15171d')}${line('M54 32Q40 0 20 -6M66 32Q80 0 100 -6', '#ff7a5a', 2.5)}`;
      toss(S, svg(craw, 120, 150), 120, 150, 11, { lo: 66, hi: 104, every: 5, peak: 60 });
      up(S, `${P('M300 410H660L640 560Q630 590 600 590H360Q330 590 320 560Z', '#5c667c')}${P('M600 410H660L640 560Q630 590 600 590H570Q600 500 600 410Z', '#3b4152')}${`<ellipse cx="480" cy="410" rx="190" ry="26" fill="#8d98ad"/><ellipse cx="480" cy="412" rx="172" ry="19" fill="#d8451e"/>`}${row(9, 330, 38, (x, i) => `<circle cx="${x}" cy="410" r="${9 + (i % 3) * 4}" fill="#ff9a4a" style="transform-origin:${x}px 414px;animation:${S.kf('0%{scale:0}70%{scale:1.2}100%{scale:0}')} ${0.5 + (i % 4) * 0.13}s linear infinite"/>`)}${line('M300 440q-34 20 -6 50M660 440q34 20 6 50', '#8d98ad', 10)}`, true, 280);
      blaze(S, 390, 130); blaze(S, 570, 130); blaze(S, 480, 110); smoke(S, ['#f0e0d8'], 12);
      S.rise('hot-pepper', 10, 20, 38);
      chant(S, ['GEAUX', 'CAJUNS!'], { y: 40, size: 84, colors: ['#ffb08a', '#fff'], step: 12 });
      S.confetti(['#ce181e', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
