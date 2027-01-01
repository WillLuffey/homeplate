/* UCLA's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, arch, row, hall, tower, palmRow, loom, bear, orb, chant } = K;
  K.college('26', {
    glow: '#2774ae', eyebrow: 'The eight-clap', icon: 'bear', neon: ['#ffd24d', 'sunrise'],
    // Royce Hall's two Lombard towers, which don't quite match, Powell's octagonal lantern and the palms.
    town: ['#071a2e', '#ffe0a8', () => {
      const o = { c: '#c4845a', d: '#9a6040', t: '#ecd2aa', r: '#a8482f' };
      return hall(20, 250, 500, { ...o, rt: 'gable', rh: 40, win: 'a', fl: 1, n: 9 }) + [[36, 52], [196, 52]].map(([x, w], i) => tower(x, w, 330, { ...o, bel: 2 + i, bh: 44, top: 'pyr', th: 30, slits: 3 })).join('') + row(3, 112, 24, (x) => arch(x, 540, 18, 60, '#4a2a1c')) + hall(720, 220, 530, { ...o, rt: 'gable', rh: 30, win: 'a', fl: 1 }) + P('M776 530V440L800 418H856L880 440V530Z', o.c) + row(4, 786, 24, (x) => arch(x, 450, 15, 52, '#ffe0a8')) + P('M772 440L828 392L884 440Z', o.r) + palmRow([[300, 130], [690, 150], [950, 120]], '#12372c');
    }, false],
    scene(S) {
      // Eight claps, four letters, and a bear that waits for the last of them.
      orb(S, 480, 440, 180, '#ffb81c', { rays: true });
      loom(S, (a) => bear(a, { f: '#7a4a24', fd: '#523016', m: '#d8a868', hi: '#9a6436' }), { scale: 0.46, x: 259, y: 264 });
      chant(S, ['U', 'C', 'L', 'A'], { y: 30, size: 100, colors: ['#8fd0ff', '#ffd24d'], at: 6, step: 8, gap: 40 });
      chant(S, ['FIGHT!', 'FIGHT!', 'FIGHT!'], { y: 520, size: 62, colors: ['#fff', '#ffd24d', '#fff'], at: 44, step: 6 });
      S.confetti(['#2774ae', '#ffd24d', '#fff'], 24);
    },
  });
})(window.HP.fxKit);
