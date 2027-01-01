/* Oklahoma State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, n, hall, tower, portico, ground, up, gallop, horse, chant, fill } = K;
  K.college('197', {
    glow: '#fe5c00', eyebrow: 'Ride \'em', icon: 'horse', neon: ['#ff9a4d', 'stetson'],
    // Edmon Low Library's white cupola over the formal gardens, and Old Central.
    town: ['#1a0a04', '#ffe0a8', () => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f3ead6', r: '#3b4152' };
      return hall(10, 280, 490, { ...o, rt: 'hip', rh: 30, fl: 3, n: 12, gap: [104, 196] }) + portico(100, 100, 490, { c: o.t, d: o.d, cols: 6, h: 30 }) + R(126, 410, 48, 50, o.t) + tower(132, 36, 370, { c: o.t, d: '#cfc8b4', t: o.t, r: '#3b4152', bel: 2, top: 'spire', th: 60 }) + hall(760, 180, 510, { ...o, rt: 'hip', rh: 36, win: 'a', fl: 2 }) + tower(776, 30, 450, { ...o, bel: 1, top: 'pyr', th: 40 });
    }, false],
    scene(S) {
      // Bullet, the black horse, runs the length of the ground past a wall of beating orange paddles.
      S.wash('#fe5c00', 1.1);
      const beat = S.kf('0%,100%{rotate:-14deg}50%{rotate:16deg}');
      up(S, row(16, 30, 60, (x, i) => `<g style="transform-origin:${x}px 640px;animation:${beat} ${n(0.3 + (i % 3) * 0.04)}s ease-in-out -${n((i % 5) * 0.08)}s infinite">${R(x - 5, 560, 10, 60, '#c9a46a')}<ellipse cx="${x}" cy="546" rx="22" ry="27" fill="#fe5c00" stroke="#15151a" stroke-width="4"/></g>`), false);
      gallop(S, (k) => horse(k, { f: '#1d1a20', fd: '#0c0a0e', hi: '#4a4450', mane: '#050507', tack: '#fe5c00' }), { w: 400, y: 346, dust: '#ffb080' });
      chant(S, ['RIDE', '’EM', 'COWBOYS'], { y: 42, size: 70, colors: ['#ff9a4d', '#fff', '#ff9a4d'], step: 10 });
      S.confetti(['#fe5c00', '#111', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
