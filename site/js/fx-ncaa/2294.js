/* Iowa's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, columns, lights, n, hawk, hall, portico, dome, stand, swoop, W, H, chant, waves, fill } = K;
  K.college('2294', {
    glow: '#fcd116', eyebrow: 'The Wave', icon: 'hawk', neon: ['#ffe04d', 'corn'],
    // The Old Capitol's gold dome, and the children's hospital whose windows look down into Kinnick.
    town: ['#14120a', '#ffe0a8', (S) => hall(20, 230, 510, { c: '#e0d3b4', t: '#f6ecd6', r: '#8d98ad', rt: 'flat', fl: 2, n: 9, gap: [95, 175] }) + portico(88, 94, 500, { c: '#f6ecd6', d: '#c9ba94', cols: 4, h: 26 }) + R(106, 436, 58, 40, '#f6ecd6') + columns(6, 110, 442, 9.400, 30, 5, '#dccfae') + dome(135, 440, 34, { c: '#f0b81e', t: '#f6ecd6', drum: 18 })
      + P('M700 600V330Q700 300 730 300H900Q930 300 930 330V600Z', '#4a5870') + row(9, 0, 1, (_, r) => row(9, 712, 24, (x, i) => R(x, 318 + r * 31, 17, 20, (r * 5 + i * 3) % 7 < 5 ? '#ffe9a0' : '#2b3446'))) + stand(S, 560, 760, 560, 490, ['#fcd116', '#15151a', '#15151a'], '#2b2f38'), false],
    scene(S) {
      // Everyone turns to the hospital and waves their lights, and a hawk comes over the top.
      S.wash('#fcd116', 1.6);
      const wave = S.kf('0%,100%{translate:0 0;opacity:.35}50%{translate:0 -30px;opacity:1}');
      S.svg(row(64, 0, 1, (_, i) => `<circle cx="${n((i * 61) % 960)}" cy="${n(556 + ((i * 37) % 40))}" r="${4 + (i % 3)}" fill="#fff6c8" style="animation:${wave} 1.5s ease-in-out -${n(((i * 61) % 960) / 420)}s infinite"/>`), 0, 0, W, H, '', true);
      swoop(S, { fe: '#3a3428', ed: '#0e0c08', tip: '#0e0c08', c1: '#5a5038', c2: '#8a7428', arm: '#1d1a14', armHi: '#fcd116', bars: 2, tail: '#fcd116', tailHi: '#fff3a8', band: '#15151a', chest: '#f4ecd2', side: '#1d1a14', streak: '#15151a', hd: '#1d1a14', hdEdge: '#000', brow: '#fcd116', bib: '#8a7428' }, { w: 500, y: 320 });
      chant(S, ['GO', 'HAWKS!'], { y: 38, size: 88, colors: ['#fff', '#ffe04d'], step: 12 });
      S.confetti(['#fcd116', '#111', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
