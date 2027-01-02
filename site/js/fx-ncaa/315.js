/* Niagara's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, n, hall, tower, swoop, W, H, chant, far } = K;
  K.college('315', {
    glow: '#4a1a7a', eyebrow: 'Over the Falls', icon: 'umbrella-with-rain-drops', neon: ['#d8b8ff', 'wings'],
    // Clet Hall's grey stone and green roof on Monteagle Ridge, above the Niagara gorge.
    town: ['#0c0618', '#ffe0a8', () => {
      const o = { c: '#8f8a80', d: '#625e56', t: '#d8d0bc', r: '#5f9a8c' };
      return hall(10, 210, 490, { ...o, rt: 'mansard', rh: 40, win: 'a', fl: 3, n: 7 }) + tower(92, 46, 380, { ...o, bel: 2, win: 'a', top: 'pyr', th: 50 }) + hall(790, 190, 500, { ...o, rt: 'hip', rh: 30, win: 'a', fl: 2, n: 6 });
    }, false],
    scene(S) {
      // Six hundred thousand gallons a second, lit purple, and something with a seven-foot wingspan flying up it.
      S.wash('#6a2ac0', 1.2);
      const pour = S.kf('from{stroke-dashoffset:0}to{stroke-dashoffset:-120}'), mist = S.kf('0%{scale:.5;opacity:0;translate:0 0}40%{opacity:.7}100%{scale:1.8;opacity:0;translate:0 -90px}');
      far(S, `${P('M210 600V420Q480 330 750 420V600Z', '#5a3a9a')}${P('M210 420Q480 330 750 420L740 436Q480 350 220 436Z', '#e8dcff')}${row(34, 222, 15.6, (x, i) => { const y = 420 - 88 * (1 - ((x - 480) / 270) ** 2) * 0.5; return `<path d="M${n(x)} ${n(y)}V604" stroke="${['#b08aff', '#fff', '#8a5ae0', '#d8c0ff'][i % 4]}" stroke-width="${5 + (i % 3) * 3}" stroke-dasharray="${40 + (i % 5) * 14} ${20 + (i % 3) * 10}" opacity=".8" style="animation:${pour} ${n(0.5 + (i % 4) * 0.08)}s linear infinite"/>`; })}`);
      S.svg(row(12, 200, 50, (x, i) => `<circle cx="${x}" cy="586" r="${34 + (i % 3) * 12}" fill="#eee4ff" style="transform-origin:${x}px 590px;animation:${mist} ${n(1.6 + (i % 4) * 0.3)}s ease-out -${n(i * 0.37)}s infinite"/>`), 0, 0, W, H, '', true);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#8a5ad0', c2: '#5a2f9a', fe: '#6a3ab0', ed: '#2a1052', tip: '#1c083a', arm: '#4a2288', armHi: '#d8c0ff', tail: '#fff', tailHi: '#e8dcff', band: '#4a2288' }, { w: 560, y: 296 });
      chant(S, ['GO', 'PURPLE', 'EAGLES!'], { y: 44, size: 74, colors: ['#d8b8ff', '#fff'], step: 10 });
      S.confetti(['#582c83', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
