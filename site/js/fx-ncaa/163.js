/* Princeton's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, trees, n, cat, hall, tower, loom, W, H, LOOP, text } = K;
  K.college('163', {
    glow: '#e77500', eyebrow: 'Hip! Hip! Rah! Rah!', icon: 'tiger-face', neon: ['#ffc080', 'gate'],
    // Nassau Hall in ivy, and Blair Arch's battlements over its stairs.
    town: ['#1a0d04', '#ffe0a8', (S) => {
      const o = { c: '#a89a7c', d: '#786c54', t: '#d0c4a4', r: '#4a5060' };
      return hall(20, 250, 500, { ...o, rt: 'hip', rh: 26, fl: 3, n: 10, gap: [126, 166] }) + R(128, 476, 36, 124, o.t) + P('M120 480L146 456L172 480Z', o.t) + tower(132, 28, 410, { c: '#f3ead6', d: '#cfc4a8', t: '#f3ead6', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 24 }) + trees(S, [[40, 22], [90, 26], [210, 24], [254, 20]], '#1f4a30') + hall(720, 240, 510, { ...o, rt: 'battle', win: 'l', fl: 2, n: 8, gap: [800, 882] }) + tower(806, 72, 400, { ...o, bel: 2, win: 'l', clk: 1, top: 'crown' }) + arch(822, 520, 40, 80, '#15100c') + P('M800 600L820 576H864L884 600Z', o.t);
    }, false],
    scene(S) {
      // The locomotive cheer starts slow and gets faster, and there is a tiger driving it.
      S.wash('#e77500', 1.3);
      loom(S, (a) => cat(a, { iris: ['#fff', '#c8ff7a', '#4a8a10'] }), { scale: 0.48 });
      ['HIP!', 'HIP!', 'RAH!', 'RAH!', 'RAH!', 'TIGER!', 'SIS!', 'BOOM!', 'AH!'].forEach((t, i) => { const a = 8 + i * 9 - i * i * 0.18; S.svg(text(480, 122, t.length > 5 ? 110 : 120, i % 2 ? '#fff' : '#ff9a3a', t), 0, 0, W, H, `${S.kf(`0%,${n(a)}%{opacity:0;scale:1.6}${n(a + 1.5)}%{opacity:1;scale:1}${n(a + 6)}%{opacity:1}${n(a + 7.5)}%,100%{opacity:0;scale:.9}`)} ${LOOP}s linear infinite`, true, 'transform-origin:480px 90px;'); });
      S.stripes('#e77500', '#15100c');
      S.confetti(['#e77500', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
