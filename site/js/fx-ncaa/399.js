/* UAlbany's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, gallop, hound, chant } = K;
  K.college('399', {
    glow: '#4a2a8a', eyebrow: 'Great and purple', icon: 'dog-face', neon: ['#d8b8ff', 'M60 560V220H200V560M400 560V220H540V560M200 560H400M90 260H170M90 320H170M90 380H170M430 260H510M430 320H510M430 380H510M300 560V90M270 560V130M330 560V130'],
    // Edward Durell Stone's white podium and its tall slab towers, with the carillon over the fountain.
    town: ['#0c0618', '#ffe0a8', () => {
      const slab = (x, y) => R(x, y, 50, 600 - y, '#f0ece2') + row(5, x + 5, 9, (q) => R(q, y + 10, 4, 590 - y, '#4a4a5a')) + R(x - 3, y - 6, 56, 8, '#fff');
      return slab(30, 360) + slab(210, 390) + R(84, 530, 126, 70, '#f0ece2') + row(6, 90, 20, (x) => arch(x, 542, 13, 58, '#3a3a4e')) + R(700, 530, 280, 70, '#f0ece2') + row(14, 706, 20, (x) => arch(x, 542, 13, 58, '#3a3a4e')) + R(806, 300, 46, 300, '#f6f2e8') + row(4, 812, 10, (x) => R(x, 310, 4, 280, '#8a8678')) + P('M800 300L829 270L858 300Z', '#f6f2e8') + slab(900, 380);
    }, false],
    scene(S) {
      // Four fountains go up, and a dog the height of a doorway goes straight through them.
      S.wash('#6a3ac0', 1.2);
      [150, 370, 590, 810].forEach((x, i) => K.fountain(S, x, '#d8c8ff', 150));
      gallop(S, (k) => hound(k, { f: '#8d98ad', fd: '#5c667c', hi: '#c9d2de', ear: '#4a5468', collar: '#46166b', patch: 'M120 96Q150 86 176 104Q170 130 142 130Q120 120 120 96Z' }), { w: 470, y: 330, count: 1, t: 0.42, dust: '#d8c8ff' });
      chant(S, ['GO', 'GREAT', 'DANES!'], { y: 42, size: 76, colors: ['#d8b8ff', '#ffd87a', '#fff'], step: 10 });
      S.confetti(['#46166b', '#eeb211', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
