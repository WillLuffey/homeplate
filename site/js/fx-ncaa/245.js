/* Texas A&M's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, columns, lights, hall, dome, stand, cardStunt, guns, chant } = K;
  K.college('245', {
    glow: '#500000', eyebrow: 'The 12th Man', icon: 'trumpet', neon: ['#ff8f8f', 'boot'],
    // The Academic Building's copper dome, the Century Oak's long low limbs and the decks of Kyle Field.
    town: ['#1a0406', '#ffe0a8', (S) => hall(20, 260, 490, { c: '#c9a67e', t: '#efe2c8', r: '#8a6a4e', rt: 'flat', fl: 3, n: 11, gap: [110, 190] }) + R(106, 470, 88, 130, '#d8b88e') + columns(6, 110, 484, 15, 100, 7, '#efe2c8') + dome(150, 470, 40, { c: '#6fa08a', t: '#efe2c8', drum: 26 }) + P('M300 600Q316 560 304 536Q250 524 236 546Q270 506 312 516Q330 500 360 520Q400 500 430 530Q390 524 340 540Q332 572 344 600Z', '#3a2a1e') + `<g fill="#1f4a33">${[[250, 520, 26], [290, 498, 32], [336, 490, 34], [384, 500, 30], [420, 518, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`
      + stand(S, 660, 965, 560, 360, ['#500000', '#500000', '#fff'], '#4a3a3a') + lights(700, 330) + lights(900, 290), false],
    scene(S) {
      // The whole student section stands, sways one way and then the other, and turns its cards; the cannon answers.
      S.wash('#500000', 1.8);
      S.add(`<div style="position:absolute;inset:0;animation:${S.kf('0%,100%{translate:-26px 0}50%{translate:26px 0}')} 1.5s ease-in-out infinite">${(cardStunt(S, '12TH MAN', '#500000', '#fff', { cs: ['#500000', '#6e1a1a'] }), S.front.pop())}</div>`, true);
      guns(S, { c: '#2a2e38', d: '#15171d', w: '#500000', xs: [-40], whens: [30, 62] });
      chant(S, ["GIG 'EM", 'AGGIES!'], { y: 40, size: 78, colors: ['#fff', '#ff8f8f'], step: 14 });
      S.confetti(['#500000', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
