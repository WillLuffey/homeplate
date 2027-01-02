/* Richmond's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { P, hall, tower, pines, webs, line, dot, act, svg, chant } = K;
  K.college('257', {
    glow: '#990000', eyebrow: 'Spiders', icon: 'spider', neon: ['#ffb0a8', 'web'],
    // Boatwright Library's Gothic tower over Westhampton Lake.
    town: ['#17060a', '#ffe0a8', () => {
      const o = { c: '#a8523a', d: '#7c3826', t: '#e6dcc4', r: '#4a5060' };
      return hall(20, 250, 510, { ...o, rt: 'gable', rh: 40, win: 'l', fl: 2, n: 9 }) + tower(104, 76, 330, { ...o, bel: 3, bh: 60, win: 'l', clk: 1, top: 'pins', th: 44, slits: 1 }) + pines([[690, 200], [740, 240], [800, 210], [860, 250], [910, 210]], '#1a2c24');
    }, false],
    scene(S) {
      // The only Spiders in college sports. This one drops in on a single thread and takes a look around.
      S.wash('#990000', 1.3);
      webs(S, '#dfe5ee', '#1a0c10', '#e0222a');
      const leg = S.kf('0%,100%{rotate:-5deg}50%{rotate:7deg}');
      const spin = `${line('M180 -700V60', '#dfe5ee', 3)}${[[1, 0], [-1, 0]].map(([d]) => `<g transform="translate(180 0) scale(${d} 1)">${[['M26 104Q90 30 130 70L176 10', 0], ['M30 116Q110 80 146 120L190 96', 0.1], ['M30 130Q110 150 138 186L184 200', 0.2], ['M24 140Q80 190 96 226L140 260', 0.3]].map(([p, q]) => `<g style="transform-origin:20px 120px;animation:${leg} .9s ease-in-out -${q}s infinite">${line(p, '#15151c', 11)}${line(p, '#990000', 3)}</g>`).join('')}</g>`).join('')}<ellipse cx="180" cy="80" rx="62" ry="58" fill="#15151c"/>${P('M164 52H196L184 80L200 110H160L176 80Z', '#e0222a')}<ellipse cx="180" cy="146" rx="42" ry="36" fill="#22222c"/>${[[160, 150, 10], [200, 150, 10], [174, 166, 6], [186, 166, 6], [146, 138, 5], [214, 138, 5]].map(([x, y, r]) => dot(x, y, r, '#ff3a3a') + dot(x + 2, y - 2, r * 0.3, '#fff')).join('')}${P('M166 176L160 200L174 182ZM194 176L200 200L186 182Z', '#dfe5ee')}`;
      act(S, svg(spin, 360, 280), 330, 257, [[0, 315, -420], [7, 315, -420], [20, 315, 392], [23, 315, 340], [27, 315, 372], [31, 315, 356], [70, 315, 356, 0], [76, 315, 340, 0], [90, 315, -420], [100, 315, -420]], { origin: '50% 0%' });
      chant(S, ['GO', 'SPIDERS!'], { y: 40, size: 86, colors: ['#ffb0a8', '#fff'], step: 12 });
      S.confetti(['#990000', '#1f3f8a', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
