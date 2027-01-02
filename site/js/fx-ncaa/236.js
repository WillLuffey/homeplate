/* Chattanooga's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, LIT, embers, engine, smoke, line, act, svg, chant, far } = K;
  K.college('236', {
    glow: '#8a5a0a', eyebrow: 'All aboard, Mocs', icon: 'railway-track', neon: ['#ffe08a', 'M90 470H510M90 430H510M140 400V500M220 400V500M300 400V500M380 400V500M460 400V500M150 400V240H330V180H290V150H400V180H370V240H450V400M190 280H260V340H190ZM420 240V130H380M420 130H460M450 320H510'],
    // Terminal Station's great brick arch, and Lookout Mountain behind the blue Walnut Street Bridge.
    town: ['#14100a', '#ffe0a8', () => R(20, 440, 300, 160, '#a8523a') + R(90, 370, 160, 230, '#a8523a') + R(84, 360, 172, 14, '#e6dcc4') + arch(104, 400, 132, 150, '#ffe0a8') + line('M170 390V550M126 430V550M214 430V550M104 480H236', '#7c3826', 6) + R(90, 548, 160, 52, '#7c3826') + row(3, 110, 48, (x) => arch(x, 556, 26, 44, '#2a1a14')) + [30, 262].map((x) => row(2, x, 28, (q) => arch(q, 470, 18, 50, LIT))).join('') + R(14, 432, 76, 10, '#e6dcc4') + R(250, 432, 76, 10, '#e6dcc4'), false],
    scene(S) {
      // The Choo Choo takes the curve under Lookout Mountain flat out, and the whistle is not a request.
      S.wash('#c08a1a', 1.2);
      far(S, P('M420 600V500L520 420L600 350L760 330L880 340L980 420V600Z', '#24402e') + P('M520 420L600 350L760 330L880 340L860 372L740 360L620 380Z', '#3a5a40') + R(330, 540, 640, 8, '#4a8ad0') + row(8, 340, 80, (x) => line(`M${x} 540L${x + 40} 490L${x + 80} 540M${x + 40} 490V540M${x + 40} 490H${x + 120}`, '#4a8ad0', 5)));
      act(S, svg(engine(S, { c: '#00386b', t: '#e0aa0f', red: '#e0aa0f' }), 420, 190), 560, 253, [[0, -700, 340], [5, -700, 340], [36, 190, 340], [62, 270, 340], [92, 1100, 340], [100, 1100, 340]]);
      smoke(S, ['#e8e0d0'], 12);
      embers(S, 480, 590, ['#ffd23f', '#ff8a1f'], 18, 260);
      chant(S, ['GO', 'MOCS!'], { y: 38, size: 98, colors: ['#ffe08a', '#8fc0ff'], step: 12 });
      S.confetti(['#00386b', '#e0aa0f', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
