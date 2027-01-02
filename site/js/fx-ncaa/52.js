/* Florida State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, glow, hall, tower, arena, palmRow, embers, plant, spearOf, pyro, W, H, LOOP, chant } = K;
  K.college('52', {
    glow: '#782f40', eyebrow: 'The flaming spear', icon: 'fire', neon: ['#ffd98a', 'torch'],
    // The Westcott Building's twin brick towers behind its fountain, and the brick wall of Doak Campbell.
    town: ['#1c0a0e', '#ffe0a8', () => {
      const o = { c: '#a04a36', d: '#763322', t: '#d8c39a', r: '#5a3a34' };
      return hall(20, 250, 510, { ...o, win: 'l', fl: 2, n: 9, gap: [110, 180], rt: 'battle' }) + [108, 156].map((x) => tower(x, 28, 400, { ...o, top: 'crown', slits: 3 })).join('') + R(134, 440, 24, 160, o.c) + lancet(136, 540, 20, 60, '#3a1a12') + arena(680, 270, 470, { c: '#8a3a2a', t: '#d8c39a', name: 'DOAK CAMPBELL', size: 22 }) + palmRow([[290, 130], [665, 120]], '#1c3a2c');
    }, false],
    scene(S) {
      // A spear comes out of the dark alight, buries its point at midfield and burns.
      S.wash('#ff8a1f', 1.5);
      S.svg(glow(480, 560, 300, 80, '#ff8a1f', 0.8), 0, 0, W, H, `${S.kf('0%,18%{opacity:0}21%,84%{opacity:1}94%,100%{opacity:0}')} ${LOOP}s linear infinite`);
      const lick = S.kf('from{scale:1 .8}to{scale:.86 1.18}');
      plant(S, `${spearOf('#5a3a22', '#dfe5ee', '#ceb888')}<g style="transform-origin:31px 60px;animation:${lick} .2s ease-in-out infinite alternate">${P('M2 66Q-14 10 14 -40Q16 -12 34 -60Q34 -20 56 -28Q50 -4 66 20Q70 52 52 70Q28 84 2 66Z', '#ff6a1f')}${P('M14 62Q4 26 24 -6Q28 12 40 -14Q44 14 52 26Q56 50 44 64Q28 74 14 62Z', '#ffd23f')}${P('M24 60Q20 40 32 20Q44 40 40 60Q32 68 24 60Z', '#fff6c8')}</g>`, 62, 480, { at: 10, h: 236, lean: 9, lit: '#ffb02e' });
      pyro(S, [250, 330, 630, 710], ['#ff6a1f', '#ffd23f', '#fff6c8'], 190);
      embers(S, 480, 400, ['#ffb02e', '#ff6a1f', '#ffe9a0'], 26, 60);
      chant(S, ['GO', 'NOLES!'], { y: 38, size: 88, colors: ['#ffd98a', '#fff'], step: 12 });
      S.confetti(['#782f40', '#ceb888'], 16);
    },
  });
})(window.HP.fxKit);
