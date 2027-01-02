/* North Carolina Central's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, trees, hall, tower, portico, up, swoop, dot, chant, far } = K;
  K.college('2428', {
    glow: '#7a0a20', eyebrow: 'Eagle pride, amplified', icon: 'megaphone', neon: ['#ffb0c0', 'bulb'],
    // The Shepard Administration Building at the top of the Durham hill, columns and white lantern.
    town: ['#16060c', '#ffe0a8', (S) => P('M-20 600V556Q160 510 360 576L380 600Z', '#1c3a2a') + hall(20, 290, 480, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 3, n: 11, gap: [118, 212] }) + portico(120, 90, 462, { cols: 6, h: 32 }) + tower(146, 38, 390, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 34 }) + hall(740, 220, 510, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 26, fl: 2, n: 8 }) + trees(S, [[700, 50]], '#1c3a2a'), false],
    scene(S) {
      // A wall of speakers, every cone kicking, and an eagle that has never once been asked to turn it down.
      S.wash('#b00a30', 0.9);
      const kick = S.kf('0%,100%{scale:1}12%{scale:1.16}40%{scale:.97}'), wave = S.kf('0%{scale:.4;opacity:.9}100%{scale:2.4;opacity:0}');
      up(S, [150, 290, 590, 730].map((x, i) => R(x, 400, 130, 210, i % 3 ? '#1c1c24' : '#26262f', 'rx="6"') + [[460, 44], [552, 50]].map(([y, r]) => `<g style="transform-origin:${x + 65}px ${y}px;animation:${kick} .5s ease-out infinite">${dot(x + 65, y, r, '#5c667c')}${dot(x + 65, y, r - 6, '#101016')}${dot(x + 65, y, r * 0.4, '#c8102e')}</g>`).join('')).join(''), false, 260);
      far(S, [0, 0.5].map((z) => `<circle cx="480" cy="480" r="220" fill="none" stroke="#ff8aa0" stroke-width="7" style="transform-origin:480px 480px;animation:${wave} 1s ease-out -${z}s infinite"/>`).join(''));
      swoop(S, { hd: '#fff', hdEdge: '#c9ced8', fe: '#8a1028', ed: '#4a0614', tip: '#2a040c', c1: '#b01a38', c2: '#7a0a22', arm: '#6a0a1c', armHi: '#e04a68', tail: '#fff', tailHi: '#dfe6f0', band: '#6a0a1c' }, { w: 520, y: 330 });
      chant(S, ['GO', 'EAGLES!'], { y: 38, size: 92, colors: ['#ffb0c0', '#fff'], step: 12 });
      S.confetti(['#880023', '#8d98ad', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
