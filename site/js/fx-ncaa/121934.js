/* Franklin Pierce's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, portico, pines, swoop, orb, chant, far } = K;
  K.college('121934', {
    glow: '#6a0a1a', eyebrow: 'Once upon a midnight', icon: 'hut', neon: ['#ffc0c0', 'lantern'],
    // Mount Monadnock over Pearly Pond in Rindge, and the white-columned Manor.
    town: ['#10060a', '#ffe0a8', () => hall(20, 250, 500, { c: '#f4f2ec', d: '#c9c6bc', t: '#fff', r: '#4a5060', rt: 'hip', rh: 36, fl: 2, n: 9, gap: [98, 192] }) + portico(100, 90, 486, { cols: 4, h: 34 }) + [60, 220].map((x) => R(x, 440, 16, 36, '#8a4434')).join('') + pines([[730, 190], [790, 230], [870, 200], [930, 240]], '#1a2a2a'), false],
    scene(S) {
      // A full moon, a bare mountain, and far more ravens than there were a minute ago.
      S.wash('#a01a30', 1.2);
      orb(S, 480, 400, 130, '#fff0e0', { halo: 0.5 });
      far(S, P('M-20 600V540Q240 500 400 440L470 410L540 430Q700 500 980 530V600Z', '#2a1620'));
      K.flock(S, '#15121a', '#2a2430', 9, { y: 60, spread: 260 });
      swoop(S, { hd: '#15121a', hdEdge: '#050408', brow: '#3a3448', c1: '#3a3450', c2: '#1a1626', fe: '#201c2e', ed: '#0a0810', tip: '#0a0810', arm: '#15121f', armHi: '#7a70a0', tail: '#201c2e', tailHi: '#4a4462', band: '#0a0810', chest: '#2a2438', side: '#15121f', streak: '#4a4462', bib: '#2a2438' }, { w: 620, y: 274 });
      chant(S, ['GO', 'RAVENS!'], { y: 38, size: 92, colors: ['#ffc0c0', '#fff'], step: 12 });
      S.confetti(['#8b0f2a', '#8a8d8f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
