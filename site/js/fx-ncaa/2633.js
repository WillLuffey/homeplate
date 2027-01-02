/* Tennessee's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, clock, hills, glow, gallop, hound, stride, W, H, LOOP, line, dot, chant, far } = K;
  K.college('2633', {
    glow: '#ff8200', eyebrow: 'Rocky Top', icon: 'dog-face',
    neon: ['#ff9a2a', 'M200 270a140 140 0 1 0 1 0M200 310a100 100 0 1 0 1 0M272 322L470 124M308 358L506 160M470 124L480 70L545 50L560 65L540 130L506 160M482 100L450 80M512 68L492 36M542 112L574 124M165 445L505 110M178 425a12 12 0 1 0 1 0'],
    // Ayres Hall's collegiate Gothic tower on the Hill, Knoxville's gold Sunsphere and the Henley Street Bridge.
    town: ['#1c0f04', '#ffd9a0', () => {
      const brick = '#9c4a2a', stone = '#e0d3b4';
      const ayres = hills([[0, 540], [90, 516], [210, 514], [330, 560], [420, 600]], '#15240f') + R(40, 470, 190, 56, brick) + row(6, 50, 30, (x) => lancet(x, 482, 12, 32, '#ffd9a0'))
        + R(104, 380, 62, 144, brick) + R(98, 372, 12, 152, '#b35a34') + R(160, 372, 12, 152, '#b35a34') + lancet(122, 394, 26, 54, stone) + lancet(127, 402, 16, 42, '#2a1408') + clock(135, 472, 13)
        + row(4, 98, 20, (x) => R(x, 356, 12, 18, stone)) + R(96, 370, 78, 8, stone) + P('M98 356L104 336L110 356ZM160 356L166 336L172 356Z', stone) + lancet(124, 496, 22, 28, '#2a1408');
      const sphere = '<g>' + line('M826 600L840 436M874 600L860 436M850 600V436M830 560L866 512M870 560L834 512M834 512L862 470M866 512L838 470', '#8d98ad', 4)
        + glow(850, 392, 62, 62, '#ffb020', 0.55) + dot(850, 392, 50, '#d99a1e') + row(5, 814, 18, (x) => line(`M${x} ${392 - Math.sqrt(2500 - (x - 850) ** 2)}V${392 + Math.sqrt(2500 - (x - 850) ** 2)}`, '#ffe08a', 1.5))
        + line('M804 374H896M800 392H900M804 410H896', '#ffe08a', 1.5) + '</g>';
      const bridge = line('M560 548H960', stone, 9) + row(5, 566, 80, (x) => `<path d="M${x} 600Q${x + 40} 536 ${x + 80} 600" fill="none" stroke="${stone}" stroke-width="7"/>`);
      return ayres + bridge + sphere;
    }, false],
    scene(S) {
      // Rocky Top: the Smokies at dusk and a bluetick coonhound running the checkerboard end zone.
      far(S, '<path d="M-20 600V452Q90 380 190 440Q290 350 400 430Q500 372 600 436Q720 340 840 430Q910 400 980 430V600Z" fill="#3a4a7a" opacity=".8"/><path d="M-20 600V500Q120 430 260 500Q380 440 520 500Q660 446 780 500Q880 462 980 496V600Z" fill="#25345c"/>');
      const roll = S.kf('0%,4%{translate:0 140px}16%,88%{translate:0 0}98%,100%{translate:0 140px}');
      S.svg(`<rect y="520" width="960" height="80" fill="#fff"/>${row(4, 0, 1, (_, r) => row(25, 0, 40, (x, i) => ((i + r) % 2 ? '' : R(x, 520 + r * 20, 40, 20, '#ff8200'))))}`, 0, 0, W, H, `${roll} ${LOOP}s ease-out infinite`);
      const ticks = row(60, 0, 1, (_, i) => dot(Math.round(S.R(66, 310)), Math.round(S.R(60, 166)), 2 + (i % 3) * 0.9, '#2c3a5a'));
      gallop(S, (k) => hound(k, 'coonhound', { f: '#9fb0cc', fd: '#3c4a68', hi: '#1f2636', ear: '#1a2030', sock: '#c98a4a', mask: '#c98a4a', tip: '#fff', collar: '#ff8200', marks: P('M124 70H214Q226 104 200 118Q156 128 132 110Z', '#1f2636') + ticks }), { w: 400, y: 350, dust: '#ffb060', t: 0.42, gait: stride });
      S.rise('musical-note', 8, 24, 44);
      chant(S, ['ROCKY', 'TOP!'], { y: 40, size: 84, colors: ['#ff8200', '#fff'], step: 10 });
      S.confetti(['#ff8200', '#fff', '#58595b'], 22);
    },
  });
})(window.HP.fxKit);
