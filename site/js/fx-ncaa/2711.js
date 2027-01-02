/* Western Michigan's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, portico, gallop, horse, chant } = K;
  K.college('2711', {
    glow: '#6c4023', eyebrow: 'Broncos on the run', icon: 'horse', neon: ['#ffd24d', 'guitarra'],
    // Heritage Hall, the old East Campus on its hill, columns and cupola looking down on Kalamazoo.
    town: ['#1a0e08', '#ffe0a8', () => P('M-20 600V530Q160 480 340 560L380 600Z', '#1f3a2a') + R(0, 0, 0, 0, '#000') + `<g transform="translate(0 -70)">${hall(40, 230, 480, { c: '#a04a32', t: '#f6f0e2', r: '#3b4152', rt: 'hip', rh: 24, fl: 2, n: 9, gap: [100, 210] })}${portico(104, 102, 470, { c: '#f6f0e2', d: '#8a3c28', cols: 6, h: 34 })}${tower(140, 30, 400, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', r: '#d8a82a', bel: 2, top: 'dome', th: 26 })}</g>` + P('M-20 600V570Q180 500 380 600Z', '#2a4a34') + hall(700, 250, 500, { rt: 'hip', fl: 3, n: 10 }), false],
    scene(S) {
      // A gold-maned bay and two more behind it, and a chord that hangs in the air.
      S.wash('#6c4023', 1.2); S.spots('#f1c500', 3);
      gallop(S, (k, i) => horse(k, [{ f: '#6c4023', fd: '#472813', mane: '#f1c500', hi: '#9a6438' }, { f: '#4a2a18', fd: '#2c170c', mane: '#f1c500' }, { f: '#8a5a34', fd: '#5e3a1e', mane: '#f1c500' }][i]), { w: 340, y: 380, count: 3, gap: 290, dust: '#f0d080', t: 0.42 });
      S.rise('musical-note', 8, 22, 40);
      chant(S, ['GO', 'BRONCOS!'], { y: 40, size: 84, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#6c4023', '#f1c500', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
