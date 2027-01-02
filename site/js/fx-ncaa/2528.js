/* Rensselaer's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, embers, strikes, W, H, LOOP, line, dot, chant } = K;
  K.college('2528', {
    glow: '#8a0a1a', eyebrow: 'Why not change the world', icon: 'abacus', neon: ['#ffb8b8', 'gearwheel'],
    // EMPAC's glass hull on the hill over Troy, the green copper roofs of the old campus, and the Approach's grand stair.
    town: ['#14060a', '#ffe0a8', () => hall(20, 160, 500, { c: '#a8523a', t: '#e6dcc4', r: '#5f9a8c', rt: 'mansard', rh: 36, win: 'a', fl: 3, n: 6 }) + P('M180 600L210 470H330V600Z', '#8fc0d8') + line('M210 470V600M240 470V600M270 470V600M300 470V600M196 530H330', '#dff0ff', 3) + `<ellipse cx="275" cy="540" rx="48" ry="40" fill="#b8743a"/>` + row(6, 1, 1, (i) => R(740 + i * 14, 590 - i * 16, 230 - i * 28, 18, i % 2 ? '#c9bfa8' : '#e6dcc4')) + [800, 880].map((x) => R(x, 440, 14, 70, '#e6dcc4')).join('') + R(790, 430, 116, 12, '#c9bfa8'), false],
    scene(S) {
      // Engineers celebrate the way engineers do: eleven gears, one crank, and absolutely no reason for any of it.
      S.wash('#d0202a', 1.2);
      const turnG = S.kf('to{rotate:360deg}'), riseG = S.kf('0%,3%{translate:0 330px}15%{translate:0 -12px}19%,89%{translate:0 0}98%,100%{translate:0 330px}');
      const gear = (x, y, t, c, h, dir, off = 0) => { const r = t * 5.2, sp = n(t * 0.42); return `<g style="transform-origin:${x}px ${y}px;animation:${turnG} ${sp}s linear infinite ${dir < 0 ? 'reverse' : ''}"><g transform="rotate(${off} ${x} ${y})">${row(t, 0, 360 / t, (a) => P(`M${n(x - 8)} ${n(y - r + 6)}L${n(x - 5)} ${n(y - r - 11)}H${n(x + 5)}L${n(x + 8)} ${n(y - r + 6)}Z`, c, `transform="rotate(${n(a)} ${x} ${y})"`))}${dot(x, y, r, c)}${dot(x, y, r * 0.78, h)}${row(5, 0, 72, (a) => `<circle cx="${x}" cy="${n(y - r * 0.5)}" r="${n(r * 0.2)}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`)}${dot(x, y, r * 0.2, '#fff')}</g></g>`; };
      S.svg(`<g style="animation:${riseG} ${LOOP}s ease-out infinite">${gear(480, 496, 20, '#c8102e', '#8a0a1a', 1)}${gear(335, 470, 8, '#dfe6f2', '#98a4b8', -1, 22)}${gear(626, 470, 8, '#dfe6f2', '#98a4b8', -1, 22)}${gear(360, 582, 10, '#ffb02e', '#b87410', -1, 9)}${gear(602, 582, 10, '#ffb02e', '#b87410', -1, 9)}${gear(262, 540, 9, '#8a93a8', '#5a6478', 1)}${gear(700, 540, 9, '#8a93a8', '#5a6478', 1)}</g>`, 0, 0, W, H, '', false);
      strikes(S, [190, 770], '#ffd0a0', { at: 24, every: 26 });
      embers(S, 480, 520, ['#ffd23f', '#fff', '#ff6a5a'], 22, 460);
      chant(S, ['GO', 'RED!'], { y: 38, size: 104, colors: ['#ffb8b8', '#fff'], step: 12 });
      S.confetti(['#d6001c', '#9ea2a2', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
