/* Liberty's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, portico, dome, up, swing, blaze, line, dot, chant, burst, far, text, ridge } = K;
  K.college('2335', {
    glow: '#0a254e', eyebrow: 'Let it ring', icon: 'bell', neon: ['#ffb0b0', 'torch'],
    // The Freedom Tower's gold dome, tallest building in Lynchburg, below the monogram on the mountain.
    town: ['#071026', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#f6f0e2' };
      return hall(20, 250, 510, { ...o, rt: 'flat', fl: 2, n: 10, gap: [98, 198] }) + R(98, 440, 100, 160, o.c) + R(106, 320, 84, 126, o.c) + R(170, 320, 20, 126, o.d) + row(4, 110, 20, (x) => R(x, 320, 7, 126, o.t) + R(x, 450, 7, 150, o.t)) + R(98, 310, 100, 12, o.t) + R(116, 262, 64, 48, o.t) + row(3, 122, 19, (x) => arch(x, 268, 13, 42, '#2a2420')) + dome(148, 256, 32, { c: '#e8b838', drum: 8, t: o.t }) + hall(720, 240, 490, { ...o, rt: 'flat', fl: 2, n: 9, gap: [800, 880] }) + portico(804, 72, 480, { cols: 4, h: 28 });
    }, false],
    scene(S) {
      // A great cracked bell swings over the ridge and every stroke of it throws fire.
      far(S, P('M-20 600V470Q200 440 400 380Q600 320 760 400Q880 450 980 460V600Z', '#2a3f66') + text(640, 430, 54, '#e9eef5', 'LU'));
      S.wash('#c8102e', 1.2);
      up(S, `<g style="transform-origin:480px 372px;animation:${swing(S, 17, 1.5)}">${R(420, 364, 120, 20, '#5a3a22')}${P('M446 384Q440 420 418 462Q392 510 380 544H580Q568 510 542 462Q520 420 514 384Z', '#b07a2e')}${P('M514 384Q520 420 542 462Q568 510 580 544H546Q520 470 500 384Z', '#7a4e18')}${line('M392 520H568M428 440H532M434 430H526', '#e0b05a', 5)}${line('M506 544L512 512L500 490L510 462', '#2a1a0a', 5)}${dot(480, 558, 16, '#3a2a1a')}</g>`, true, 340);
      blaze(S, 130, 200); blaze(S, 830, 200);
      [14, 30, 46, 62].forEach((a) => burst(S, 480, 540, ['#ffd23f', '#ff6a1f', '#fff'], a, 9, 260));
      chant(S, ['LIBERTY', 'FLAMES'], { y: 40, size: 80, colors: ['#fff', '#ff8a8a'], step: 12 });
      S.confetti(['#0a254e', '#c8102e', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
