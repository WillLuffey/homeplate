/* Virginia's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, trees, portico, dome, gallop, horse, clash, line, chant } = K;
  K.college('258', {
    glow: '#f84c1e', eyebrow: 'Wahoowa!', icon: 'crossed-swords', neon: ['#ffa07a', 'feather'],
    // Jefferson's Rotunda at the head of the Lawn, and one of his serpentine garden walls.
    town: ['#10162a', '#ffe0a8', (S) => {
      const w = '#f6f0e2', b = '#a5502f';
      return R(60, 450, 170, 150, b) + dome(145, 470, 82, { c: '#e9eef2', t: b, drum: 34, lan: 0, pin: '#e9eef2' }) + portico(92, 106, 482, { c: w, d: '#8a4028', cols: 6, h: 36 }) + [66, 212].map((x) => R(x, 500, 14, 30, '#ffe0a8') + R(x, 550, 14, 30, '#3a1a12')).join('') + R(20, 548, 40, 52, b) + R(230, 548, 46, 52, b)
        + `<path d="M640 590Q672 548 704 590T768 590T832 590T896 590T960 590" fill="none" stroke="#a5502f" stroke-width="44"/><path d="M640 568Q672 526 704 568T768 568T832 568T896 568T960 568" fill="none" stroke="#d8c8a8" stroke-width="6"/>` + trees(S, [[700, 74], [860, 88]], '#1c4030');
    }, false],
    scene(S) {
      // Sabres cross over the Lawn and a cavalier's horse comes through beneath them at the gallop.
      S.wash('#f84c1e', 1.3);
      const sabre = `${P('M30 96Q-6 240 52 420Q80 290 62 96Z', '#e9eef5')}${P('M46 96Q20 250 52 420Q80 290 62 96Z', '#aab4c8')}${P('M22 84H78V98H22Z', '#e8b838')}${line('M76 90Q110 50 62 12', '#e8b838', 9)}${R(40, 10, 18, 78, '#232d4b')}`;
      clash(S, sabre, 104, { h: 300, y: 262, sparks: ['#fff', '#ffa07a'] });
      gallop(S, (k) => horse(k, { f: '#8a4a26', fd: '#5e3018', tack: '#f84c1e', sock: '#fffaf0', blaze: '#fffaf0' }), { w: 340, y: 386, dust: '#ffc0a0' });
      chant(S, ['WAHOO', 'WA!'], { y: 40, size: 88, colors: ['#ffa07a', '#fff'], step: 12 });
      S.confetti(['#232d4b', '#f84c1e', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
