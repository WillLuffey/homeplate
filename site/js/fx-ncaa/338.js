/* Kennesaw State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, swoop, orb, W, H, chant, far } = K;
  K.college('338', {
    glow: '#2a2408', eyebrow: 'Hooty hoo!', icon: 'owl', neon: ['#ffe14d', 'oak'],
    // Kennesaw Hall, and the long hump of Kennesaw Mountain behind the campus.
    town: ['#0c0c10', '#ffe0a8', () => hall(20, 260, 480, { c: '#a8604a', t: '#e6e0d0', rt: 'flat', fl: 3, n: 11, gap: [106, 196] }) + R(104, 450, 94, 150, '#e6e0d0') + R(118, 470, 66, 130, '#3a4a6a') + row(3, 120, 22, (x) => R(x, 470, 3, 130, '#e6e0d0')) + P('M96 450L151 416L206 450Z', '#e6e0d0') + hall(740, 220, 500, { c: '#a8604a', rt: 'flat', fl: 2, n: 8 }), false],
    scene(S) {
      // Two notes from the dark under the mountain. Everyone within a mile hoots back.
      far(S, P('M-20 600V500Q180 470 330 400Q470 320 600 400Q760 480 980 500V600Z', '#26365a'));
      orb(S, 720, 380, 90, '#ffe9a0'); S.wash('#ffc629', 0.9);
      swoop(S, { owl: true, hd: '#5a4a34', hdEdge: '#15110a', bib: '#f0dca8', iris: '#ffc629', c1: '#f0dca8', c2: '#5a4a34', fe: '#5a4a34', ed: '#15110a', tip: '#33281a', arm: '#33281a', armHi: '#f0dca8', tail: '#5a4a34', tailHi: '#f0dca8', band: '#33281a', chest: '#f0dca8', side: '#5a4a34', streak: '#33281a' }, { w: 640, y: 268 });
      const wv = S.kf('0%{scale:.3;opacity:0}20%{opacity:.8}100%{scale:2.6;opacity:0}');
      [0, 0.5, 1].forEach((d) => S.svg(`<circle cx="480" cy="500" r="130" fill="none" stroke="#ffe14d" stroke-width="5"/>`, 0, 0, W, H, `${wv} 1.5s ease-out -${d}s infinite`, false, 'transform-origin:480px 500px;'));
      chant(S, ['HOOTY', 'HOO!'], { y: 38, size: 92, colors: ['#ffe14d', '#fff'], step: 12 });
      S.confetti(['#ffc629', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
