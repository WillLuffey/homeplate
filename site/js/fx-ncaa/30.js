/* USC's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, glow, hall, tower, palmRow, up, gallop, horse, plant, swordOf, chant } = K;
  K.college('30', {
    glow: '#9d2235', eyebrow: 'Fight on!', icon: 'helmet', neon: ['#ffd24d', 'swords'],
    // The Coliseum's peristyle with its torch lit, and Bovard's campanile.
    town: ['#1c0509', '#ffe0a8', () => {
      const l = '#d8c4a0', ld = '#a89470';
      return R(560, 440, 400, 160, l) + R(552, 430, 410, 14, ld) + R(724, 400, 76, 200, l) + R(718, 392, 88, 12, ld) + row(5, 574, 29, (x) => arch(x, 470, 21, 130, '#3a1a14')) + row(5, 814, 29, (x) => arch(x, 470, 21, 130, '#3a1a14')) + arch(740, 460, 44, 140, '#3a1a14') + R(752, 356, 20, 38, '#8a6636') + P('M742 356H782L774 344H750Z', '#c9a46a')
        + tower(50, 62, 320, { c: '#a5502f', d: '#7c371f', t: '#e6d2ae', r: '#a8482f', bel: 2, bh: 56, top: 'pyr', th: 26, slits: 3 }) + hall(112, 130, 510, { c: '#a5502f', t: '#e6d2ae', r: '#a8482f', win: 'a' }) + palmRow([[20, 120], [270, 140]], '#1c3a2c');
    }, false],
    scene(S) {
      // The drum major's sword goes into the turf and a white horse takes the field under the lit torch.
      S.wash('#9d2235', 1.2);
      const lick = S.kf('from{scale:1 .8}to{scale:.9 1.2}');
      up(S, `<g style="transform-origin:762px 350px;animation:${lick} .25s ease-in-out infinite alternate">${glow(762, 320, 70, 60, '#ff8a1f', 0.8)}${P('M744 348Q730 312 760 272Q764 300 782 308Q796 330 780 348Z', '#ff7a18')}${P('M752 348Q746 322 762 300Q776 322 772 348Z', '#ffe88a')}</g>`);
      plant(S, swordOf('#f4f7fb', '#b8c2d2', '#ffc72c', '#9d2235'), 104, 480, { at: 8, h: 240, from: -1, lean: 3, lit: '#ffd23f' });
      gallop(S, (k) => horse(k, { f: '#fbf8f2', fd: '#cfc6b6', hi: '#fff', mane: '#e9e2d2', tack: '#9d2235' }), { w: 330, y: 388, dust: '#ffc72c', t: 0.44 });
      chant(S, ['FIGHT', 'ON!'], { y: 38, size: 92, colors: ['#ffd24d', '#fff'], step: 12 });
      S.confetti(['#9d2235', '#ffc72c', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
