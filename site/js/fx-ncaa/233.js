/* South Dakota's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, row, hall, tower, loom, wolf, orb, W, H, line, chant, far } = K;
  K.college('233', {
    glow: '#ad0000', eyebrow: 'Howl, South Dakota', icon: 'wolf', neon: ['#ffb0a8', 'plow'],
    // Old Main's Sioux quartzite walls and domed tower in Vermillion.
    town: ['#14060a', '#ffe0a8', () => {
      const o = { c: '#b06a6a', d: '#834848', t: '#e0b8b0', r: '#4a3a44' };
      return hall(20, 260, 500, { ...o, rt: 'hip', rh: 44, win: 'a', fl: 3, n: 9 }) + tower(118, 64, 400, { ...o, bel: 2, win: 'a', top: 'dome', th: 40 }) + P('M680 600V540Q820 470 960 540V600Z', '#e9eef5') + row(20, 640, 17, (x) => line(`M${x} 600Q${x + 4} 580 ${x + 8} 566`, '#d8a84a', 3));
    }, false],
    scene(S) {
      // Ears first, over the edge of the Badlands. Then the song starts and every dog in the county joins in.
      orb(S, 480, 400, 170, '#ffe0c0');
      far(S, P('M-20 600V520L50 480L90 520L140 460L190 530L250 470L310 540L370 490L430 540L500 480L560 540L620 490L690 540L760 470L820 530L880 480L980 520V600Z', '#9a6a5a'));
      S.wash('#ad0000', 1.2);
      loom(S, (a) => wolf(a, { f: '#c09468', fd: '#8a6440', m: '#fff3e0', k: '#4a3422', iris: '#ffc72e', ear: '#e8b8a0' }), { scale: 0.44 });
      const wv = S.kf('0%{scale:.3;opacity:0}20%{opacity:.8}100%{scale:2.6;opacity:0}');
      [0, 0.6, 1.2].forEach((d) => S.svg('<circle cx="480" cy="560" r="130" fill="none" stroke="#ffb0a8" stroke-width="5"/>', 0, 0, W, H, `${wv} 1.8s ease-out -${d}s infinite`, false, 'transform-origin:480px 560px;'));
      chant(S, ['GO', '’YOTES!'], { y: 38, size: 92, colors: ['#ffb0a8', '#fff'], step: 12 });
      S.confetti(['#ad0000', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
