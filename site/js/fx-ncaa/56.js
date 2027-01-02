/* Stetson's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, palmRow, W, H, LOOP, chant } = K;
  K.college('56', {
    glow: '#0a5a30', eyebrow: 'Hats off', icon: 'top-hat', neon: ['#a8ffc0', 'stetson'],
    // Elizabeth Hall's white cupola in DeLand, modelled on Independence Hall, and Palm Court's rows.
    town: ['#04160c', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#fff', r: '#5a4a44' };
      return hall(20, 290, 480, { ...o, rt: 'mansard', rh: 30, win: 'a', fl: 3, n: 11, gap: [130, 200] }) + tower(136, 58, 420, { ...o, win: 'a', top: 'flat' }) + tower(146, 38, 340, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 32 }) + palmRow([[700, 170], [760, 220], [830, 170], [900, 220], [950, 160]]);
    }, false],
    scene(S) {
      // The hat maker put his name on the school, so the school throws the hat. It is a ten-thousand-gallon hat.
      S.wash('#0a8a4a', 1.2);
      const spin = S.kf('0%,6%{translate:0 330px;rotate:0deg}16%{translate:0 0;rotate:0deg}24%{translate:0 20px;rotate:-6deg}36%{translate:0 -70px;rotate:180deg}48%{translate:0 10px;rotate:360deg}52%,88%{translate:0 0;rotate:360deg}97%,100%{translate:0 330px;rotate:360deg}'), gust = S.kf('0%,100%{rotate:-3deg}50%{rotate:3deg}');
      S.svg(`<g style="transform-origin:480px 490px;animation:${spin} ${LOOP}s ease-in-out infinite"><g style="transform-origin:480px 560px;animation:${gust} 1.4s ease-in-out infinite">${P('M210 512Q250 590 480 590T750 512Q720 560 480 552T210 512Z', '#b8925a')}${P('M210 512Q196 486 232 490Q330 536 480 536T728 490Q764 486 750 512Q700 568 480 568T210 512Z', '#e8cc96')}${P('M352 526Q356 420 392 386Q420 364 452 384Q480 398 508 384Q540 364 568 386Q604 420 608 526Q480 552 352 526Z', '#dcbc82')}${P('M480 398Q508 384 540 366Q560 372 568 386Q604 420 608 526Q560 538 500 540Q540 460 480 398Z', '#c09a60')}${P('M350 496Q480 526 610 496L609 526Q480 552 351 526Z', '#0a6a3a')}${P('M570 502L596 486L592 526L570 530Z', '#e8c84a')}</g></g>`, 0, 0, W, H, '', false);
      S.fall('top-hat', 8, 26, 44);
      chant(S, ['GO', 'HATTERS!'], { y: 38, size: 90, colors: ['#a8ffc0', '#fff'], step: 12 });
      S.confetti(['#006747', '#c6c6c6', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
