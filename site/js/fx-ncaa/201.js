/* Oklahoma's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, lancet, row, n, hall, tower, puffs, horse, line, dot, act, svg, chant, text } = K;
  K.college('201', {
    glow: '#990000', eyebrow: 'Boomer Sooner', icon: 'horse', neon: ['#ff6a5a', 'wheat'],
    // Bizzell Library's Cherokee Gothic front, with its crown of pinnacles, and the grain elevators out on the plain.
    town: ['#240606', '#ffe0a8', () => {
      const o = { c: '#a04a32', d: '#76331f', t: '#e6d6b4', r: '#4a4048' };
      return hall(20, 260, 490, { ...o, win: 'l', fl: 2, rt: 'battle', n: 11 }) + R(100, 400, 100, 200, o.c) + [96, 190].map((x) => tower(x, 16, 380, { ...o, top: 'pins', th: 34 })).join('') + row(3, 114, 27, (x) => lancet(x, 420, 20, 120, o.t) + lancet(x + 3, 426, 14, 112, '#ffd98a')) + row(5, 100, 21, (x) => R(x, 390, 12, 12, o.t)) + lancet(134, 552, 32, 48, '#3a1a12')
        + row(5, 760, 34, (x) => R(x, 430, 32, 170, '#c9ced8') + R(x + 22, 430, 10, 170, '#98a2b4') + P(`M${x} 430Q${x + 16} 414 ${x + 32} 430Z`, '#dfe3ea')) + R(800, 392, 90, 40, '#aeb6c6');
    }, false],
    scene(S) {
      // The Schooner: a covered wagon behind two white ponies, flat out.
      S.wash('#990000', 1.2);
      const roll = S.kf('to{rotate:360deg}'), rock = S.kf('0%,100%{rotate:-3deg}50%{rotate:3deg;translate:0 -7px}'), fore = S.kf('0%,100%{transform:rotate(-58deg)}50%{transform:rotate(34deg)}'), hind = S.kf('0%,100%{transform:rotate(48deg)}50%{transform:rotate(-34deg)}'), e = '.44s ease-in-out';
      const wheel = (x, y, r) => `<g style="transform-origin:${x}px ${y}px;animation:${roll} .6s linear infinite"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#990000" stroke-width="8"/>${row(5, 0, 1, (_, i) => line(`M${x} ${y}m${n(r * Math.cos(i * 0.628))} ${n(r * Math.sin(i * 0.628))}L${n(x - r * Math.cos(i * 0.628))} ${n(y - r * Math.sin(i * 0.628))}`, '#e9d9b6', 5))}${dot(x, y, 8, '#990000')}</g>`;
      const pony = (d) => horse([`${fore} ${e} -${d}s infinite`, `${hind} ${e} -${d}s infinite`, `${hind} ${e} -${d + 0.06}s infinite`, `${fore} ${e} -${d + 0.06}s infinite`], { f: '#fbf8f2', fd: '#cfc6b6', hi: '#fff', mane: '#e6dfd0', tack: '#990000' });
      const team = `<g style="transform-origin:150px 220px;animation:${rock} .5s ease-in-out infinite">${P('M20 66Q60 10 160 26Q260 8 300 66L276 168H44Z', '#fffaf0')}${line('M76 30L70 164M160 26V164M240 24L250 164', '#d8cbb0', 5)}${P('M22 160H298L282 212H40Z', '#990000')}${text(160, 204, 40, '#fffaf0', 'OU')}${line('M290 196L420 190', '#7a4a2a', 9)}</g>${wheel(80, 226, 40)}${wheel(238, 230, 36)}<g transform="translate(330 40) scale(.84)">${pony(0)}</g><g transform="translate(400 52) scale(.84)">${pony(0.16)}</g>`;
      act(S, `<div style="position:absolute;inset:0">${puffs(S, '#d8a06a', 420, 170, 12)}</div>${svg(team, 740, 290)}`, 740, 290, [[0, -1300, 318], [5, -1300, 318], [66, 1500, 318], [100, 1500, 318]]);
      chant(S, ['BOOMER', 'SOONER'], { y: 40, size: 80, colors: ['#fff', '#ff6a5a'], step: 14 });
      S.confetti(['#990000', '#fffaf0'], 20);
    },
  });
})(window.HP.fxKit);
