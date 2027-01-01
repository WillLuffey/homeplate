/* Oregon's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, arch, row, lights, trees, strikes, line, dot, act, svg, chant, text } = K;
  K.college('2483', {
    glow: '#157a3a', eyebrow: 'It never rains at Autzen', icon: 'duck',
    neon: ['#4dff8a', 'M190 40L290 210H240L330 360H270L370 500H210V580H170V500H10L110 360H50L140 210H90ZM440 130L520 270H480L555 390H510L590 500H460V580H420V500'],
    // Autzen Stadium's low bowl in its grassy berm, University Hall's twin mansard towers, and Spencer Butte behind.
    town: ['#04180f', '#fee123', (S) => {
      const hall = R(44, 486, 200, 114, '#c9c0ac') + R(62, 420, 56, 70, '#d8d0bc') + R(170, 420, 56, 70, '#d8d0bc') + P('M56 420L72 372H108L124 420ZM164 420L180 372H216L232 420Z', '#3f4a5c')
        + line('M90 372V354M198 372V354', '#d8d0bc', 3) + R(118, 458, 52, 30, '#bfb6a2') + P('M114 458L144 434L174 458Z', '#3f4a5c')
        + arch(80, 440, 20, 36, '#2a3a2a') + arch(188, 440, 20, 36, '#2a3a2a') + row(7, 54, 27, (x) => arch(x, 502, 13, 34, '#2a3a2a') + arch(x, 552, 13, 34, '#fee123'));
      const autzen = P('M640 600Q690 536 730 536H900Q930 540 960 570V600Z', '#1c5a32') + P('M700 540L678 482Q815 508 952 482L930 540Z', '#8f97a6')
        + line('M678 482Q815 508 952 482', '#fee123', 6) + row(7, 712, 34, (x) => line(`M${x} 500L${x + 2} 536`, '#3f4a5c', 4)) + text(815, 574, 21, '#fee123', 'AUTZEN') + lights(668, 440) + lights(950, 440);
      return hall + autzen + trees(S, [[282, 22], [652, 26]], '#0d3a22');
    }, false],
    scene(S) {
      // It never rains at Autzen Stadium: a storm breaks anyway, and a skein of mallards comes in low through it.
      S.wash('#154733', 1.4);
      const rain = S.kf('from{translate:60px -700px}to{translate:-60px 700px}');
      for (let i = 0; i < 46; i++) S.add(`<i style="position:absolute;left:${Math.round(S.R(-40, 1000))}px;top:0;width:3px;height:${Math.round(S.R(40, 90))}px;border-radius:2px;background:linear-gradient(transparent,#9fe0c0);rotate:5deg;animation:${rain} ${S.R(0.6, 1.1).toFixed(2)}s linear -${S.R(0, 1).toFixed(2)}s infinite"></i>`);
      strikes(S, [250, 690], '#fee123', { at: 20, every: 34 });
      const flap = S.kf('0%,100%{transform:scaleY(1)}50%{transform:scaleY(-.7)}');
      const wing = (o) => `<g style="transform-origin:150px 104px;animation:${flap} .36s ease-in-out ${o}s infinite">${P('M182 100Q170 20 84 -14Q60 -18 52 -6Q70 8 72 22Q84 26 88 42Q100 46 104 62Q116 66 122 104Z', '#7d6a58')}${P('M182 100Q170 40 118 10Q120 60 122 104Z', '#a8957c')}${P('M108 62L150 82L146 100L122 100Z', '#2f5fd0')}${P('M104 56L150 78M122 104L148 102', 'none', 'stroke="#fff" stroke-width="5"')}</g>`;
      const mallard = (i) => svg(`<g opacity=".92" transform="translate(16 4)">${wing(-0.04 - i * 0.11)}</g>${P('M20 112L60 96Q120 84 190 92Q226 100 230 116Q200 144 130 142Q76 138 48 124L16 126Z', '#d9d2c4')}${P('M20 112L60 96L78 112L48 124L16 126Z', '#1d1d26')}${P('M172 92Q214 92 234 84L246 104Q222 132 178 136Q160 116 172 92Z', '#6e3b22')}${P('M228 84L240 80L252 104L242 110Z', '#fff')}${P('M236 82Q258 62 284 72Q298 82 292 96Q272 106 248 106Z', '#0f6b45')}${P('M240 84Q262 68 282 76Q264 82 246 100Z', '#3fae7a')}${P('M288 80Q312 86 328 92Q322 102 292 98Z', '#fee123')}${dot(276, 82, 4, '#0b0705')}${wing(-i * 0.11)}`, 330, 150);
      [[300, 372, 320], [60, 420, 230], [90, 330, 210], [-130, 470, 190], [-120, 300, 170]].forEach(([dx, y, w], i) => act(S, mallard(i), w, Math.round(w * 0.455), [[0, dx - 1100, y + 90, -8], [6, dx - 1100, y + 90, -8], [34, dx, y, -4], [50, dx + 60, y - 12, 0], [66, dx + 90, y + 8, 2], [96, dx + 1500, y - 190, -12], [100, dx + 1500, y - 190, -12]], { ease: 'ease-in-out' }));
      chant(S, ['IT', 'NEVER', 'RAINS'], { y: 40, size: 76, colors: ['#fee123', '#4dff8a', '#fff'], step: 11 });
      S.confetti(['#154733', '#fee123', '#fff'], 16);
    },
  });
})(window.HP.fxKit);
