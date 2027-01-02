/* Oral Roberts's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, drift, swoop, orb, line, chant } = K;
  K.college('198', {
    glow: '#002f60', eyebrow: 'Golden', icon: 'eagle', neon: ['#ffe08a', 'sundial'],
    // The Prayer Tower, two hundred feet of glass and gold with a flame on top.
    town: ['#04122a', '#ffe0a8', () => R(134, 260, 12, 340, '#c9ced8') + P('M110 600L130 420H150L170 600Z', '#8fb0d0') + `<ellipse cx="140" cy="360" rx="62" ry="14" fill="#e8b838"/>` + P('M78 360H202L176 420H104Z', '#4a7ab0') + row(7, 92, 16, (x) => line(`M${x} 362L${140 + (x - 140) * 0.55} 418`, '#e8f0ff', 3)) + P('M92 346L140 300L188 346Z', '#4a7ab0') + P('M140 262Q126 242 140 218Q154 242 140 262Z', '#ffb02e') + R(230, 510, 90, 90, '#d8a83a') + R(740, 420, 90, 180, '#d8a83a') + row(4, 748, 20, (x) => R(x, 430, 11, 165, '#8a6418')) + R(850, 360, 70, 240, '#d8a83a') + row(3, 858, 20, (x) => R(x, 372, 11, 224, '#8a6418')), false],
    scene(S) {
      // Everything here is gold at sundown: the towers, the glass, the bird.
      orb(S, 480, 460, 170, '#ffd23f', { rays: true }); S.wash('#e8b838', 1.1);
      swoop(S, { fe: '#ffd76a', ed: '#8a5a0a', tip: '#3a2a08', c1: '#e0a82a', c2: '#a87414', arm: '#6e4a10', armHi: '#ffd76a', tail: '#e0a82a', tailHi: '#ffe08a', chest: '#a87414', side: '#6e4a10', streak: '#ffd76a', hd: '#fff3cf', hdEdge: '#d8b04a', brow: '#c99a3a', bib: '#fff3cf', iris: '#0a3a7a' }, { w: 560 });
      drift(S, P('M15 0L18 12L30 15L18 18L15 30L12 18L0 15L12 12Z', '#ffe98a'), 30, 30, 26, { lo: 10, hi: 24, rise: true });
      chant(S, ['GO', 'GOLDEN!'], { y: 40, size: 88, colors: ['#fff', '#ffe08a'], step: 12 });
      S.confetti(['#002f60', '#e8b838', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
