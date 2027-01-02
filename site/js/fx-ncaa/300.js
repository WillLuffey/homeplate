/* UC Irvine's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, LIT, W, H, LOOP, line, dot, act, svg, chant, text } = K;
  K.college('300', {
    glow: '#0c2f5a', eyebrow: 'Zot! Zot! Zot!', icon: 'ant', neon: ['#ffe14d', 'sundial'],
    // Langson Library and the brutalist terraces round Aldrich Park.
    town: ['#061428', '#ffe0a8', (S) => R(20, 420, 220, 180, '#d8d2c4') + row(6, 30, 36, (x) => P(`M${x} 430H${x + 26}V580H${x + 18}L${x + 13} 440L${x + 8} 580H${x}Z`, '#b0a998')) + row(3, 440, 50, (y) => row(6, 40, 36, (x) => R(x - 4, y, 14, 30, LIT, 'opacity=".55"'))) + R(10, 410, 240, 14, '#eee8da') + trees(S, [[280, 50], [680, 60], [740, 70]], '#1f4a2c') + R(780, 450, 180, 150, '#d8d2c4') + row(5, 792, 34, (x) => R(x, 462, 20, 130, '#3a4a6a')), false],
    scene(S) {
      // Two feet of tongue, three sharp noises, and not one ant left in Orange County.
      S.wash('#ffd200', 1);
      const lick = S.kf('0%,18%{scale:0 1}20%{scale:1 1}22%,32%{scale:0 1}34%{scale:1 1}36%,46%{scale:0 1}48%{scale:1 1}50%,68%{scale:0 1}70%{scale:1 1}72%,100%{scale:0 1}'), sway = S.kf('0%,100%{rotate:-6deg}50%{rotate:8deg}');
      const beastie = `<g style="transform-origin:110px 150px;animation:${sway} 1.6s ease-in-out infinite">${P('M110 130Q40 90 -60 150Q-130 200 -150 290Q-80 250 -40 280Q0 230 40 250Q80 200 130 190Z', '#3a342e')}${line('M96 150Q20 130 -60 190M90 168Q20 170 -30 230', '#5a5048', 6)}</g>${P('M90 200Q84 110 180 96Q280 90 320 140Q340 190 320 250H110Q92 236 90 200Z', '#7a6e62')}${P('M180 96Q250 92 300 120Q270 170 200 250H150Q200 170 180 96Z', '#1f1b18')}${P('M176 100L196 96Q214 170 166 250H148Q196 170 176 100Z', '#f3ead6')}${[[120, 0], [170, 0], [250, 1], [300, 1]].map(([x, f]) => P(`M${x - 20} 230H${x + 20}L${x + 16} 310H${x - 18}Z`, f ? '#f3ead6' : '#5a5048') + P(`M${x + 16} 296L${x + 34} 314H${x - 18}L${x - 18} 300Z`, '#1f1b18')).join('')}${P('M290 120Q330 96 360 130Q460 180 560 268Q560 284 544 284Q440 250 340 216Q290 190 290 120Z', '#8a7d70')}${P('M320 190Q440 236 548 284Q440 260 336 220Z', '#5a5048')}${P('M306 112Q300 84 322 84Q338 92 332 116Z', '#5a5048')}${dot(366, 158, 7, '#15151c')}${dot(368, 156, 2.5, '#fff')}<g style="transform-origin:552px 276px;animation:${lick} ${LOOP}s linear infinite"><path d="M550 276Q640 250 720 290T900 276" fill="none" stroke="#ff6a8a" stroke-width="10" stroke-linecap="round"/></g>`;
      act(S, svg(beastie, 420, 320), 320, 244, [[0, -700, 362], [3, -700, 362], [16, 190, 362], [78, 190, 362], [94, -700, 362], [100, -700, 362]], { ease: 'ease-in-out' });
      row(3, 0, 1, (_, i) => { S.svg(text(680 + (i - 1) * 90, 470 - (i % 2) * 50, 84, ['#ffe14d', '#fff', '#8fc8ff'][i], 'ZOT!'), 0, 0, W, H, `${S.kf(`0%,${19 + i * 14}%{opacity:0;scale:.3}${21 + i * 14}%{opacity:1;scale:1.15}${24 + i * 14}%{scale:1}${33 + i * 14}%{opacity:1}${36 + i * 14}%,100%{opacity:0}`)} ${LOOP}s linear infinite`, true, `transform-origin:${680 + (i - 1) * 90}px 440px;`); return ''; });
      K.cross(S, 'ant', { y: 540, w: 44, count: 9, gap: 4, start: 2, dur: 40, bob: 6, tilt: 4, right: false });
      chant(S, ['ZOT!', 'ZOT!', 'ZOT!'], { y: 38, size: 88, colors: ['#ffe14d', '#fff', '#8fc8ff'], at: 18, step: 14 });
      S.confetti(['#0064a4', '#ffd200', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
