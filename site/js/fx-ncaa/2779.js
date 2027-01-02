/* St. Lawrence's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { row, n, hall, tower, pines, belfry, chant, far } = K;
  K.college('2779', {
    glow: '#8a1a0a', eyebrow: 'Chapel bells, north country', icon: 'bell', neon: ['#ffd0a0', 'spruce'],
    // Gunnison Memorial Chapel's stone tower and copper spire in Canton, and the Adirondack foothills.
    town: ['#14080a', '#ffe0a8', () => hall(20, 200, 510, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a5060', rt: 'gable', rh: 60, win: 'l', fl: 1, n: 6 }) + tower(200, 54, 400, { c: '#a8a294', d: '#746e62', t: '#e6e0d0', r: '#5f9a8c', bel: 2, win: 'l', top: 'spire', th: 150 }) + hall(760, 200, 510, { c: '#a8523a', t: '#f6f0e2', r: '#4a5060', rt: 'hip', rh: 32, fl: 3, n: 7 }) + pines([[720, 210]], '#12302a'), false],
    scene(S) {
      // Every evening the chapel plays its bells across the snow. Tonight it plays them as loud as they go.
      S.wash('#c8401a', 1.2);
      belfry(S, 480, { k: 1 });
      S.fall('snowflake', 26, 14, 32);
      const ringB = S.kf('0%{scale:.2;opacity:0}15%{opacity:.8}100%{scale:1.7;opacity:0}');
      far(S, row(4, 0, 1, (_, i) => `<circle cx="480" cy="480" r="300" fill="none" stroke="${i % 2 ? '#ffd0a0' : '#ff8a5a'}" stroke-width="9" style="transform-origin:480px 480px;animation:${ringB} 2.4s ease-out -${n(i * 0.6)}s infinite"/>`));
      chant(S, ['GO', 'SAINTS!'], { y: 38, size: 94, colors: ['#ffd0a0', '#fff'], step: 12 });
      S.confetti(['#af1e2d', '#4b2e1e', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
