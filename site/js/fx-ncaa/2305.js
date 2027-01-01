/* Kansas's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, clock, hills, W, H, LOOP, line, chant, text } = K;
  K.college('2305', {
    glow: '#0051ba', eyebrow: 'Rock Chalk', icon: 'basketball',
    neon: ['#ffc94a', 'M110 150Q300 100 490 150Q300 200 110 150ZM110 150L180 520Q300 560 420 520L490 150M140 300Q300 345 460 300M165 430Q300 470 435 430M210 180L240 538M300 190V545M390 180L360 538M300 100V20'],
    // The Memorial Campanile, Fraser Hall's twin red-roofed towers with their flags, and Allen Fieldhouse, up on Mount Oread.
    town: ['#06102e', '#ffd9a0', () => {
      const lime = '#d9c9a0';
      const hill = hills([[0, 548], [200, 528], [420, 566], [620, 560], [780, 530], [960, 548]], '#14240f');
      const campanile = R(106, 386, 60, 180, lime) + R(100, 376, 72, 14, '#efe2bc') + arch(120, 400, 13, 40, '#2a1c10') + arch(139, 400, 13, 40, '#2a1c10') + clock(136, 468, 14)
        + R(112, 344, 48, 34, lime) + row(3, 118, 13, (x) => arch(x, 350, 9, 26, '#2a1c10')) + R(108, 338, 56, 8, '#efe2bc') + P('M112 338L136 310L160 338Z', '#5f8a7c') + line('M136 310V296', '#efe2bc', 3) + arch(122, 524, 28, 42, '#2a1c10');
      const fraser = R(708, 476, 236, 100, lime) + P('M702 476L730 458H920L950 476Z', '#a8432c')
        + [736, 872].map((x) => R(x, 392, 44, 90, '#e4d5ac') + arch(x + 8, 404, 12, 30, '#2a1c10') + arch(x + 24, 404, 12, 30, '#2a1c10') + P(`M${x - 5} 392L${x + 22} 352L${x + 49} 392Z`, '#a8432c')
          + line(`M${x + 22} 352V318`, '#efe2bc', 3) + R(x + 23, 320, 30, 18, '#0051ba') + R(x + 23, 329, 30, 9, '#e8000d')).join('')
        + row(8, 718, 28, (x) => arch(x, 490, 13, 30, '#2a1c10') + arch(x, 536, 13, 30, '#ffd9a0'));
      const allen = P('M300 600V544Q480 478 660 544V600Z', '#8a7a5c') + line('M300 544Q480 478 660 544', '#efe2bc', 5) + R(372, 552, 216, 26, '#0051ba') + text(480, 571, 17, '#fff', 'ALLEN FIELDHOUSE') + row(7, 390, 28, (x) => arch(x, 582, 13, 18, '#1a1008'));
      return hill + campanile + fraser + allen;
    }, false],
    scene(S) {
      // "Rock Chalk, Jayhawk, KU!", slow and then rolling, while the crowd waves the wheat.
      S.wash('#0051ba', 1.6);
      const wave = S.kf('from{rotate:-13deg}to{rotate:13deg}');
      const grow = S.kf('0%,4%{translate:0 180px}18%,90%{translate:0 0}99%,100%{translate:0 180px}');
      const stalk = (x, h, d) => {
        let grains = '';
        for (let j = 0; j < 5; j++) grains += `<ellipse cx="${x - 7}" cy="${600 - h + j * 13}" rx="5" ry="10" transform="rotate(-30 ${x - 7} ${600 - h + j * 13})"/><ellipse cx="${x + 7}" cy="${600 - h + j * 13}" rx="5" ry="10" transform="rotate(30 ${x + 7} ${600 - h + j * 13})"/>`;
        return `<g style="transform-origin:${x}px 600px;animation:${wave} 1s ease-in-out ${d}s infinite alternate" fill="#f2c53d"><path d="M${x} 600V${600 - h}M${x} ${600 - h - 6}v-18" stroke="#d99a1e" stroke-width="4"/><ellipse cx="${x}" cy="${600 - h - 6}" rx="5" ry="11"/>${grains}</g>`;
      };
      let wheat = '';
      for (let x = 6; x < 960; x += 24) wheat += stalk(x, Math.round(x > 290 && x < 670 ? S.R(14, 24) : S.R(40, 86)), -(x / 520).toFixed(2));
      S.svg(wheat, 0, 0, W, H, `${grow} ${LOOP}s ease-out infinite`, true);
      S.rise('basketball', 5, 30, 48);
      chant(S, ['ROCK', 'CHALK'], { y: 6, size: 56, colors: ['#fff', '#fff'], at: 6, step: 12 });
      chant(S, ['JAY', 'HAWK'], { y: 74, size: 56, colors: ['#6fa8ff', '#6fa8ff'], at: 34, step: 12 });
      chant(S, ['K', 'U!'], { y: 402, size: 84, colors: ['#ff4256', '#ffc82d'], at: 62, step: 8 });
      S.confetti(['#0051ba', '#e8000d', '#ffc82d', '#fff'], 22);
    },
  });
})(window.HP.fxKit);
