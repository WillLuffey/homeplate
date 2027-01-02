/* Denver's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, hall, tower, peaks, gallop, horse, line, chant, far } = K;
  K.college('2172', {
    glow: '#8b2332', eyebrow: 'Mile high', icon: 'snow-capped-mountain', neon: ['#ffd28a', 'wagon'],
    // University Hall's rose sandstone, and the Williams Tower's gold spire, under the Front Range.
    town: ['#1a080c', '#ffe0a8', () => {
      const o = { c: '#b88a80', d: '#8a6058', t: '#e0c0b4', r: '#6a4a44' };
      return hall(20, 180, 490, { ...o, rt: 'hip', rh: 40, win: 'a', fl: 3, n: 7 }) + tower(40, 44, 430, { ...o, bel: 2, win: 'a', top: 'pyr', th: 50 }) + R(800, 380, 50, 220, '#b0603e') + R(836, 380, 14, 220, '#84442a') + row(2, 806, 16, (x) => arch(x, 396, 11, 60, LIT)) + P('M796 382L825 210L854 382Z', '#e8b838') + P('M825 210L854 382H834Z', '#b0862a') + hall(850, 130, 520, { c: '#b0603e', rt: 'flat', fl: 2, n: 5 });
    }, false],
    scene(S) {
      // Over the pass at a dead run, canvas cracking, with the whole range turning red behind it.
      far(S, peaks([[180, 360, 1.2], [470, 330, 1.3], [780, 350, 1.2]], '#9a5a6a', '#6e3a4c', 0.45));
      S.wash('#ff8a5a', 1.3);
      const spin = S.kf('to{rotate:360deg}'), wh = (x, r) => `<g style="transform-origin:${x}px ${252 - r}px;animation:${spin} .7s linear infinite"><circle cx="${x}" cy="${252 - r}" r="${r}" fill="none" stroke="#8a5632" stroke-width="8"/>${row(4, 0, 45, (a) => R(x - 2.5, 252 - r * 2 + 4, 5, r * 2 - 8, '#a86f3c', `transform="rotate(${a} ${x} ${252 - r})"`))}</g>`;
      const wagon = `<g transform="translate(-330 0)">${P('M0 130Q-16 20 30 6Q110 20 190 6Q226 24 214 130Z', '#fff6e6')}${row(4, 30, 46, (x) => `<path d="M${x} 130Q${x - 10} 40 ${x + 6} 12" fill="none" stroke="#d8c8a8" stroke-width="4"/>`)}${P('M-10 128H226L214 186H6Z', '#8b2332')}${R(-10, 128, 236, 8, '#e8b838')}${wh(40, 40)}${wh(180, 34)}${line('M210 176L420 150', '#8a5632', 6)}</g>`;
      gallop(S, (k) => wagon + horse(k, { f: '#d8b27a', fd: '#a8814c', hi: '#f0d4a0', mane: '#fff6e6', tack: '#8b2332' }), { w: 360, y: 384, t: 0.42, dust: '#e8c0a0' });
      chant(S, ['GO', 'PIOS!'], { y: 38, size: 92, colors: ['#ffd28a', '#fff'], step: 12 });
      S.confetti(['#8b2332', '#a89968', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
