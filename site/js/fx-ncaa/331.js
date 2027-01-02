/* Eastern Washington's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, lights, n, hall, tower, stand, up, swoop, blaze, embers, line, chant } = K;
  K.college('331', {
    glow: '#a10022', eyebrow: 'The Inferno', icon: 'fire', neon: ['#ffa0a8', 'M300 60Q420 180 400 300Q450 270 450 220Q520 330 480 440Q430 550 300 550Q170 550 120 440Q90 340 170 240Q190 300 220 310Q200 160 300 60Z'],
    // Showalter Hall's twin-towered entrance, and the reddest field in America.
    town: ['#1a060a', '#ffe0a8', (S) => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d8b8', r: '#4a5060' };
      return hall(20, 260, 500, { ...o, rt: 'flat', win: 'a', fl: 3, n: 10, gap: [116, 184] }) + tower(106, 30, 420, { ...o, bel: 2, top: 'battle' }) + tower(164, 30, 420, { ...o, bel: 2, top: 'battle' }) + R(134, 470, 32, 130, o.t) + arch(138, 540, 24, 60, '#2a2420') + stand(S, 700, 980, 540, 430, ['#a10022', '#15151c', '#fff'], '#3a2a2e') + lights(790, 350) + lights(910, 340);
    }, false],
    scene(S) {
      // Red turf, red smoke, and an eagle that comes through the flames because it can.
      S.wash('#d01030', 1.4);
      up(S, P('M-500 600L300 548H660L1460 600V640H-500Z', '#c8102e') + row(9, 120, 90, (x) => line(`M${x} 600L${n(480 + (x - 480) * 0.5)} 550`, '#fff', 3)), false);
      [70, 250, 710, 890].forEach((x) => blaze(S, x, 190, { front: false }));
      swoop(S, { c1: '#5a4034', c2: '#3a2820', arm: '#2c1e18', armHi: '#6a4c3e', hd: '#fff', hdEdge: '#c9ccd4', bib: '#fff', brow: '#e6e8ec', chest: '#4a342a', streak: '#2c1e18', tail: '#fff', tailHi: '#e6e8ec', fe: '#5a4034', ed: '#2c1e18' }, { w: 560 });
      embers(S, 480, 560, ['#ffd23f', '#ff6a1f', '#ff3a4a'], 30, 460);
      chant(S, ['GO', 'EAGS!'], { y: 38, size: 94, colors: ['#ffa0a8', '#fff'], step: 12 });
      S.confetti(['#a10022', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
