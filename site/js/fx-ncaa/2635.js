/* Tennessee Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, n, hall, tower, portico, dome, swoop, embers, chant, far } = K;
  K.college('2635', {
    glow: '#3a1a8a', eyebrow: 'Wings up', icon: 'eagle', neon: ['#ffe08a', 'gearwheel'],
    // Derryberry Hall's gold-domed clock tower in Cookeville, with the eagle on top.
    town: ['#0a0620', '#ffe0a8', () => hall(20, 290, 490, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 2, n: 11, gap: [112, 218] }) + portico(114, 102, 476, { cols: 6, h: 32 }) + tower(142, 46, 390, { c: '#fff', d: '#cfd6e2', t: '#fff', clk: 1, bel: 2, top: 'flat' }) + dome(165, 384, 24, { c: '#ffd23f', t: '#fff', drum: 10 }) + P('M165 334L140 318L160 326L165 318L170 326L190 318Z', '#ffd23f') + hall(740, 230, 520, { c: '#a8523a', t: '#fff', rt: 'flat', fl: 2, n: 8 }), false],
    scene(S) {
      // The eagle that lived on the dome was stolen from a hotel in 1952. Tonight a bigger one comes looking for it.
      S.wash('#5a2ac0', 1.3);
      const spinA = S.kf('to{rotate:360deg}'), cog = (x, y, r, c, s) => `<g style="transform-origin:${x}px ${y}px;animation:${spinA} ${Math.abs(s)}s linear infinite ${s < 0 ? 'reverse' : ''}">${row(12, 0, 30, (a) => `<rect x="${x - r * 0.13}" y="${n(y - r * 1.16)}" width="${n(r * 0.26)}" height="${n(r * 0.3)}" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`)}<circle cx="${x}" cy="${y}" r="${r * 0.78}" fill="none" stroke="${c}" stroke-width="${r * 0.42}"/></g>`;
      far(S, `<g opacity=".75">${cog(360, 500, 120, '#3a2270', 12)}${cog(600, 480, 130, '#4a2c8a', -13)}</g>`);
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', brow: '#fff', c1: '#ffd23f', c2: '#c98a1a', fe: '#e0a81e', ed: '#7a4a08', tip: '#4f2984', arm: '#a86f0a', armHi: '#fff0b0', tail: '#fff', tailHi: '#fff6d0', band: '#4f2984' }, { w: 620, y: 274 });
      embers(S, 480, 560, ['#ffe08a', '#fff'], 18, 380);
      chant(S, ['WINGS', 'UP!'], { y: 38, size: 98, colors: ['#ffe08a', '#d8b8ff'], step: 12 });
      S.confetti(['#4f2984', '#ffdd00', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
