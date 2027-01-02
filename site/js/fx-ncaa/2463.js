/* Cal State Northridge's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, palmRow, loom, horned, smoke, W, H, LOOP, line, chant } = K;
  K.college('2463', {
    glow: '#a00018', eyebrow: 'Matador red', icon: 'ox', neon: ['#ffb0b0', 'rose'],
    // University Library's long white colonnade at the end of the lawn.
    town: ['#16060a', '#ffe0a8', () => R(20, 470, 300, 20, '#f6f2ea') + R(36, 490, 268, 110, '#3a4a5a') + row(9, 40, 31, (x) => P(`M${x} 600V490H${x + 12}V600Z`, '#f6f2ea') + `<path d="M${x + 12} 512Q${x + 21} 490 ${x + 31} 512V490H${x + 12}Z" fill="#f6f2ea"/>`) + R(70, 440, 200, 30, '#dcd6c8') + palmRow([[350, 190], [690, 220], [760, 180], [900, 210]]), false],
    scene(S) {
      // Scrape, scrape, snort. The whole valley is the red cape.
      S.wash('#d2001f', 1.6);
      loom(S, (a) => horned(a, { horn: 'bull', f: '#1c1a22', fd: '#0c0a10', iris: '#ff3a3a', ring: '#e8b838', k: '#050507' }), { scale: 0.46, y: 326, roar: false });
      const sw = S.kf('0%,10%{translate:-1100px 0}26%{translate:0 0}46%{translate:0 0}62%,100%{translate:1100px 0}'), rip = S.kf('0%,100%{d:path("M60 370Q260 330 480 372T900 360Q930 480 860 610Q640 570 460 606T90 600Q30 480 60 370Z")}50%{d:path("M60 370Q260 404 480 360T900 372Q860 480 910 600Q660 620 460 580T60 612Q80 480 60 370Z")}');
      S.svg(`<path fill="#d2001f" opacity=".94" style="animation:${rip} .8s ease-in-out infinite" d="M60 370Q260 330 480 372T900 360Q930 480 860 610Q640 570 460 606T90 600Q30 480 60 370Z"/>${line('M200 372Q230 480 190 596M360 362Q400 480 350 596M560 372Q600 480 560 590M740 366Q780 480 720 596', '#8a0010', 9)}`, 0, 0, W, H, `${sw} ${LOOP}s ease-in-out infinite`, true);
      smoke(S, ['#f0d0d0'], 8);
      chant(S, ['GO', 'MATADORS!'], { y: 40, size: 82, colors: ['#ffb0b0', '#fff'], step: 12 });
      S.confetti(['#d2001f', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
