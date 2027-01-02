/* Morehead State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, n, hall, tower, swoop, orb, line, dot, chant, far } = K;
  K.college('2413', {
    glow: '#0a3a8a', eyebrow: 'Eagles, do you copy', icon: 'satellite', neon: ['#ffe08a', 'planet'],
    // Morehead's big white tracking dish on the ridge, talking to spacecraft past the moon, above the quad's brick halls.
    town: ['#051230', '#ffe0a8', () => hall(20, 240, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, win: 'a', fl: 3, n: 9 }) + tower(118, 44, 420, { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#4a5060', win: 'l', clk: 1, top: 'pyr', th: 40 }) + P('M640 600Q740 510 860 520T980 560V600Z', '#1c3a2a') + P('M816 530L836 440H864L884 530Z', '#dfe6f2') + `<g transform="rotate(-32 850 420)">${P('M750 400Q850 500 950 400Z', '#f4f6fa')}<ellipse cx="850" cy="400" rx="100" ry="18" fill="#c9d2e2"/>${line('M780 404L850 320L920 404', '#8a93a8', 4)}${dot(850, 318, 8, '#ffd23f')}</g>`, false],
    scene(S) {
      // The dish on the hill really does talk to spacecraft. Tonight something with feathers answers.
      S.wash('#1a5ac8', 1.3);
      const ping = S.kf('0%{scale:.2;opacity:0}15%{opacity:.9}100%{scale:1.7;opacity:0}');
      far(S, `<g>${row(5, 0, 1, (_, i) => `<circle cx="800" cy="330" r="240" fill="none" stroke="${i % 2 ? '#ffe08a' : '#8fc4ff'}" stroke-width="8" style="transform-origin:800px 330px;animation:${ping} 3s linear -${n(i * 0.6)}s infinite"/>`)}</g>`);
      orb(S, 480, 420, 120, '#dfe9ff', { halo: 0.4 });
      swoop(S, { hd: '#fff', hdEdge: '#c9d6e8', brow: '#fff', c1: '#2a6ad0', c2: '#0a3a9a', fe: '#1a4ab0', ed: '#041a4c', tip: '#020e30', arm: '#0a2a7a', armHi: '#ffd23f', tail: '#ffd23f', tailHi: '#fff0a0', band: '#0a2a7a' }, { w: 580, y: 284 });
      chant(S, ['GO', 'EAGLES!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#005eb8', '#ffcf00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
