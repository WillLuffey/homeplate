/* New Haven's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { trees, hall, tower, portico, gallop, horse, strikes, chant } = K;
  K.college('2441', {
    glow: '#0a2a6a', eyebrow: 'Charge', icon: 'battery', neon: ['#ffe08a', 'M330 40L140 330H280L230 560L460 240H310L400 40Z'],
    // Maxcy Hall's white cupola on the West Haven hill, over Long Island Sound.
    town: ['#051026', '#ffe0a8', (S) => hall(20, 260, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 30, fl: 2, n: 9, gap: [108, 192] }) + portico(110, 80, 484, { cols: 4, h: 28 }) + tower(134, 32, 410, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#4a5060', bel: 2, top: 'spire', th: 54 }) + hall(740, 220, 510, { c: '#a8523a', rt: 'flat', fl: 2, n: 8 }) + trees(S, [[700, 50]], '#16302a'), false],
    scene(S) {
      // Navy blue horse, yellow current. Every hoof that lands throws a spark you could read by.
      S.wash('#ffc425', 0.9);
      const arc = S.kf('0%,60%{opacity:0}62%,68%{opacity:1}70%{opacity:.2}74%,80%{opacity:1}82%,100%{opacity:0}');
      const spark = (d, z) => `<path d="${d}" fill="none" stroke="#fff6a0" stroke-width="6" stroke-linejoin="round" style="animation:${arc} .7s linear -${z}s infinite"/>`;
      gallop(S, (k) => horse(k, { f: '#1a3a7a', fd: '#0a1f4a', hi: '#6a9aff', mane: '#ffd23f', hoof: '#ffd23f', tack: '#ffd23f' }) + spark('M110 90L140 60L150 100L190 66L200 110L240 80', 0) + spark('M70 230L96 210L104 240L130 222', 0.25) + spark('M270 226L296 206L304 238L336 214', 0.45) + spark('M300 40L330 10L340 44L380 20', 0.6), { w: 440, y: 344, dust: '#ffe08a', t: 0.38 });
      strikes(S, [120, 840, 480], '#ffe14d', { at: 8, every: 22 });
      chant(S, ['CHARGE!'], { y: 36, size: 100, colors: ['#ffe08a'] });
      S.confetti(['#041e42', '#ffc425', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
