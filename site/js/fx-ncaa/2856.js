/* California Baptist's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, dome, palmRow, horse, helm, act, svg, chant, burst } = K;
  K.college('2856', {
    glow: '#0a2a6a', eyebrow: 'Lances down', icon: 'shield', neon: ['#ffe08a', 'citrus'],
    // Yeager Center's tiled dome and arcades, with Mount Rubidoux behind.
    town: ['#071232', '#ffe0a8', () => {
      const o = { c: '#e6d8b8', d: '#b4a480', t: '#f6ecd4', r: '#b0482c' };
      return P('M-20 600V520Q120 450 260 510L360 600Z', '#4a4a3a') + hall(20, 290, 520, { ...o, rt: 'hip', rh: 24, win: 'a', fl: 1, n: 10, gap: [126, 206] }) + R(120, 470, 92, 130, o.c) + arch(146, 530, 40, 70, '#3a2418') + dome(166, 470, 42, { c: '#2f6ab8', t: o.t, drum: 20 }) + palmRow([[300, 180], [690, 200], [920, 190]]) + hall(740, 160, 530, { ...o, rt: 'hip', rh: 24, win: 'a', fl: 1, n: 6 });
    }, false],
    scene(S) {
      // Two chargers, two lances, one list. Splinters all the way to Riverside.
      S.wash('#0a2a6a', 1.5);
      const fore = S.kf('0%,100%{transform:rotate(-58deg)}50%{transform:rotate(34deg)}'), hind = S.kf('0%,100%{transform:rotate(48deg)}50%{transform:rotate(-34deg)}'), e = '.44s ease-in-out';
      const legs = [`${fore} ${e} -.06s infinite`, `${hind} ${e} -.06s infinite`, `${hind} ${e} infinite`, `${fore} ${e} infinite`];
      const knight = (f, fd, c, c2) => svg(horse(legs, { f, fd, hi: '#fff', mane: c, tack: '#e8b838' }) + P('M82 84Q160 76 232 82L226 166Q150 190 74 160Z', c) + row(5, 84, 30, (x) => P(`M${x} 84L${x + 15} 124L${x} 164L${x - 8} 124Z`, c2)) + `<g transform="translate(120 -62) scale(.5)">${helm({ kind: 'knight', crest: c2, c: '#dfe5ee', d: '#8d98ad' })}</g>` + P('M150 56Q176 44 206 56L214 104H142Z', '#c9ced8') + P('M130 92L470 34L474 42L134 106Z', '#e6d8b8') + P('M196 70L222 92L200 104L182 84Z', '#8d98ad'), 420, 270);
      act(S, knight('#f0f2f6', '#c0c6d2', '#0a2a6a', '#e8b838'), 340, 219, [[0, -620, 392], [4, -620, 392], [30, 80, 392], [33, 130, 392], [60, 1200, 392], [100, 1200, 392]]);
      act(S, `<div style="scale:-1 1">${knight('#3a3440', '#221e28', '#c0202a', '#fff')}</div>`, 340, 219, [[0, 1250, 392], [4, 1250, 392], [30, 560, 392], [33, 520, 392, 0], [44, 480, 420, 40], [60, 200, 760, 60], [100, 200, 760, 60]]);
      [31, 33].forEach((a) => burst(S, 490, 430, ['#e6d8b8', '#fff', '#ffe98a'], a, 22, 280));
      chant(S, ['LANCE', 'UP!'], { y: 38, size: 92, colors: ['#ffe08a', '#fff'], at: 30, step: 12 });
      S.confetti(['#0a2a6a', '#e8b838', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
