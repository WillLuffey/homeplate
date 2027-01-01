/* Marshall's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, bison, hall, tower, gallop, strikes, W, H, LOOP, line, text } = K;
  K.college('276', {
    glow: '#00b140', eyebrow: 'We are…', icon: 'bison', neon: ['#8fffb0', 'bridge'],
    // Old Main's brick towers, and the fountain that keeps a place for the seventy-five.
    town: ['#04200f', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d8b8', r: '#3b4152' };
      return hall(20, 260, 500, { ...o, rt: 'hip', rh: 30, win: 'a', fl: 2, n: 9 }) + tower(40, 54, 400, { ...o, bel: 2, top: 'battle', win: 'a', slits: 1 }) + tower(200, 46, 430, { ...o, bel: 2, top: 'pyr', th: 46, win: 'a' }) + P('M750 600V560Q760 480 800 430Q790 500 806 540Q812 470 820 410Q830 470 834 540Q850 500 840 430Q880 480 890 560V600Z', '#8a7040') + R(700, 588, 240, 12, '#c9ced8') + row(7, 720, 33, (x) => line(`M${x} 588Q${x} 540 ${Math.round(820 + (x - 820) * 0.3)} 560`, '#bfe8ff', 4));
    }, false],
    scene(S) {
      // Two words from one side, one from the other, and a thundering herd running underneath.
      S.wash('#00b140', 1.1);
      strikes(S, [90, 880], '#d0ffe0', { at: 14, every: 34 });
      gallop(S, (k) => bison(k), { w: 350, y: 374, count: 2, gap: 380, t: 0.42, dust: '#b8e0c0' });
      S.svg(text(480, 120, 92, '#fff', 'WE ARE…'), 0, 0, W, H, `${S.kf('0%,5%{opacity:0;scale:.7}8%,30%{opacity:1;scale:1}33%,48%{opacity:0}51%,66%{opacity:1;scale:1}69%,100%{opacity:0}')} ${LOOP}s linear infinite`, true, 'transform-origin:480px 100px;');
      S.svg(text(480, 130, 118, '#4dff8a', 'MARSHALL!'), 0, 0, W, H, `${S.kf('0%,32%{opacity:0;scale:1.5}36%,47%{opacity:1;scale:1}49%,68%{opacity:0;scale:1.5}72%,94%{opacity:1;scale:1}98%,100%{opacity:0}')} ${LOOP}s linear infinite`, true, 'transform-origin:480px 100px;');
      S.confetti(['#00b140', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
