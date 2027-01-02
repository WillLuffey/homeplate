/* Maine's celebration. The kit it draws with is in js/fx-ncaa.js. */
(function (K) {
  'use strict';
  const { R, P, row, hall, tower, pines, loom, bear, aurora, W, H, LOOP, dot, chant, burst, far } = K;
  K.college('311', {
    glow: '#1f6ab0', eyebrow: 'Fill the steins', icon: 'bear', neon: ['#9fd8ff', 'pine'],
    // Stevens Hall's cupola and Fogler Library's tall columns on the Orono mall, under northern pines.
    town: ['#041226', '#ffe0a8', () => hall(20, 280, 500, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'flat', fl: 3, n: 11, gap: [104, 216] }) + R(106, 470, 108, 130, '#a8523a') + P('M98 472L160 436L222 472Z', '#fff') + row(6, 112, 18, (x) => R(x, 476, 8, 124, '#fff')) + tower(778, 40, 420, { c: '#fff', d: '#cfd6e2', t: '#fff', r: '#5f9a8c', clk: 1, bel: 2, top: 'dome', th: 32 }) + hall(710, 250, 510, { c: '#a8523a', t: '#fff', r: '#4a5060', rt: 'hip', rh: 28, fl: 2, n: 8 }), false],
    scene(S) {
      // The only college song that ever went to number one is about a drink. Two mugs, one black bear, aurora overhead.
      aurora(S, ['#8fd0ff', '#5dffd0', '#b0c8ff']); far(S, pines([[330, 200], [370, 250], [600, 240], [650, 200]], '#0e2a2a'));
      loom(S, (a) => bear(a, { f: '#26262e', fd: '#121218', m: '#b88a5a', hi: '#484856', iris: '#c9821e', k: '#08080c' }), { scale: 0.42 });
      const mug = `${P('M20 150H112V400Q66 416 20 400Z', '#c9852e')}${P('M90 150H112V400Q102 406 90 408Z', '#8a5414')}<path d="M112 200Q164 200 164 270Q164 340 112 340" fill="none" stroke="#e8c48a" stroke-width="18"/>${row(4, 32, 21, (x) => R(x, 180, 7, 190, '#ffe0a0', 'opacity=".5"'))}${[[30, 140, 26], [62, 126, 32], [98, 140, 26]].map(([x, y, r]) => dot(x, y, r, '#fffaf0')).join('')}`;
      const clink = (s) => S.kf(`0%,10%{translate:${s * -520}px 0;rotate:0deg}20%{translate:${s * 10}px 0;rotate:${s * 16}deg}23%{translate:${s * -16}px 0;rotate:${s * 6}deg}40%{translate:${s * -60}px 20px;rotate:0deg}48%{translate:${s * 10}px 0;rotate:${s * 16}deg}51%,70%{translate:${s * -16}px 0;rotate:${s * 6}deg}86%,100%{translate:${s * -560}px 0;rotate:0deg}`);
      S.svg(`<g style="transform-origin:420px 590px;animation:${clink(1)} ${LOOP}s ease-in-out infinite"><g transform="translate(456 400) scale(-.55 .55)">${mug}</g></g><g style="transform-origin:540px 590px;animation:${clink(-1)} ${LOOP}s ease-in-out infinite"><g transform="translate(504 400) scale(.55)">${mug}</g></g>`, 0, 0, W, H, '', true);
      [20, 48].forEach((a) => burst(S, 480, 440, ['#fffaf0', '#ffe0a0'], a, 18, 200));
      chant(S, ['FILL', 'THE', 'STEINS!'], { y: 40, size: 80, colors: ['#9fd8ff', '#fff'], step: 10 });
      S.confetti(['#127dbe', '#001c48', '#fff'], 12);
    },
  });
})(window.HP.fxKit);
