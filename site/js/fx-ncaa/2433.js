/* UL Monroe's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, hall, smoke, orb, H, line, dot, act, svg, chant } = K;
  K.college('2433', {
    glow: '#700018', eyebrow: 'Ace high', icon: 'airplane', neon: ['#ffd08a', 'compass'],
    // The University Library's brick tower over Bayou DeSiard, and cypress at the water's edge.
    town: ['#1a060a', '#ffe0a8', () => hall(20, 240, 540, { c: '#b0603e', rt: 'flat', fl: 1, n: 9 }) + R(90, 330, 100, 270, '#b0603e') + R(170, 330, 20, 270, '#843f26') + row(5, 100, 15, (x) => arch(x, 346, 9, 200, '#ffe0a8')) + P('M84 330L140 300L196 330Z', '#3b4152') + [[720, 210], [800, 250], [880, 200]].map(([x, h]) => P(`M${x - 14} 600Q${x - 5} 560 ${x - 4} ${600 - h}H${x + 4}Q${x + 5} 560 ${x + 14} 600Z`, '#4a3a34') + P(`M${x - 64} ${640 - h}Q${x} ${556 - h} ${x + 64} ${640 - h}Q${x} ${620 - h} ${x - 64} ${640 - h}Z`, '#1f4a34') + row(7, x - 48, 16, (q) => line(`M${q} ${632 - h}v36`, '#7d9a80', 3))).join('') + R(620, 590, 360, 10, '#3a6a8a'), false],
    scene(S) {
      // Three warhawks drop out of the moon with their teeth showing and go over the bayou at treetop height.
      orb(S, 480, 400, 190, '#ffe0b0'); S.wash('#700018', 1.1);
      const prop = S.kf('0%,100%{scale:1 1}50%{scale:1 .12}');
      const p40 = `${P('M20 70L10 18Q30 12 48 24L90 66Z', '#5a5f3a')}${P('M14 78Q60 58 130 58Q160 34 206 36Q232 38 244 56Q300 54 344 64Q366 76 364 96Q350 124 300 126Q200 132 120 112Q50 98 14 78Z', '#767c4a')}${P('M14 78Q60 98 120 112Q200 132 300 126Q350 124 364 96Q300 108 220 104Q120 98 14 78Z', '#b8bda0')}${P('M138 58Q162 38 204 40Q226 42 238 56Z', '#9fd0ff')}${line('M168 41V57M200 40V56', '#4a5030', 3)}${P('M150 100L96 150L150 156L250 108Z', '#5a5f3a')}${P('M364 90Q340 92 300 84Q316 104 300 124Q344 122 364 96Z', '#8a0a1e')}${P('M304 86l8 12 7 -10 8 12 7 -9 8 10 6 -8zM302 122l6 -12 8 10 7 -10 8 8 7 -8 6 4z', '#fff')}${dot(330, 76, 7, '#fff')}${dot(332, 76, 3.5, '#15171d')}${P('M360 70Q384 80 384 86Q382 98 362 102Z', '#8a0a1e')}${R(380, 20, 6, 132, '#dfe5ee', `opacity=".8" style="transform-origin:383px 86px;animation:${prop} .12s linear infinite"`)}${dot(108, 86, 14, '#fff')}${P('M108 74l3.500 8h9l-7 5.500 2.500 8.500 -8 -5 -8 5 2.500 -8.500 -7 -5.500h9Z', '#1f3f8a')}`;
      [[0, 372, 380, -3], [9, 300, 440, 2], [16, 470, 440, -2]].forEach(([d, w, y, r]) => act(S, svg(p40, 390, 160), w, w * 0.41, [[0, -500, y - 160, 14], [4 + d, -500, y - 160, 14], [24 + d, 260, y, r], [34 + d, 420, y + 6, r], [54 + d, 1300, y - 180, -16], [100, 1300, y - 180, -16]]));
      smoke(S, ['#e8d8c8'], 8);
      chant(S, ['GO', 'WARHAWKS!'], { y: 40, size: 78, colors: ['#ffd08a', '#fff'], step: 12 });
      S.confetti(['#700018', '#ffc72c', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
