/* Xavier's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, dot, act, svg, chant, burst } = K;
  K.college('2752', {
    glow: '#0c2340', eyebrow: 'All for one', icon: 'crossed-swords', neon: ['#b8d0f0', 'feather'],
    // Hinkle Hall and Schmidt Hall's towers on Academic Mall, above the Ohio's blue bridge.
    town: ['#061020', '#ffe0a8', () => {
      const o = { c: '#b89a74', d: '#85694a', t: '#e6d8b8', r: '#7a3a2a' };
      return hall(20, 240, 500, { ...o, rt: 'hip', rh: 34, win: 'a', fl: 3, n: 9 }) + tower(60, 46, 400, { ...o, bel: 2, win: 'a', top: 'battle' }) + tower(180, 46, 400, { ...o, bel: 2, win: 'a', top: 'battle' }) + K.suspension(680, 980, 410, 550, '#4a86d0');
    }, false],
    scene(S) {
      // Three rapiers come up, cross at the points and hold.
      S.wash('#3a5a9a', 1.3);
      const rapier = `${P('M44 330H60L55 24L52 0L49 24Z', '#e9eef5')}${P('M52 0L60 330H52Z', '#a8b4c8')}<path d="M10 340Q52 300 94 340Q84 372 52 372Q20 372 10 340Z" fill="none" stroke="#e8b838" stroke-width="7"/>${R(4, 326, 96, 9, '#e8b838')}${R(46, 336, 12, 66, '#0c2340')}${dot(52, 408, 11, '#e8b838')}`;
      [[36, 318, 0], [-36, 572, 5], [0, 446, 10]].forEach(([r, x, d]) => act(S, svg(rapier, 104, 420), 68, 275, [[0, x - r * 14, 760, r], [5 + d, x - r * 14, 760, r], [17 + d, x - r, 352, r * 0.8], [20 + d, x, 322, r], [46, x, 322, r], [48, x, 308, r * 1.04], [52, x, 322, r], [88, x, 322, r], [97, x - r * 14, 760, r], [100, x - r * 14, 760, r]], { origin: '50% 50%' }));
      [30, 48].forEach((a) => burst(S, 480, 372, ['#fff', '#ffe98a', '#b8d0f0'], a, 18, 220));
      K.flock(S, '#c9ced8', '#fff', 6, { y: 30, spread: 90 });
      chant(S, ['ALL FOR', 'X!'], { y: 38, size: 92, colors: ['#b8d0f0', '#fff'], step: 13 });
      S.confetti(['#0c2340', '#9ea2a2', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
