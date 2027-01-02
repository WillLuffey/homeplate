/* UNC Greensboro's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, hall, tower, plant, spearOf, W, H, LOOP, line, dot, chant } = K;
  K.college('2430', {
    glow: '#0a2a5a', eyebrow: 'Wisdom with a spear', icon: 'classical-building', neon: ['#ffe08a', 'owl'],
    // Greensboro's Foust Hall in red Romanesque brick, and the Vacc Bell Tower by College Avenue.
    town: ['#051028', '#ffe0a8', (S) => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#c9a878', r: '#4a5060' };
      return hall(20, 250, 480, { ...o, rt: 'hip', rh: 52, win: 'a', fl: 3, n: 9, gap: [112, 178] }) + tower(118, 54, 410, { ...o, win: 'a', bel: 2, top: 'pyr', th: 56 }) + R(800, 380, 14, 220, '#a8523a') + R(846, 380, 14, 220, '#7c3826') + R(792, 366, 76, 16, '#f6f0e2') + P('M792 366L830 320L868 366Z', '#5f9a8c') + P('M820 430Q820 404 830 402Q840 404 840 430L846 438H814Z', '#e8b838') + R(800, 470, 60, 10, '#f6f0e2') + trees(S, [[740, 50], [920, 54]], '#1c3a2a');
    }, false],
    scene(S) {
      // Minerva plants her spear, her shield comes up out of the ground, and the whole quad goes gold.
      S.wash('#1a4a9a', 1.2);
      const upS = S.kf('0%,5%{translate:0 340px}17%{translate:0 -16px}22%,88%{translate:0 0}97%,100%{translate:0 340px}'), gl = S.kf('0%,40%{translate:-320px 0}62%,100%{translate:320px 0}');
      S.svg(`<clipPath id="c2430-sh"><circle cx="480" cy="486" r="112"/></clipPath><g style="animation:${upS} ${LOOP}s ease-out infinite">${dot(480, 486, 122, '#8a5a14')}${dot(480, 486, 114, '#ffcf4a')}${dot(480, 486, 96, '#0f2044')}${row(24, 0, 15, (a) => `<path d="M480 394L487 380L494 394Z" fill="#8a5a14" transform="rotate(${a} 480 486)"/>`)}<g fill="#ffcf4a">${P('M426 440Q440 452 480 452T534 440Q540 470 532 500Q522 552 480 562Q438 552 428 500Q420 470 426 440Z', '#ffcf4a')}</g>${[456, 504].map((x) => dot(x, 484, 19, '#fff6dc') + dot(x, 484, 10, '#0f2044')).join('')}${P('M470 500H490L480 522Z', '#8a5a14')}${row(3, 456, 24, (x) => line(`M${x - 8} 532q8 8 16 0`, '#b8801e', 4))}<g clip-path="url(#c2430-sh)"><path d="M440 360H480L420 620H380Z" fill="#fff" opacity=".45" style="animation:${gl} 3s ease-in-out infinite"/></g></g>`, 0, 0, W, H, '', false);
      plant(S, spearOf('#8a5a34', '#ffe6a0', '#0f2044'), 62, 320, { at: 20, h: 290 }); plant(S, spearOf('#8a5a34', '#ffe6a0', '#0f2044'), 62, 640, { at: 24, h: 290 });
      S.rise('glowing-star', 8, 26, 44);
      chant(S, ['GO', 'SPARTANS!'], { y: 40, size: 86, colors: ['#ffe08a', '#fff'], step: 12 });
      S.confetti(['#0f2044', '#ffb71b', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
