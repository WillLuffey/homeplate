/* Dayton's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, dome, arena, line, act, svg, chant } = K;
  K.college('2168', {
    glow: '#004b8d', eyebrow: 'First in flight', icon: 'small-airplane', neon: ['#9fd0ff', 'gearwheel'],
    // The blue-domed Chapel of the Immaculate Conception on its hill, over the brothers' home town.
    town: ['#061a30', '#ffe0a8', () => P('M-20 600V560Q150 510 330 566L380 600Z', '#1f4a3a') + `<g transform="translate(0 -40)">${hall(60, 180, 500, { c: '#a8523a', t: '#f6f0e2', rt: 'gable', rh: 40, win: 'a', fl: 1, n: 6 })}${tower(122, 56, 430, { c: '#f6f0e2', d: '#cfc8b4', t: '#f6f0e2', bel: 3, bh: 44, win: 'a', top: 'flat' })}${dome(150, 430, 30, { c: '#3a86d0', t: '#f6f0e2', drum: 12 })}${line('M150 378V350M140 360H160', '#e8c474', 4)}</g>` + P('M-20 600V588Q160 548 380 600Z', '#2a5a44') + arena(700, 260, 480, { c: '#8a3a2a', name: 'DAYTON', size: 26 }), false],
    scene(S) {
      // Spruce, muslin and bicycle chain: twelve seconds that changed everything, flown again in lights.
      S.wash('#004b8d', 1.4);
      const prop = S.kf('0%,100%{scale:1 1}50%{scale:.1 1}'), rock = S.kf('0%,100%{rotate:-3deg;translate:0 0}50%{rotate:4deg;translate:0 -14px}');
      const flyer = `${P('M30 70H430L440 84H20Z', '#f4ead2')}${P('M30 70H430L432 74H28Z', '#fffaf0')}${row(7, 46, 60, (x) => line(`M${x} 84V176`, '#a8713f', 5))}${row(6, 46, 60, (x) => line(`M${x} 84L${x + 60} 176M${x + 60} 84L${x} 176`, '#c9b48a', 1.5))}${P('M20 176H440L430 190H30Z', '#e6d8b4')}${R(180, 150, 70, 26, '#5a3a22')}${P('M440 128L520 110V120L440 140Z', '#a8713f')}${P('M500 96H560L556 108H500ZM500 128H560L556 140H500Z', '#f4ead2')}${line('M506 108V128M550 108V128', '#a8713f', 4)}${P('M-60 96H-20V150H-60Z', '#f4ead2')}${line('M-20 120H40M-20 140H40', '#a8713f', 4)}${line('M120 190V214H360V190', '#a8713f', 5)}${[130, 330].map((x) => `<g style="transform-origin:${x}px 130px;animation:${prop} .14s linear infinite">${P(`M${x - 52} 124Q${x} 134 ${x + 52} 126L${x + 52} 136Q${x} 128 ${x - 52} 134Z`, '#8a5632')}</g>`).join('')}`;
      act(S, `<div style="width:100%;height:100%;animation:${rock} 2.4s ease-in-out infinite">${svg(flyer, 560, 220)}</div>`, 430, 169, [[0, -620, 440, 0], [4, -620, 440, 0], [24, 180, 400, -3], [44, 290, 376], [62, 330, 380], [84, 1200, 200, -12], [100, 1200, 200, -12]], { front: false });
      S.fall('feather', 6, 20, 34, [2, 3], 120, false);
      chant(S, ['GO', 'DAYTON', 'FLYERS!'], { y: 42, size: 72, colors: ['#9fd0ff', '#fff', '#ff9aa8'], step: 9 });
      S.confetti(['#004b8d', '#ce1141', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
