/* Massachusetts's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, volley, hall, tower, smoke, W, H, LOOP, line, act, svg, chant } = K;
  K.college('113', {
    glow: '#881c1c', eyebrow: 'Minute by minute', icon: 'drum', neon: ['#ffb0a0', 'tricorn'],
    // The Old Chapel's granite tower beside the Du Bois Library, twenty-eight storeys of brick.
    town: ['#1f0606', '#ffe0a8', () => {
      const o = { c: '#b4aa98', d: '#857c6c', t: '#a85a40', r: '#5a4440' };
      return R(150, 220, 90, 380, '#a04a32') + R(222, 220, 18, 380, '#76331f') + row(5, 158, 13, (x) => R(x, 236, 6, 350, '#3a1a14')) + row(9, 0, 1, (_, r) => R(150, 260 + r * 38, 90, 3, '#c9785a')) + hall(20, 110, 510, { ...o, rt: 'gable', rh: 56, win: 'a', fl: 1, n: 4 }) + tower(30, 46, 380, { ...o, clk: 1, bel: 2, top: 'spire', th: 84 }) + P('M640 600Q800 560 960 600Z', '#1f4a3a') + hall(720, 220, 510, { rt: 'hip', fl: 2, n: 9 });
    }, false],
    scene(S) {
      // A line of flintlocks levels over the pond and fires by turns to the long roll of a field drum.
      S.wash('#881c1c', 1.2);
      const musket = svg(`${P('M0 40L70 24L250 20V30L120 38L74 48L30 74Q4 78 0 40Z', '#7a4a2a')}${R(70, 14, 300, 9, '#8d98ad')}${R(100, 10, 24, 14, '#5c667c')}${line('M104 26q8 18 20 2', '#c9a44a', 4)}${P('M370 12L440 16L370 20Z', '#dfe5ee')}${R(180, 12, 6, 20, '#c9a44a')}${R(250, 12, 6, 14, '#c9a44a')}`, 440, 80);
      [[1, 120, 400, 18], [-1, 480, 400, 30], [1, 60, 470, 42], [-1, 540, 470, 54]].forEach(([q, x, y, a]) => { const out = q > 0 ? -700 : 1300, b = q > 0 ? -20 : 20; act(S, `<div style="width:100%;height:100%;${q < 0 ? 'scale:-1 1;' : ''}">${musket}</div>`, 360, 65, [[0, out, y, 0], [5, out, y, 0], [13, x, y, -6 * q], [a, x, y, -6 * q], [a + 1.5, x + b, y - 6, -11 * q], [a + 6, x, y, -6 * q], [84, x, y, -6 * q], [95, out, y, 0], [100, out, y, 0]]); });
      volley(S, 430, 330, [18]); volley(S, 380, 400, [42]);
      [30, 54].forEach((a, i) => S.svg(`<circle cx="${i ? 500 : 440}" cy="${i ? 440 : 372}" r="44" fill="#ffd23f"/><circle cx="${i ? 500 : 440}" cy="${i ? 440 : 372}" r="24" fill="#fff"/>`, 0, 0, W, H, `${S.kf(`0%,${a}%{opacity:0}${a + 1}%{opacity:1}${a + 6}%,100%{opacity:0}`)} ${LOOP}s linear infinite`, true));
      smoke(S, ['#dfe3ea', '#c9ced8'], 12);
      S.pulse('drum', 410, 470, 130, 5, 0.24);
      chant(S, ['GO', 'U-', 'MASS!'], { y: 40, size: 86, colors: ['#fff', '#ffb0a0', '#ffb0a0'], step: 9 });
      S.confetti(['#881c1c', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
