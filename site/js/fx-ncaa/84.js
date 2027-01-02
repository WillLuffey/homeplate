/* Indiana's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, trees, trim, bison, hall, tower, gallop, act, svg, chant } = K;
  K.college('84', {
    glow: '#970310', eyebrow: 'Hoo-hoo-hoo Hoosiers', icon: 'bison', neon: ['#ff6a72', 'gate'],
    // The Student Building's clock tower and the limestone arches of the Sample Gates.
    town: ['#20050a', '#ffe0a8', (S) => {
      const o = { c: '#a5502f', d: '#7c371f', t: '#d8ccb2', r: '#4a3436' }, l = '#d8ccb2', ld = '#b0a386';
      return hall(20, 210, 510, { ...o, rt: 'gable', rh: 50, win: 'a', fl: 1 }) + tower(40, 56, 330, { ...o, clk: 1, bel: 2, top: 'pyr', th: 76, slits: 2 })
        + [700, 880].map((x) => R(x, 440, 54, 160, l) + R(x + 42, 440, 12, 160, ld) + R(x - 5, 432, 64, 10, ld) + P(`M${x - 4} 432L${x + 27} 384L${x + 58} 432Z`, l) + lancet(x + 15, 462, 24, 60, '#3a2e22') + [x - 4, x + 48].map((a) => R(a, 408, 10, 26, l) + P(`M${a} 408l5 -16l5 16Z`, l)).join('')).join('') + P('M754 600V520Q816 420 880 520V600H866V530Q816 450 768 530V600Z', l) + trees(S, [[650, 44], [955, 40]], '#1c3a2c');
    }, false],
    scene(S) {
      // The herd runs under candy-striped bunting, with five banners let down one after another.
      S.wash('#970310', 1.1);
      [300, 390, 480, 570, 660].forEach((x, i) => act(S, svg(`${P('M0 0H70V104L35 124L0 104Z', '#b3121e', 'stroke="#fff" stroke-width="4"')}${row(3, 9, 21, (a) => R(a, 2, 9, 102, '#fff', 'opacity=".28"'))}${P('M35 26L42 46L63 46L46 58L52 78L35 66L18 78L24 58L7 46L28 46Z', '#fff')}`, 70, 124), 66, 117, [[0, x - 33, 200], [10 + i * 5, x - 33, 200], [17 + i * 5, x - 33, 372], [88, x - 33, 372], [97, x - 33, 200], [100, x - 33, 200]], { front: false }));
      gallop(S, (k) => bison(k), { w: 300, y: 408, count: 2, gap: 340, dust: '#d8b0a0' });
      trim(S, '#b3121e', '#fff');
      chant(S, ['HOO', 'HOO', 'HOO'], { y: 42, size: 84, colors: ['#fff', '#ff6a72', '#fff'], step: 9 });
      S.confetti(['#970310', '#fff'], 18);
    },
  });
})(window.HP.fxKit);
