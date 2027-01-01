/* North Carolina's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, tower, gallop, beast, W, H, LOOP, dot, chant } = K;
  K.college('153', {
    glow: '#7bafd4', eyebrow: 'Tar Heel born', icon: 'ram', neon: ['#bfe4ff', 'M110 250Q120 130 300 110Q480 130 490 250ZM300 110V60M90 250H510V290H90ZM130 290V500M210 290V500M390 290V500M470 290V500M80 500H520V550H80ZM250 500V420H350V500M300 420V370'],
    // The Old Well under its little dome, and the Morehead-Patterson Bell Tower in its boxwoods.
    town: ['#0a1a30', '#ffe0a8', (S) => tower(800, 66, 290, { c: '#a5502f', d: '#7c371f', t: '#f6f0e2', r: '#5a6a86', clk: 1, bel: 2, bh: 50, top: 'spire', th: 90, slits: 3 }) + row(7, 720, 36, (x) => R(x, 540, 8, 60, '#f6f0e2')) + R(712, 530, 244, 12, '#f6f0e2') + trees(S, [[700, 30], [940, 34]], '#1f4a3a')
      + R(30, 580, 200, 20, '#c9ced8') + row(5, 46, 39, (x) => R(x, 470, 12, 110, '#fbfaf5') + R(x - 3, 464, 18, 7, '#fbfaf5') + R(x - 3, 576, 18, 6, '#fbfaf5')) + R(32, 448, 196, 18, '#fbfaf5') + P('M36 448Q50 376 130 366Q210 376 224 448Z', '#8fb8d8') + P('M130 366Q210 376 224 448H176Q170 400 130 366Z', '#6a98bc') + dot(130, 360, 8, '#fbfaf5') + R(112, 540, 36, 40, '#b8bfcc'), false],
    scene(S) {
      // Rameses charges, leaving tar behind him, along an argyle sky.
      S.wash('#7bafd4', 1.3);
      S.add(`<div style="position:absolute;left:-480px;top:var(--sky,0px);width:1920px;height:36px;background:conic-gradient(from 45deg at 50% 50%,#7bafd4 25%,#fff 0 50%,#7bafd4 0 75%,#13294b 0) 0 0/36px 36px;animation:${S.kf('from{background-position:0 0}to{background-position:72px 0}')} 1.2s linear infinite"></div>`, true);
      gallop(S, (k) => beast(k, { kind: 'ram', f: '#f6f0e2', fd: '#bfae90', hi: '#d8ccb0', horn: '#7bafd4', hoof: '#15151a' }), { w: 400, y: 346, dust: '#bfe4ff' });
      S.svg(row(14, 40, 68, (x, i) => `<ellipse cx="${x}" cy="${586 + (i % 2) * 8}" rx="26" ry="7" fill="#101216"/>`), 0, 0, W, H, `${S.kf('0%,12%{clip-path:inset(0 100% 0 0)}50%,90%{clip-path:inset(0)}100%{clip-path:inset(0 0 0 100%)}')} ${LOOP}s linear infinite`);
      chant(S, ['GO', 'HEELS!'], { y: 52, size: 84, colors: ['#bfe4ff', '#fff'], step: 12 });
      S.confetti(['#7bafd4', '#fff', '#13294b'], 20);
    },
  });
})(window.HP.fxKit);
