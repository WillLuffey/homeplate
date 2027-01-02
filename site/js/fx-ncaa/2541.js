/* Santa Clara's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, arch, row, hall, tower, palmRow, up, drift, gallop, horse, line, dot, chant } = K;
  K.college('2541', {
    glow: '#8a0a1c', eyebrow: 'Mission Santa Clara', icon: 'horse', neon: ['#ffb0b8', 'rose'],
    // Mission Santa Clara de Asis, its one tower, tile roof and wisteria.
    town: ['#17060a', '#ffe0a8', () => {
      const o = { c: '#f3e2c4', d: '#cbb48c', t: '#fff6e2', r: '#b0482c' };
      return hall(20, 200, 510, { ...o, rt: 'gable', rh: 50, win: 'a', fl: 1, n: 4 }) + arch(98, 530, 40, 70, '#5a2c1a') + tower(200, 56, 390, { ...o, bel: 2, bh: 46, win: 'a', slits: 1, top: 'dome', th: 24 }) + line('M118 462V430M106 440H130', '#fff6e2', 5) + row(9, 26, 22, (x, i) => dot(x, 524 + (i % 2) * 8, 9, '#b08ae0')) + palmRow([[300, 200], [690, 190]]) + hall(740, 220, 520, { ...o, rt: 'hip', rh: 26, win: 'a', fl: 1, n: 7 });
    }, false],
    scene(S) {
      // A white bronco goes straight through the rose garden and comes out the other side wearing it.
      S.wash('#8a0a1c', 1.4);
      gallop(S, (k) => horse(k, { f: '#f6f2ee', fd: '#c9beb8', hi: '#fff', mane: '#8a0a1c', hoof: '#3a1a1c' }), { w: 420, y: 364, t: 0.44, dust: '#ffc0cc' });
      up(S, row(26, 0, 38, (x, i) => dot(x, 598 - (i % 3) * 10, 24, '#1f4a2c') + `<g transform="translate(${x} ${568 - (i % 3) * 14})">${dot(0, 0, 13, ['#d8203a', '#ff6a8a', '#fff'][i % 3])}${dot(-1, -1, 7, ['#8a0a1c', '#d8405a', '#f0c8d0'][i % 3])}</g>`), true, 160);
      drift(S, P('M15 2Q28 2 26 15Q24 28 15 28Q4 24 4 14Q6 4 15 2Z', '#ff5a78'), 30, 30, 24, { lo: 12, hi: 22 });
      chant(S, ['GO', 'BRONCOS!'], { y: 40, size: 84, colors: ['#ffb0b8', '#fff'], step: 12 });
      S.confetti(['#8a0a1c', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
