/* Western Illinois's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { hall, tower, portico, loom, bulldog, strikes, guns, chant } = K;
  K.college('2710', {
    glow: '#4a1a7a', eyebrow: 'Leathernecks', icon: 'military-medal', neon: ['#ffe08a', 'anchor'],
    // Sherman Hall's long brick front in Macomb, and the courthouse on the square.
    town: ['#0c0620', '#ffe0a8', () => hall(20, 290, 500, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 34, win: 'a', fl: 3, n: 11, gap: [118, 212] }) + portico(120, 90, 486, { cols: 4, h: 32 }) + tower(792, 52, 390, { c: '#b8745a', d: '#8a4a34', t: '#e6dcc4', r: '#4a5060', clk: 1, bel: 2, win: 'a', top: 'pyr', th: 80 }) + hall(740, 220, 500, { c: '#b8745a', d: '#8a4a34', t: '#e6dcc4', r: '#4a5060', rt: 'mansard', rh: 34, win: 'a', fl: 2, n: 8, gap: [786, 850] }), false],
    scene(S) {
      // Named with the Marines' blessing, guarded by the Marines' kind of dog, announced by the Marines' kind of noise.
      S.wash('#6a2ab8', 1.2);
      loom(S, (a) => bulldog(a, { f: '#f4ead8', fd: '#cbb898', p: '#8a5a34', collar: '#663399', stud: '#ffcc00' }), { scale: 0.45, hinge: 480 });
      guns(S, { c: '#3a3a4a', d: '#1c1c28', w: '#c8a02a', xs: [40, 690] });
      strikes(S, [110, 850], '#ffe08a', { at: 26, every: 28 });
      chant(S, ['GO', 'NECKS!'], { y: 38, size: 94, colors: ['#ffe08a', '#d8b8ff'], step: 12 });
      S.confetti(['#663399', '#ffcc00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
