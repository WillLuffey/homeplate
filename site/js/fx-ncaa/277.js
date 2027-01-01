/* West Virginia's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, row, hills, volley, n, hall, tower, drift, LOOP, line, dot, chant, far } = K;
  K.college('277', {
    glow: '#002855', eyebrow: 'Country roads', icon: 'banjo', neon: ['#ffd24d', 'lantern'],
    // Woodburn Hall's brick clock tower, and the New River Gorge's single steel arch.
    town: ['#0a1430', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#d8c8a4', r: '#3b4152' };
      return hall(10, 240, 490, { ...o, rt: 'mansard', rh: 40, win: 'a', fl: 3, n: 9, dorm: 5 }) + tower(104, 50, 350, { ...o, clk: 1, bel: 2, slits: 1, top: 'dome', th: 60 }) + `<path d="M640 600Q800 380 960 600" fill="none" stroke="#8a5a44" stroke-width="12"/>${R(620, 452, 345, 10, '#a8705a')}${row(9, 660, 35, (x) => line(`M${x} 460V${n(600 - 110 * (1 - ((x - 800) / 160) ** 2))}`, '#8a5a44', 4))}`;
    }, false],
    scene(S) {
      // Blue ridge on blue ridge, and a road home winding up through them with its lights on.
      far(S, hills([[0, 400], [180, 340], [360, 390], [560, 320], [760, 380], [960, 330]], '#2c4a86') + hills([[0, 470], [220, 420], [430, 460], [640, 400], [820, 450], [960, 420]], '#1f3668') + hills([[0, 540], [260, 500], [520, 530], [760, 500], [960, 530]], '#15274e'));
      S.wash('#eaaa00', 1.8);
      const draw = S.kf('0%,4%{stroke-dashoffset:1000}46%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}'), road = 'M420 620Q560 590 560 560T430 510T540 462T460 420T510 386';
      S.svg(`<g fill="none" stroke-linecap="round">${[['#ffcb2e', 34, 0.25], ['#3a3f52', 24, 1], ['#ffd24d', 4, 1]].map(([c, w, o2]) => `<path d="${road}" stroke="${c}" stroke-width="${w}" opacity="${o2}" pathLength="1000" stroke-dasharray="1000" style="animation:${draw} ${LOOP}s ease-in-out infinite"/>`).join('')}</g>`);
      drift(S, dot(10, 10, 6, '#ffe98a') + dot(10, 10, 10, 'rgba(255,233,138,.3)'), 20, 20, 26, { lo: 10, hi: 20, rise: true, dur: [5, 9] });
      volley(S, 250, 430, [30, 62]);
      chant(S, ['COUNTRY', 'ROADS'], { y: 40, size: 82, colors: ['#ffd24d', '#fff'], step: 14 });
      S.confetti(['#eaaa00', '#002855'], 14);
    },
  });
})(window.HP.fxKit);
