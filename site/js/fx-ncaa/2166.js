/* Davidson's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, cat, hall, portico, dome, pass, loom, line, svg, chant } = K;
  K.college('2166', {
    glow: '#8a0a1e', eyebrow: 'Cake Race', icon: 'birthday-cake', neon: ['#ffb0b0', 'horn'],
    // Chambers Hall, its great portico and low dome.
    town: ['#1a0608', '#ffe0a8', (S) => hall(10, 290, 500, { c: '#a04a32', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 26, fl: 2, n: 11, gap: [96, 214] }) + portico(100, 110, 484, { cols: 6, h: 34 }) + dome(155, 440, 40, { c: '#8d98ad', t: '#f6f0e2', drum: 22 }) + trees(S, [[690, 70], [770, 84], [860, 76], [940, 80]], '#1c3a2a'), false],
    scene(S) {
      // Since 1930 the freshmen have run for cake. The wildcat has been watching the dessert table.
      S.wash('#d01030', 1.2);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#15151c', '#2a2a34', '#3a3a48'], ear: '#15151c', br: '#30303c', sh: '#0c0c12', ch: '#5a5a6a', tuft: '#c8102e', lidc: '#2a2a34', k: '#060608', iris: ['#fff', '#ff4a5a', '#8a0a1e'], nose: '#8a3a44', mz: '#6a6a7c', chin: '#6a6a7c' }), { scale: 0.48 });
      const cake = (c) => `${P('M6 60H114V104Q60 120 6 104Z', '#f3e0c0')}${P('M6 74H114V86H6Z', c)}<ellipse cx="60" cy="60" rx="54" ry="15" fill="#fff"/>${row(5, 24, 18, (x) => R(x - 3, 30, 6, 26, c) + P(`M${x} 14Q${x + 7} 24 ${x} 30Q${x - 7} 24 ${x} 14Z`, '#ffd23f'))}`;
      [0, 1, 2, 3].forEach((i) => pass(S, svg(cake(['#c8102e', '#e8a31e', '#e86a9a', '#5a2a1a'][i]) + row(2, 42, 36, (x) => line(`M${x} 112L${x + 8} 132H${x + 20}`, '#15151c', 6)), 120, 136), 130, 147, 452, { from: 4 + i * 11, to: 52 + i * 11, hop: 0.3, bob: 26 }));
      chant(S, ['GO', '’CATS!'], { y: 38, size: 92, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#c8102e', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
