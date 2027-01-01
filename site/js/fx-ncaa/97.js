/* Louisville's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, portico, dome, drift, swoop, line, chant, flock } = K;
  K.college('97', {
    glow: '#c9001f', eyebrow: 'Ls up', icon: 'cardinal', neon: ['#ff7a86', 'horseshoe'],
    // Grawemeyer Hall, after Jefferson's Rotunda, and the twin spires down at Churchill Downs.
    town: ['#1f0509', '#ffe0a8', () => hall(20, 250, 500, { c: '#a5502f', t: '#f6f0e2', r: '#3b4152', rt: 'flat', fl: 2, n: 9, gap: [90, 200] }) + portico(92, 106, 490, { c: '#f6f0e2', d: '#8a3c28', cols: 6, h: 34 }) + dome(145, 470, 52, { c: '#c9ced8', t: '#f6f0e2', drum: 26 }) + R(660, 510, 300, 90, '#e9eef5') + P('M652 512L690 478H930L968 512Z', '#4a5060') + [730, 840].map((x) => R(x, 430, 44, 60, '#e9eef5') + row(3, x + 5, 13, (a) => arch(a, 440, 9, 40, '#3a4560')) + P(`M${x - 5} 432L${x + 22} 320L${x + 49} 432Z`, '#4a5060') + line(`M${x + 22} 320V298`, '#e8b838', 3)).join('') + row(11, 672, 26, (x) => R(x, 524, 14, 60, '#33415e', 'opacity=".5"')), false],
    scene(S) {
      // A cardinal in full crest drops in, then the whole flock goes over.
      S.wash('#c9001f', 1.2);
      swoop(S, { fe: '#c8102e', ed: '#5a0610', tip: '#5a0610', c1: '#e0303f', c2: '#a80a20', arm: '#c8102e', armHi: '#ff6a72', bars: 0, tail: '#c8102e', tailHi: '#ff6a72', band: '#7a0614', chest: '#e0303f', side: '#a80a20', streak: '#a80a20', hd: '#e0303f', hdEdge: '#15151a', brow: '#ff6a72', bib: '#15151a', beak: '#ff8a1f', cere: '#ff8a1f', leg: '#a80a20', foot: '#8a5a3a', crest: '#e0303f', iris: '#5a2a1a' }, { w: 500 });
      K.flock(S, '#c8102e', '#e0303f', 12, { y: 90, spread: 380 });
      drift(S, P('M15 0Q34 30 15 76Q-4 30 15 0Z', '#e0303f') + line('M15 8V90', '#5a0610', 2), 30, 90, 14, { lo: 12, hi: 20 });
      chant(S, ['GO', 'CARDS!'], { y: 38, size: 88, colors: ['#fff', '#ff7a86'], step: 12 });
      S.confetti(['#c9001f', '#111', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
