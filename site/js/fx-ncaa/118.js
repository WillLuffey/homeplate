/* Johns Hopkins's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, portico, drift, swoop, chant } = K;
  K.college('118', {
    glow: '#0a3a8a', eyebrow: 'Blue Jays over Homewood', icon: 'microscope', neon: ['#a8d8ff', 'M300 540V300M300 420Q200 400 180 300Q290 300 300 420M300 360Q400 340 420 240Q310 240 300 360M300 300Q240 220 300 120Q360 220 300 300'],
    // Gilman Hall's white clock cupola over the Homewood quad in Baltimore.
    town: ['#051230', '#ffe0a8', () => hall(20, 290, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 11, gap: [110, 220] }) + portico(112, 106, 476, { cols: 4, h: 36 }) + tower(142, 46, 390, { c: '#fff', d: '#cfd6e2', t: '#fff', clk: 1, top: 'flat' }) + tower(149, 32, 340, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', bel: 2, top: 'dome', th: 30 }) + hall(740, 230, 520, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 8, gap: [820, 890] }) + portico(820, 70, 506, { cols: 4, h: 28 }), false],
    scene(S) {
      // The blue jay is small, loud, and unimpressed by everything. They picked well.
      S.wash('#1a6ad0', 1.3);
      [[120, 0], [840, 1]].forEach(([x, i]) => S.fireworks([[x, 110, i ? '#fff' : '#68ace5', i * 0.7]]));
      drift(S, K.feather(15, 2, 90, 44, 9, '#68ace5', '#1a3a8a', 4, ''), 30, 52, 12, { lo: 16, hi: 26 });
      swoop(S, { hd: '#4a9ae0', hdEdge: '#0a2a6a', brow: '#a8dcff', c1: '#8ad0ff', c2: '#2a6ad0', fe: '#3a8ae0', ed: '#0a1c4a', tip: '#fff', arm: '#1a4ab0', armHi: '#dff2ff', tail: '#3a8ae0', tailHi: '#a8dcff', band: '#0a1c4a', chest: '#eef4fa', side: '#8aa8c8', streak: '#5a7aa8', bib: '#0c1424' }, { w: 600, y: 278 });
      chant(S, ['GO', 'HOP!'], { y: 38, size: 104, colors: ['#a8d8ff', '#fff'], step: 12 });
      S.confetti(['#002d72', '#68ace5', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
