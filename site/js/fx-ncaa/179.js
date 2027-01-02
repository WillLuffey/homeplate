/* St. Bonaventure's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, glow, n, hall, tower, gallop, hound, stride, chant, far } = K;
  K.college('179', {
    glow: '#54261a', eyebrow: 'Merton\'s Heart', icon: 'wolf', neon: ['#ffd0a8', 'knot'],
    // Plassmann Hall's Florentine brick and tile, in a bend of the Allegheny.
    town: ['#140a06', '#ffe0a8', () => {
      const o = { c: '#b0603e', d: '#84442a', t: '#e6d8b8', r: '#a8402a' };
      return hall(20, 240, 510, { ...o, rt: 'hip', rh: 28, win: 'a', fl: 2, n: 9 }) + tower(116, 50, 390, { ...o, bel: 3, win: 'a', top: 'pyr', th: 30, slits: 1 }) + hall(760, 210, 520, { ...o, rt: 'hip', rh: 28, win: 'a', fl: 2, n: 8 });
    }, false],
    scene(S) {
      // A heart-shaped clearing on the mountain lights up, and the pack below it lifts its head.
      const beat = S.kf('0%,30%,60%,100%{opacity:.55}8%,38%{opacity:1}');
      far(S, P('M-20 600V470Q140 400 300 420Q460 330 640 380Q800 340 980 440V600Z', '#3a2a2e') + row(40, -10, 25, (x, i) => P(`M${x} 600L${x + 12} ${n(470 + (i % 5) * 14)}L${x + 24} 600Z`, '#24331f')) + `<g style="animation:${beat} 2s linear infinite">${glow(480, 424, 100, 70, '#ffb04a', 0.6)}${P('M480 480Q400 430 410 396Q430 362 480 396Q530 362 550 396Q560 430 480 480Z', '#ffd28a')}</g>`);
      S.wash('#54261a', 1.5);
      gallop(S, (k, i) => hound(k, 'wolf', { f: ['#9a8a7a', '#74685c', '#b8a89a'][i % 3], fd: ['#5c4e42', '#443a32', '#75675a'][i % 3], hi: '#4a3e36', ear: '#3a2e26', mask: '#f2e8da', chest: '#f2e8da', sock: '#e0d2c0', tip: '#2a211b', eye: '#f5c542' }), { w: 260, y: 440, count: 4, gap: 220, t: 0.38, gait: stride, dust: '#c9b090' });
      chant(S, ['LET’S GO', 'BONA’S!'], { y: 40, size: 80, colors: ['#ffd0a8', '#fff'], step: 12 });
      S.confetti(['#54261a', '#fdb726', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
