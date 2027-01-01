/* Georgia Tech's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, n, hall, tower, puffs, smoke, line, dot, act, svg, chant, text, cross, fill } = K;
  K.college('59', {
    glow: '#b3a369', eyebrow: 'Ramblin\' Wreck', icon: 'honeybee', neon: ['#ffe9a0', 'gearwheel'],
    // Tech Tower with its lit letters, and Midtown Atlanta's gold-crowned towers across the Connector.
    town: ['#141209', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d2ae', r: '#3b4152' };
      return hall(20, 220, 500, { ...o, win: 'a', fl: 2, rh: 30 }) + tower(92, 70, 350, { ...o, bel: 2, slits: 1, top: 'pyr', th: 120 }) + R(88, 350, 78, 26, '#1c2030') + text(127, 371, 24, '#fff6d6', 'TECH') + [[690, 50, 420], [748, 56, 300], [812, 46, 360], [866, 60, 330], [932, 30, 430]].map(([x, w, y], i) => R(x, y, w, 600 - y, i % 2 ? '#4a4664' : '#3a3754') + row(3, x + 7, (w - 8) / 3, (a) => R(n(a), y + 12, 7, 580 - y, '#ffe0a8', 'opacity=".5"'))).join('') + P('M748 300L776 230L804 300Z', '#e8b838') + line('M776 230V196', '#e8b838', 3) + P('M866 330L896 280L926 330Z', '#c9a46a');
    }, false],
    scene(S) {
      // A gold and white 1930 Model A leads the way out through the steam of the whistle, hornets overhead.
      S.wash('#b3a369', 1.3); smoke(S, ['#e9eef5', '#c9ced8'], 10);
      const roll = S.kf('to{rotate:360deg}'), jolt = S.kf('0%,100%{translate:0 0}50%{translate:0 -5px}');
      const wheel = (x) => `<g style="transform-origin:${x}px 176px;animation:${roll} .5s linear infinite"><circle cx="${x}" cy="176" r="38" fill="#1b1f29"/><circle cx="${x}" cy="176" r="28" fill="none" stroke="#fff" stroke-width="5"/>${row(6, 0, 1, (_, i) => line(`M${x} 176L${n(x + 28 * Math.cos(i * 1.047))} ${n(176 + 28 * Math.sin(i * 1.047))}`, '#d9c778', 5))}${dot(x, 176, 8, '#d9c778')}</g>`;
      const car = svg(`<g style="animation:${jolt} .22s ease-in-out infinite">${P('M30 150Q24 96 60 92L96 88L112 30Q116 20 128 20H236Q246 20 248 32V92L346 98Q366 102 368 150V166H30Z', '#d9c778')}${P('M30 128H368V150Q368 166 356 166H36Q28 160 30 128Z', '#fffaf0')}${P('M122 36H172V88H108ZM184 36H234V88H184Z', '#dff2ff')}${P('M106 22H252L258 34H100Z', '#1b1f29')}${R(178, 88, 5, 62, '#a8975a')}${line('M262 104V146M282 105V146M302 106V146M322 107V146', '#a8975a', 4)}${R(366, 96, 10, 62, '#c9ced8')}${dot(374, 112, 13, '#fff6c8')}${dot(374, 112, 13, 'rgba(0,0,0,.08)')}${text(146, 124, 28, '#15151a', 'GT')}${P('M36 178Q40 130 92 134Q124 138 138 170H270Q280 134 322 134Q370 138 376 178H362Q352 150 322 150Q292 150 286 182H126Q116 150 88 150Q58 152 52 178Z', '#1b1f29')}${line('M30 92Q-6 70 -20 84', '#c9ced8', 6)}</g>${wheel(88)}${wheel(322)}`, 400, 220);
      act(S, `<div style="position:absolute;inset:0">${puffs(S, '#e9e2c0', 120, 130, 7)}</div>${car}`, 400, 220, [[0, -1000, 386], [5, -1000, 386], [36, 290, 386], [48, 330, 380, -6], [54, 340, 386], [96, 1500, 386], [100, 1500, 386]], { ease: 'ease-in-out' });
      cross(S, 'honeybee', { y: 400, w: 62, count: 6, gap: 5, start: 18, dur: 40, bob: 40 });
      chant(S, ['RAMBLIN’', 'WRECK'], { y: 42, size: 76, colors: ['#fff', '#ffe9a0'], step: 13 });
      S.confetti(['#b3a369', '#fff', '#003057'], 18);
    },
  });
})(window.HP.fxKit);
