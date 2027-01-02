/* Ole Miss's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, trees, glow, n, hall, portico, up, swing, line, dot, chant } = K;
  K.college('145', {
    glow: '#cf142b', eyebrow: 'Hotty Toddy!', icon: 'shark', neon: ['#ff6a7a', 'M60 250L300 60L540 250ZM60 250V290Q100 320 140 290Q180 320 220 290Q260 320 300 290Q340 320 380 290Q420 320 460 290Q500 320 540 290V250M90 300V560M510 300V560M300 60V20'],
    // The Lyceum's six white columns, among the oaks, elms and magnolias of the Grove.
    town: ['#0a1326', '#ffe0a8', (S) => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#f6f0e2', r: '#3b4152' };
      return hall(310, 340, 470, { ...o, fl: 2, gap: [410, 550], n: 13 }) + portico(404, 152, 470, { c: o.t, d: '#8a4028', cols: 6, h: 44 }) + dot(480, 452, 9, '#fff6d6') + trees(S, [[30, 90], [140, 70], [255, 54], [710, 54], [830, 74], [935, 90]], '#153a2a');
    }, false],
    scene(S) {
      // A Saturday in the Grove: striped tents with a chandelier swinging in the grand one.
      S.wash('#cf142b', 1.5);
      const tent = (x, y, w, h, c) => `${P(`M${x} ${y + h * 0.42}L${x + w / 2} ${y}L${x + w} ${y + h * 0.42}Z`, c)}${row(3, 0, 1, (_, i) => P(`M${x + w / 2} ${y}L${n(x + w * (0.1 + i * 0.32))} ${n(y + h * 0.42)}H${n(x + w * (0.24 + i * 0.32))}Z`, '#fff'))}${row(8, x, w / 8, (a, i) => P(`M${n(a)} ${n(y + h * 0.42)}h${n(w / 8)}v${n(h * 0.06)}a${n(w / 16)} ${n(w / 16)} 0 0 1 ${n(-w / 8)} 0Z`, i % 2 ? '#fff' : c))}${[0.04, 0.94].map((u) => R(n(x + w * u), n(y + h * 0.5), 6, n(h * 0.5), '#e9eef5')).join('')}`;
      up(S, tent(40, 452, 200, 148, '#13294b') + tent(720, 452, 200, 148, '#13294b') + tent(290, 380, 380, 220, '#cf142b'));
      const sway = swing(S, 7, 1.3), gem = (x, y) => P(`M${x} ${y}l5 9l-5 12l-5 -12Z`, '#dff2ff');
      up(S, `<g style="transform-origin:480px 472px;animation:${sway}">${glow(480, 530, 90, 50, '#ffe9a0', 0.8)}${line('M480 470V500M480 500Q420 560 396 516M480 500Q540 560 564 516M480 500Q450 540 434 510M480 500Q510 540 526 510', '#e8b838', 5)}${[396, 434, 480, 526, 564].map((x) => R(x - 4, 496, 8, 20, '#fffaf0') + P(`M${x} 478Q${x + 9} 490 ${x} 498Q${x - 9} 490 ${x} 478Z`, '#ffd23f') + gem(x, 524) + gem(x - 12, 530) + gem(x + 12, 530)).join('')}${gem(480, 548)}${gem(468, 542)}${gem(492, 542)}</g>`);
      chant(S, ['HOTTY', 'TODDY!'], { y: 38, size: 86, colors: ['#fff', '#ff6a7a'], step: 12 });
      S.confetti(['#cf142b', '#13294b', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
