/* Bellarmine's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, gallop, horse, strikes, line, chant } = K;
  K.college('91', {
    glow: '#8a0a2a', eyebrow: 'Swords up', icon: 'castle', neon: ['#ffb8c8', 'swords'],
    // Louisville's riverfront: 400 West Market's lit glass dome, the Second Street Bridge, and Bellarmine's hilltop campanile.
    town: ['#16060c', '#ffe0a8', () => hall(20, 170, 510, { c: '#c9a878', d: '#96784c', t: '#f0e4cc', r: '#a8523a', rt: 'hip', rh: 32, win: 'a', fl: 2, n: 6 }) + tower(200, 48, 350, { c: '#d8c09a', d: '#a88a5c', t: '#f0e4cc', r: '#a8523a', bel: 2, win: 'a', top: 'pyr', th: 46 }) + R(800, 330, 90, 270, '#8f8a9a') + row(5, 808, 17, (x) => R(x, 346, 8, 250, '#4a4658')) + P('M806 330Q806 268 845 262Q884 268 884 330Z', '#ffe8b0') + line('M845 262V330M824 270Q818 300 820 330M866 270Q872 300 870 330', '#c9a878', 2.5) + R(730, 440, 52, 160, '#3a3448') + R(910, 420, 50, 180, '#3a3448'), false],
    scene(S) {
      // One knight, one charger, one lance. Whoever is at the other end of this should move.
      S.wash('#b01238', 1.2);
      gallop(S, (k) => horse(k, { f: '#e9e4dc', fd: '#a8a094', mane: '#8a0a2a', hi: '#fff', sock: '#8a0a2a' }) + P('M140 74Q200 60 264 70L278 150Q200 172 132 152Z', '#a6123a') + P('M132 152Q200 172 278 150L280 162Q200 186 130 164Z', '#d8dfe8') + row(4, 152, 32, (x) => P(`M${x} 96L${x + 10} 112L${x} 128L${x - 10} 112Z`, '#d8dfe8')) + P('M96 46L470 86L470 92L96 60Z', '#c9ced8') + P('M200 42L214 78L200 84L186 54Z', '#a6123a') + P('M440 78L492 90L440 98Z', '#fff'), { w: 460, y: 318, t: 0.44, dust: '#e0a8b8' });
      strikes(S, [120, 850], '#ffb8c8', { at: 20, every: 30 });
      chant(S, ['GO', 'KNIGHTS!'], { y: 38, size: 88, colors: ['#ffb8c8', '#fff'], step: 12 });
      S.confetti(['#a6192e', '#c9ced8', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
