/* North Alabama's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, arch, cat, hall, tower, loom, chant } = K;
  K.college('2453', {
    glow: '#46166b', eyebrow: 'Leo and Una', icon: 'lion', neon: ['#ffd87a', 'note'],
    // Bibb Graves Hall at the head of the fountain, in the town where the blues got written down.
    town: ['#0e0618', '#ffe0a8', () => hall(20, 250, 500, { c: '#a8523a', t: '#f6f0e2', r: '#a8482f', rt: 'hip', rh: 30, win: 'a', fl: 2, n: 9, gap: [100, 190] }) + tower(104, 24, 420, { c: '#a8523a', d: '#7c3826', bel: 2, top: 'flat' }) + tower(164, 24, 420, { c: '#a8523a', d: '#7c3826', bel: 2, top: 'flat' }) + P('M128 430H164V600H128Z', '#a8523a') + arch(130, 530, 32, 70, '#2a2420') + hall(760, 200, 510, { c: '#a8523a', rt: 'hip', fl: 2, n: 7, t: '#f6f0e2' }), false],
    scene(S) {
      // For years two real lions lived in the middle of this campus. They are still in charge.
      S.wash('#6a2a9a', 1.3);
      const coat = { st: '', f: ['#8a6234', '#c8954e', '#e8c088'], ear: '#8a6234', br: '#d0a05c', sh: '#8a6234', ch: '#fff6e2', lidc: '#c8954e' };
      loom(S, (a) => cat(a, { ...coat, iris: ['#fff6c0', '#dba520', '#8a5a0a'], mane: '#7a3a16', maneD: '#4a200c' }), { scale: 0.34, x: 200, y: 398 });
      loom(S, (a) => cat(a, { ...coat, f: ['#8a6234', '#c8954f', '#e8c088'], iris: ['#fff6c0', '#dba521', '#8a5a0a'] }), { scale: 0.3, x: 462, y: 424, roar: false });
      S.rise('musical-note', 10, 22, 42);
      chant(S, ['ROAR', 'LIONS!'], { y: 38, size: 90, colors: ['#ffd87a', '#fff'], step: 12 });
      S.confetti(['#46166b', '#dba520', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
