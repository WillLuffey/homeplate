/* Jacksonville State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, up, strikes, rooster, LOOP, line, chant, text } = K;
  K.college('55', {
    glow: '#cc0000', eyebrow: 'Fear the beak', icon: 'high-voltage', neon: ['#ffb0b0', 'horn'],
    // Bibb Graves Hall, and the twelve floors of the Houston Cole Library, tallest thing in the county.
    town: ['#1f0508', '#ffe0a8', () => R(40, 210, 100, 390, '#dcd6c8') + R(120, 210, 20, 390, '#a8a294') + row(6, 48, 12, (x) => R(x, 226, 6, 360, '#3a4a5a')) + R(34, 200, 112, 12, '#f6f0e2') + hall(150, 130, 510, { c: '#a04a32', rt: 'hip', fl: 2 }) + P('M640 600Q780 430 960 560V600Z', '#2a4a34') + hall(700, 250, 500, { c: '#a04a32', t: '#f6f0e2', rt: 'hip', rh: 26, fl: 2, n: 10, gap: [784, 866] }) + tower(806, 38, 410, { c: '#a04a32', d: '#76331f', bel: 2, win: 'a', top: 'pyr', th: 36 }), false],
    scene(S) {
      // A storm comes over the mountain and every weathervane in town points the same way.
      S.wash('#cc0000', 1.1);
      strikes(S, [180, 800, 300, 660], '#ffd0d0', { at: 8, every: 16 });
      const turn = S.kf('0%{scale:1 1}12%{scale:-1 1}24%{scale:1 1}36%{scale:-1 1}46%,78%{scale:1 1}88%{scale:-1 1}100%{scale:1 1}');
      up(S, `${R(473, 400, 14, 200, '#3b4152')}${line('M360 560H600M480 520V596', '#5c667c', 9)}${text(346, 574, 40, '#ffb0b0', 'W')}${text(618, 574, 40, '#ffb0b0', 'E')}<g style="transform-origin:480px 400px;animation:${turn} ${LOOP}s ease-in-out infinite">${P('M250 500H680V488L730 512L680 536V524H250L230 540H200L222 512L200 484H230Z', '#e0a82a')}<g transform="translate(360 262) scale(.84)">${rooster({ f: '#cc0000', fd: '#7a0008', hack: '#e0a82a', hi: '#ff4a4a', tail: ['#15151a', '#cc0000', '#8a8f9a'], leg: '#e0a82a' })}</g></g>`, true, 380);
      S.fall('droplet', 24, 8, 14, [0.5, 0.8], 0);
      chant(S, ['GO', 'GAMECOCKS!'], { y: 40, size: 76, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#cc0000', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
