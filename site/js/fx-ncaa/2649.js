/* Toledo's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, hall, tower, stars, launch, W, H, LOOP, line, chant, text } = K;
  K.college('2649', {
    glow: '#15397f', eyebrow: 'Rocket launch', icon: 'rocket', neon: ['#ffe14d', 'comet'],
    // University Hall's Gothic tower in lannon stone, and the glass pylon of the Skyway bridge.
    town: ['#081430', '#ffe0a8', () => {
      const o = { c: '#c9bfa4', d: '#988f76', t: '#e0d8c0', r: '#5a6a7a' };
      return hall(10, 280, 500, { ...o, rt: 'hip', rh: 30, win: 'l', fl: 2, n: 12, gap: [104, 190] }) + tower(106, 80, 330, { ...o, bel: 2, bh: 80, win: 'l', clk: 1, top: 'pins', th: 50, slits: 1 }) + lancet(130, 540, 34, 60, '#2a2420') + P('M786 600L792 250H808L814 600Z', '#8fd0ff') + P('M800 250H808L814 600H802Z', '#4a90d0') + row(8, 0, 1, (_, i) => line(`M800 ${270 + i * 20}L${640 + i * 16} 560M800 ${270 + i * 20}L${960 - i * 16} 560`, '#c9d8ea', 2)) + R(600, 556, 380, 10, '#8d98ad');
    }, false],
    scene(S) {
      // Three, two, one: the whole battery goes, midnight blue and gold.
      S.wash('#ffce00', 1.1);
      launch(S, [420, 240, 600, 70, 770], { c: '#f4f6fa', t: '#ffce00', k: '#15397f', w: 112, at: 16, every: 9 });
      ['3', '2', '1'].forEach((t, i) => S.svg(text(480, 560, 170, '#ffe14d', t), 0, 0, W, H, `${S.kf(`0%,${3 + i * 4}%{opacity:0;scale:1.5}${4 + i * 4}%{opacity:1;scale:1}${7 + i * 4}%,100%{opacity:0;scale:.9}`)} ${LOOP}s linear infinite`, true, 'transform-origin:480px 500px;'));
      stars(S, 30, '#ffe9a0');
      chant(S, ['GO', 'ROCKETS!'], { y: 40, size: 84, colors: ['#ffe14d', '#fff'], at: 18, step: 12 });
      S.confetti(['#15397f', '#ffce00', '#fff'], 20);
    },
  });
})(window.HP.fxKit);
