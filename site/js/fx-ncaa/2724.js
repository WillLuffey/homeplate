/* Wichita State's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, glow, n, hall, portico, up, strikes, line, chant } = K;
  K.college('2724', {
    glow: '#2a2206', eyebrow: 'Shock the world', icon: 'sheaf-of-rice', neon: ['#ffe14d', 'bolt'],
    // Morrison Hall's columns, and the wheat that runs to the horizon.
    town: ['#0e0c06', '#ffe0a8', () => hall(20, 240, 510, { c: '#c9a080', d: '#9a7454', t: '#f3ead6', r: '#3b4152', rt: 'flat', fl: 2, n: 9, gap: [98, 186] }) + portico(102, 80, 494, { cols: 4, d: '#a8805c', h: 28 }) + [[800, 70, 400], [880, 60, 430]].map(([x, w, y]) => R(x, y, w, 600 - y, '#dfe5ee') + R(x + w - 18, y, 18, 600 - y, '#aab4c4') + `<ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="10" fill="#f6f8fb"/>`).join(''), false],
    scene(S) {
      // The sky picks out one sheaf of wheat in all of Kansas and hits it, over and over, and it likes it.
      S.wash('#ffcd00', 1);
      strikes(S, [480, 440, 520], '#fff3a0', { at: 16, every: 20 });
      const buzz = S.kf('0%,100%{translate:0 0}25%{translate:-3px 2px}75%{translate:3px -2px}'), crack = S.kf('0%,100%{opacity:0}10%{opacity:1}30%{opacity:.2}50%{opacity:1}60%{opacity:0}');
      up(S, `<g style="animation:${buzz} .12s linear infinite">${glow(480, 480, 180, 120, '#ffe14d', 0.5)}${row(21, 0, 1, (_, i) => { const a = (i - 10) * 5.4; return `<g transform="rotate(${n(a)} 480 560)">${line('M480 600V430', i % 2 ? '#d8a020' : '#f0c040', 7)}${row(5, 0, 1, (q, j) => `<ellipse cx="${j % 2 ? 487 : 473}" cy="${428 - j * 11 + (i % 3) * 8}" rx="6" ry="12" fill="${i % 2 ? '#ffd23f' : '#e8b020'}" transform="rotate(${j % 2 ? 24 : -24} 480 ${428 - j * 11})"/>`)}</g>`; })}${P('M420 540Q480 562 540 540L546 572Q480 594 414 572Z', '#15151c')}${P('M466 544L480 590L498 548Z', '#3a3a46')}</g><g style="animation:${crack} .7s linear infinite">${line('M370 420L400 450L384 470L420 500M590 410L560 446L580 462L540 500M480 372L470 400L492 412L478 440', '#fff', 6)}${line('M330 520L380 530L372 552L410 560M640 520L590 534L596 552L552 562', '#fff3a0', 5)}</g>`, true, 300);
      up(S, row(50, -10, 20, (x, i) => line(`M${x} 610Q${x + 4} 580 ${x + 8} ${558 - (i % 4) * 8}`, '#d8a020', 4) + `<ellipse cx="${x + 8}" cy="${550 - (i % 4) * 8}" rx="5" ry="12" fill="#f0c040"/>`), true, 120);
      chant(S, ['SHOCK', 'THE', 'WORLD'], { y: 42, size: 74, colors: ['#ffe14d', '#fff', '#ffe14d'], step: 9 });
      S.confetti(['#ffcd00', '#111', '#fff'], 14);
    },
  });
})(window.HP.fxKit);
