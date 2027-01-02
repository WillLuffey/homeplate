/* Youngstown State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, hall, tower, embers, line, dot, act, svg, chant } = K;
  K.college('2754', {
    glow: '#9a0a1a', eyebrow: 'Steel Valley penguins', icon: 'ice', neon: ['#ffc0c0', 'hammers'],
    // The Jeannette furnace's stacks along the Mahoning, and Jones Hall's tower on Lincoln Avenue.
    town: ['#14060a', '#ffe0a8', () => hall(20, 250, 500, { c: '#9a9488', d: '#6c675c', t: '#e6e0d0', r: '#4a5060', rt: 'gable', rh: 46, win: 'a', fl: 2, n: 9 }) + tower(112, 54, 400, { c: '#a8a294', d: '#746e62', t: '#e6e0d0', r: '#4a5060', win: 'l', bel: 2, top: 'crown', th: 26 }) + R(760, 540, 210, 60, '#2a2c38') + P('M790 560L800 420H850L862 560Z', '#3a3e4e') + R(806, 380, 40, 44, '#4a4f62') + [880, 920].map((x) => R(x, 330, 20, 240, '#3a3e4e') + R(x - 3, 324, 26, 9, '#6a6f84')).join('') + line('M846 400L890 440M700 560L806 396', '#5a5f74', 8) + R(806, 520, 36, 36, '#ff8a2a'), false],
    scene(S) {
      // Pour a river of steel through an ice field. The penguins file past it like it is any other Saturday.
      S.wash('#c81a2a', 1.2);
      const waddle = S.kf('0%,100%{rotate:-9deg;translate:0 0}50%{rotate:9deg;translate:0 -6px}');
      const peng = (s) => `${P('M60 10Q96 12 98 56Q118 96 108 150Q100 184 60 186Q20 184 12 150Q2 96 22 56Q24 12 60 10Z', '#15171f')}${P('M60 66Q94 74 90 130Q86 172 60 174Q34 172 30 130Q26 74 60 66Z', '#f6f8fc')}${P('M30 40Q44 30 58 48Q56 66 36 68Q28 56 30 40ZM90 40Q76 30 62 48Q64 66 84 68Q92 56 90 40Z', '#f6f8fc')}${dot(44, 46, 5, '#0a0a10')}${dot(76, 46, 5, '#0a0a10')}${P('M48 56Q60 50 72 56L60 72Z', '#ffa01a')}${P('M14 84Q-8 120 6 150Q20 126 24 96ZM106 84Q128 120 114 150Q100 126 96 96Z', '#0c0e14')}${P('M26 184Q36 174 52 184L46 192H26ZM68 184Q84 174 94 184V192H74Z', '#ffa01a')}${s ? P('M22 70Q60 90 98 70L100 84Q60 104 20 84Z', '#c8102e') + P('M84 80L104 82L100 124L84 120Z', '#c8102e') : ''}`;
      [[180, 10, 1], [150, 20, 0], [200, 30, 1], [150, 42, 0]].forEach(([w, at, s]) => act(S, `<div style="width:100%;height:100%;transform-origin:50% 100%;animation:${waddle} .7s ease-in-out infinite">${svg(peng(s), 120, 194)}</div>`, w, w * 194 / 120 | 0, [[0, -260, 606 - w * 1.617], [at - 6, -260, 606 - w * 1.617], [Math.min(at + 52, 98), 1000, 606 - w * 1.617], [100, 1000, 606 - w * 1.617]], { ease: 'linear' }));
      embers(S, 824, 540, ['#ffb02e', '#ff5a1f', '#fff'], 22, 160);
      S.fall('snowflake', 14, 20, 36);
      chant(S, ['GO', 'GUINS!'], { y: 38, size: 94, colors: ['#ffc0c0', '#fff'], step: 12 });
      S.confetti(['#c8102e', '#15151a', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
