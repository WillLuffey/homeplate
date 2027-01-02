/* Quinnipiac's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, cat, hall, tower, loom, LOOP, line, dot, chant, far } = K;
  K.college('2514', {
    glow: '#0a2a5a', eyebrow: 'Wake the Giant', icon: 'mountain', neon: ['#ffe08a', 'oak'],
    // The Bernhard Library's white clock tower on the quad in Hamden.
    town: ['#050f26', '#ffe0a8', () => hall(20, 290, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 32, fl: 2, n: 11, gap: [124, 206] }) + R(126, 480, 78, 120, '#fff') + P('M118 484L165 446L212 484Z', '#fff') + tower(144, 42, 360, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#4a5060', clk: 1, bel: 2, top: 'spire', th: 80 }) + hall(760, 200, 520, { c: '#a8523a', t: '#fff', rt: 'hip', rh: 26, fl: 2, n: 7 }), false],
    scene(S) {
      // The ridge behind campus looks like a giant lying on his back. Everyone agreed never to shout. Somebody scored.
      S.wash('#1a4a9a', 1.2);
      const lids = S.kf('0%,30%{scale:1 1}36%,46%{scale:1 .4}48%{scale:1 1}54%,90%{scale:1 0}97%,100%{scale:1 1}'), quake = S.kf('0%,100%{translate:0 0}25%{translate:-3px 2px}75%{translate:3px -2px}');
      far(S, `<g style="animation:${quake} .16s linear infinite">${P('M-20 600V560Q60 540 130 548Q200 380 300 360Q330 356 346 384Q360 344 388 350Q410 362 420 400Q440 430 470 420Q560 360 660 410Q760 450 860 530L980 560V600Z', '#1f4a3a')}${P('M130 548Q200 380 300 360Q330 356 346 384Q270 410 236 600H110Z', '#2c6650')}${[[290, 420], [392, 426]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="17" fill="#ffe08a"/>${dot(x + 4, y, 9, '#0a1a14')}<g style="transform-origin:${x}px ${y - 18}px;animation:${lids} ${LOOP}s ease-in-out infinite"><rect x="${x - 29}" y="${y - 20}" width="58" height="40" rx="18" fill="#2c6650"/></g>`).join('')}${line('M308 474Q346 492 388 474', '#12302a', 9)}</g>`);
      loom(S, (a) => cat(a, { st: 'bob', f: ['#6a4a2e', '#b8865a', '#e6c298'], ear: '#6a4a2e', br: '#c8986a', sh: '#6a4a2e', ch: '#fff6ea', tuft: '#15151c', lidc: '#b8865a', iris: ['#fff6c0', '#ffb81c', '#8a5a0a'] }), { scale: 0.34, x: 430, y: 396 });
      chant(S, ['GO', 'BOBCATS!'], { y: 38, size: 86, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#0a2240', '#ffb819', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
